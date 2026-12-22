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
service, its permissions, restart and clean backup restore on both CPUs.
