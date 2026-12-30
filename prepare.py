"""Build without executing any upstream build hooks. All inputs are SHA-256 pinned."""
import hashlib, io, json, os, platform, re, shutil, subprocess, tarfile, tempfile
import urllib.parse, urllib.request
from pathlib import Path
BASE = Path(__file__).resolve().parent
LOCK = json.loads((BASE / 'build-inputs.json').read_text())
ID = LOCK['id']
STAGE = BASE / '.stage'
CACHE = os.getenv('ATOLL_SEED')

def verified(data, digest):
    if not re.fullmatch('[0-9a-f]{64}', digest) or hashlib.sha256(data).hexdigest() != digest:
        raise ValueError('Build input digest mismatch')
    return data

def get(url, digest):
    if CACHE:
        return verified((Path(CACHE) / digest).read_bytes(), digest)
    if not url.startswith(('https://dl.google.com/go/', 'https://codeload.github.com/'+LOCK['repo']+'/tar.gz/',
                           'https://proxy.golang.org/', 'https://ziglang.org/download/0.15.2/')):
        raise ValueError('Unexpected origin')
    class Fixed(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            u = urllib.parse.urlsplit(newurl)
            if (req.full_url.startswith('https://proxy.golang.org/') and req.full_url.endswith('.zip')
                    and code==302 and u.scheme=='https' and u.netloc=='storage.googleapis.com'
                    and u.path.startswith('/proxy-golang-org-prod/') and u.path.endswith('.zip')
                    and '..' not in u.path and not u.fragment):
                return urllib.request.Request(newurl)
            raise ValueError('Unexpected redirect')
    with urllib.request.build_opener(urllib.request.ProxyHandler({}), Fixed()).open(url, timeout=120) as fp:
        return verified(fp.read(150_000_000), digest)

def unpack(data, target, prefix, compiler=False):
    size = 0
    with tarfile.open(fileobj=io.BytesIO(data)) as archive:
        for member in archive:
            if member.isdir() or (not compiler and member.issym()):
                continue
            parts = Path(member.name).parts
            size += member.size
            if not member.isfile() or len(parts)<2 or parts[0].lower()!=prefix.lower() or '..' in parts or size>650_000_000:
                raise ValueError('Unexpected archive entry')
            name = '/'.join(parts[1:])
            dest = target / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open('xb') as f:
                shutil.copyfileobj(archive.extractfile(member), f)
            if compiler and (name.startswith(('bin/', 'pkg/tool/')) or name=='zig'):
                dest.chmod(0o700)

def escape(s):
    return re.sub('[A-Z]',lambda m: '!'+m[0].lower(),s)

def build(work):
    host = {'x86_64':'amd64','arm64':'arm64','aarch64':'arm64'}[platform.machine().lower()]
    key = platform.system().lower()+'-'+host
    source, sdk, proxy = work/'src', work/'go', work/'proxy'
    unpack(get('https://dl.google.com/go/go1.27.5.'+key+'.tar.gz',LOCK['toolchains'][key]),sdk,'go',True)
    commit = LOCK['commit']
    unpack(get('https://codeload.github.com/'+LOCK['repo']+'/tar.gz/'+commit,LOCK['source']),
           source,LOCK['repo'].split('/')[1]+'-'+commit)
    env = dict(HOME=str(work),PATH=str(sdk/'bin')+':/usr/bin:/bin',GOENV='off',GOWORK='off',
               CGO_ENABLED='0',GOOS='linux',GOTOOLCHAIN='local',GOROOT=str(sdk),GOPROXY=proxy.as_uri(),
               GOTELEMETRY='off',GOMAXPROCS='4',GOFLAGS='-mod=readonly -modcacherw',
               GOMODCACHE=str(work/'modules'),GOCACHE=str(work/'cache'),TMPDIR=str(work))
    subprocess.run(['/usr/bin/patch','-p1','-f','-F','0','-i',str(BASE/'service.patch')],cwd=source,env=env,check=True)
    src = source
    def run(*args):
        subprocess.run([str(sdk/'bin/go'),*args],cwd=src,env=env,check=True)
    sums = set((src/'go.sum').read_text().splitlines())
    for module, dep in LOCK['modules'].items():
        version = dep['version']
        for suffix in ('info','mod','zip'):
            name = escape(module)+"/@v/"+escape(version)+"."+suffix
            data = get("https://proxy.golang.org/"+name,dep[suffix])
            (proxy/name).parent.mkdir(parents=True,exist_ok=True)
            (proxy/name).write_bytes(data)
        sums.update((module+' '+version+' '+dep['h1'],module+' '+version+'/go.mod '+dep['modH1']))
    for name, digest in LOCK['metadata'].items():
        path = escape(name).replace('@','/@v/')
        (proxy/path).parent.mkdir(parents=True,exist_ok=True)
        (proxy/path).write_bytes(get('https://proxy.golang.org/'+path,digest))
    shutil.copyfile(BASE/'resolved.mod',src/'go.mod')
    (src/'go.sum').write_text('\n'.join(sorted(sums))+'\n')
    # Apply security backports only to a private vendor tree. The Go cache
    # and its module sums remain verifiable against the upstream archives.
    run('mod', 'vendor')
    binding = src/'vendor/github.com/mattn/go-sqlite3/sqlite3-binding.c'
    verified(binding.read_bytes(), LOCK['sqlite']['original'])
    subprocess.run(['/usr/bin/patch', '-p1', '-f', '-F', '0', '-i', str(BASE/'sqlite-fts5.patch')],
                   cwd=binding.parent, env=env, check=True)
    verified(binding.read_bytes(), LOCK['sqlite']['patched'])
    tags, target, ldflags = 'timetzdata', '.', '-s -w'
    hostzig = {'darwin-arm64':'aarch64-macos','linux-amd64':'x86_64-linux','linux-arm64':'aarch64-linux'}[key]
    zig = 'zig-'+hostzig+'-0.15.2'
    unpack(get('https://ziglang.org/download/0.15.2/'+zig+'.tar.xz',LOCK['zig'][hostzig]),work/'zig',zig,True)
    iconv = work/'zig/lib/libc/musl/src/locale/iconv.c'
    verified(iconv.read_bytes(),LOCK['musl']['base'])
    iconv.write_bytes(verified((BASE/'musl-iconv.c').read_bytes(), LOCK['musl']['fixed']))
    env.update(CGO_ENABLED="1",ZIG_GLOBAL_CACHE_DIR=str(work/'zig-cache'))
    tags = 'netgo,osusergo,timetzdata,sqlite_omit_load_extension'
    ldflags += ' -buildid= -B none -linkmode external -extldflags "-static -s" -X main.Version=2.2.0 -X main.CommitHash='+commit[:7]
    app = STAGE/'common/app'
    shutil.copytree(BASE/'web/public',app/'public',dirs_exist_ok=True)
    shutil.copytree(src/'templates',app/'templates',dirs_exist_ok=True)
    for path in ('LICENSE','third-party-dependencies.json'):
        shutil.copyfile(src/path,app/path)
    for f in [STAGE/'common',app,*app.rglob('*')]:
        f.chmod(0o755 if f.is_dir() else 0o644)
    for arch in ('arm64','amd64'):
        env['GOARCH']=arch
        if ID=='ezbookkeeping':
            env['CC']=str(work/'zig/zig')+' cc -target '+('aarch64' if arch=='arm64' else 'x86_64')+'-linux-musl'
        out = STAGE/arch/ID
        out.parent.mkdir(parents=True,exist_ok=True)
        run('build','-mod=vendor','-tags',tags,'-trimpath','-buildvcs=false','-ldflags='+ldflags,'-o',str(work/arch),target)
        binary = (work/arch).read_bytes()
        if b'/Users/' in binary or bytes(str(work),'utf8') in binary:
            raise ValueError('Compiler path retained')
        print(arch,hashlib.sha256(binary).hexdigest(),flush=True)
        verified(binary,LOCK['binaries'][arch])
        shutil.copyfile(work/arch,out)
        out.chmod(0o755)
    run('mod','verify')

if __name__=='__main__':
    inventory = {str(f.relative_to(BASE)) for root in ('web','notices') for f in (BASE/root).rglob('*') if f.is_file()}
    if inventory != {k for k in LOCK['files'] if k.startswith(('web/','notices/'))}:
        raise ValueError('Unexpected build input')
    for name, digest in LOCK['files'].items():
        verified((BASE/name).read_bytes(),digest)
    STAGE.mkdir(exist_ok=True)
    if os.getenv('ATOLL_PREBUILT')!='verified':
        with tempfile.TemporaryDirectory(dir=STAGE) as tmp:
            build(Path(tmp))
    for arch in ('arm64','amd64'):
        binary = verified((STAGE/arch/ID).read_bytes(), LOCK['binaries'][arch])
        if b'fts5' in binary.lower() or b'OMIT_LOAD_EXTENSION' not in binary:
            raise ValueError('Unexpected SQLite compile options')
    contents = {str(f.relative_to(STAGE)) for f in (STAGE/'common').rglob('*') if f.is_file()}
    if contents != set(LOCK['staged']):
        raise ValueError('Staged file inventory mismatch')
    for name, digest in LOCK['staged'].items():
        verified((STAGE/name).read_bytes(),digest)

    # COPY --chmod on a file may remove search permission on new ancestors.
    # Set both kinds of mode explicitly in the private build tree instead.
    root = STAGE / 'resources'
    if root.is_symlink() or any(p.is_symlink() for p in root.rglob("*")):
        raise ValueError("Unexpected static link")
    public = root / 'usr/share/licenses/ezbookkeeping'
    configs = root / 'app/conf'
    public.mkdir(parents=True, exist_ok=True)
    configs.mkdir(parents=True, exist_ok=True)
    resources = {configs / 'ezbookkeeping.ini': BASE / 'ezbookkeeping.ini'}
    resources.update({public / p.name: p for p in (BASE/'notices').iterdir()})
    for dest, src in resources.items():
        if dest.is_symlink() or not src.is_file():
            raise ValueError('Unexpected notice or configuration input')
        if dest.exists():
            dest.unlink()
        dest.write_bytes(verified(src.read_bytes(), LOCK['files'][str(src.relative_to(BASE))]))
        dest.chmod(0o444)
    if any(p.is_symlink() or (not p.is_dir() and p not in resources) for p in root.rglob('*')):
        raise ValueError('Unexpected static resource')
    for directory in [root, *(p for p in root.rglob('*') if p.is_dir())]:
        directory.chmod(0o755)
