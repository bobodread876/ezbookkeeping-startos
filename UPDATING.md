# Updating the upstream version

## Determining the upstream version

Use the stable [ezBookkeeping releases](https://github.com/mayswind/ezbookkeeping/releases) from `mayswind/ezbookkeeping`. Resolve the release tag to its full commit and compare with `build-inputs.json` → `commit`. The application version is the release's `package.json` version. The manifest builds from the local Dockerfile.

## Applying the bump

1. Replace `commit` and the source archive SHA-256 in `source`. Update the matching Go module pins, checksums and toolchain digests in `modules`, `toolchains` and `zig` alongside any build-script version constants.
2. Rebuild `web/public` from the pinned source and frontend lock. Apply the browser changes in service.patch once. Check the embedded Monaco sanitizer as well as the dependency graph. Compare two clean builds. Refresh `icon.png` from `public/img/ezbookkeeping-192.png` and `LICENSE` from the matching source.
3. Rebase `service.patch` on the new source and reconcile `ezbookkeeping.ini` with the new settings parser. Retain the registration and mail exclusions for the private-account package. Retire the GHSA-5xrj-56w9-6wv6 handler removal only when the upstream fix is present and the affected routes remain unavailable. Keep the owner, shutdown, HTTPS and same-origin media changes until upstream provides equivalent behavior.
4. Update the CSP hash in `service.patch` to the Base64-encoded SHA-256 of the reviewed inline direction selector in `web/public/mobile.html`, including whitespace inside the script tags. Remove the exception if upstream moves this code into an external asset. Refresh the per-file SHA-256 entries under `files` for `service.patch` and the complete web bundle. Remove stale filenames.

## Atoll release checks

Build each release from a clean checkout, including after changes to the
dependency lock, notices, web assets or patches. A local SDK build may
otherwise reuse an earlier archive. Check the manifest commit and compare
every file in each signed image with the reviewed build inputs. Scan both
architectures, the browser dependencies and the wrapper. Resolve all
known CVEs and unverified components before release. Re-test the installed
service, its permissions, restart, upgrades with existing records and clean
backup restore on both CPUs.

## Native and browser inputs

The pinned go-sqlite3 v1.14.55 includes SQLite 3.55.0. Check the actual
amalgamation version and its advisories on every rebuild. The build runs
`go mod vendor` in a new temporary tree and verifies the SQLite source
against both `sqlite` digests in `build-inputs.json` before and after
applying `sqlite-fts5.patch`. The patch carries the C changes from SQLite
commits [2f98790d](https://github.com/sqlite/sqlite/commit/2f98790dd224128726c92a5771334d50fbab5f3a)
for CVE-2026-154739 and [2e21a28e](https://github.com/sqlite/sqlite/commit/2e21a28e8d6f579abceae3e995797a866e83356e)
for CVE-2026-154740. The service does not use FTS5. The patch also
rejects builds that enable it. Retire each backport once the corresponding
fix is present in the pinned amalgamation. Retain the FTS5 exclusion and
`sqlite_omit_load_extension` tag. Check both static executables for the
expected SQLite source ID, absence of FTS5 and disabled loadable extensions.

Zig 0.15.2
identifies its bundled musl as 1.2.5. The build checks the original
iconv.c digest and uses musl 1.2.6's file, also at upstream commit
c47ad25ea3b484e10326f933e927c0bc8cded3da. Drop that replacement only
after verifying the compiler ships the corrected implementation.
Check any extra native libraries independently of the Go scanner.

The browser lock updates Axios to 1.22.0 for CVE-2026-144616 and the
build-only postcss-selector-parser to 7.1.8 for CVE-2026-144684. Retain
these fixes until upstream supplies verified patched versions. Check both
production and development dependencies on each refresh. Verify the Axios
version in the served JavaScript and its license link in the About view. Test sign-in and
receipt display from desktop and mobile after an upgrade. Reload tabs
to pick up the new content-addressed assets.

To reproduce the web assets, apply `service.patch` once to the pinned
source, then use `frontend/package.json` and `frontend/package-lock.json`.
The standalone `frontend/browser.patch` is the browser portion of
`service.patch` for frontend-only builds. Apply it only to unpatched source.
Install the locked dependencies offline with lifecycle scripts disabled.
Use Node 26.12.1 on Darwin ARM64. Set TZ=UTC, NODE_ENV=production, CI=1,
RAYON_NUM_THREADS=4, UV_THREADPOOL_SIZE=4, buildUnixTime=1797897600
and SOURCE_DATE_EPOCH=1797897600. From the patched source run
`node --max-old-space-size=6144 node_modules/vite/bin/vite.js build --config vite.config.ts`.
Verify the 131 files against the web/public hashes before packing.
Refresh notices for bundled JavaScript, editor workers and fonts.

Revision 2 updates UAParser.js to 1.0.42. Confirm the exact version in the
served JavaScript and the license URL in the About dialog. Compare fresh
builds with the checked-in web assets. The backend hashes are unchanged.

The scratch image explicitly copies the static INI and flat notices as
read-only files. Check the final image modes under a restrictive host
umask. Keep secrets in the separate settings volume.
