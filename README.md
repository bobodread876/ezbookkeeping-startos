<p align="center">
  <img src="icon.png" alt="ezBookkeeping logo" width="21%">
</p>

# ezBookkeeping on StartOS

> The upstream documentation applies to behavior outside the changes described here.
> See **Documentation** in [instructions.md](instructions.md).

[ezBookkeeping](https://github.com/mayswind/ezbookkeeping) keeps a personal ledger with accounts, categories, transactions and receipt images.

## Table of Contents

Use this reference to trace the package from its runtime through recovery.

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

The package builds a static Go executable from pinned source with `service.patch` and `sqlite-fts5.patch`. The build disables SQLite FTS5 and loadable extensions. It includes a rebuilt web bundle with pinned dependencies. The Dockerfile assembles a scratch image for x86_64 and aarch64.

The `ezbookkeeping` subcontainer runs `/app/ezbookkeeping --no-boot-log server run` as UID and GID 1000. The same image runs a temporary `owner-setup` subcontainer for account management. Neither process needs a shell. The web server allows up to 20 seconds for active requests to finish after SIGTERM.

## Volume and Data Layout

The package separates writable ledger data from settings that the web server only needs to read.

| Volume | Mount | Contents |
| --- | --- | --- |
| `data` | `/data` | `ezbookkeeping.db`, SQLite recovery files and the `transaction`, `avatar` and `icon` media directories |
| `settings` | `/settings` | The install key and optional preferred URL, mounted read-only by the web server |

The package sets the data directory to owner-only access and grants the service group read access to the key. The account action mounts only the data volume. The database contains credential hashes, sessions, personal records and preferences. Treat both volumes as sensitive.

## File Models

StartOS manages two plain-text files in `settings`. Configuration inside the image stays fixed across restarts.

- `secret` is a random 64-character application key, written after account creation. The web server reads it through `EBKCFP_SECURITY_SECRET_KEY`. Password changes preserve the key because it also protects two-factor authentication data. Replacing it can invalidate sessions and make existing second factors unusable. Recover a damaged key from the matching backup.
- `url` is written by Set Primary URL. The SDK resolves the selected host to its current HTTPS address or picks an available default. It supplies the address as `EBK_SERVER_ROOT_URL` each time the daemon starts. A hand edit persists until the action replaces it.
- `/app/conf/ezbookkeeping.ini` comes from the package. Changing this file inside a container has no lasting effect.

## Dependencies

None. The database and media store are local. Exchange rates come from user entries.

## Network Access and Interfaces

The `ui` interface serves the web client and its API through the StartOS HTTP proxy on internal port 8080. The application requires the HTTPS forwarding header for every route except the read-only health probe. The header identifies the proxy transport. The application independently checks the user's credentials and session.

The login page, client assets, public feature settings, mobile QR code and health status are visible before sign-in. Receipt links contain short-lived tokens and use relative paths so the browser fetches images from the same origin. Avoid sharing those links. The package disables request and SQL logs and configures console logging at error level.

## Installation and First-Run Flow

The service waits for a private account. A temporary process creates the SQLite schema and uses the native account service to hash the password supplied over standard input. The account starts with the local placeholder address `owner@example.invalid`, USD as the default currency and an empty ledger.

On each launch the web server checks the schema, key, authentication settings and presence of the owner account before listening. A missing account or invalid authentication configuration blocks launch.

## Actions

Use the password action for setup and recovery. Choose an address only when the automatic selection is unsuitable.

- **Set Password** requires the service to be stopped. Repeating it revokes all account tokens before replacing the password. It leaves two-factor authentication enabled if previously configured. If interrupted, run it again before restarting. A lost action result cannot be retrieved.
- **Set Primary URL** stores the address used by Open UI and the mobile QR code. Repeating the same choice is safe. A change to the resolved address restarts the daemon and can interrupt an edit.

## Tasks

The critical **Set Password** task appears while the install key is absent. Successful initial setup writes the key and clears the task. If this prompt unexpectedly returns on a populated instance, recover the settings volume from the same backup as the database before using the account again.

## Health Checks

The daemon probes `/healthz.json` on loopback for HTTP 200, with a ten-second startup grace period. The check confirms a responding HTTP process. To verify ledger access, sign in and open a saved transaction.

If startup stalls, check available space, ownership of the data directory and error logs for schema or key problems. A working probe alongside an inaccessible UI suggests an address, certificate or proxy issue. Check the selected HTTPS address before resetting credentials.

## Backups and Restore

StartOS stops the service and copies both complete volumes with `ofVolumes`. SQLite, media, account state, application key and address selection return together. Browser caches live on the client and are outside the backup.

A restore brings back the password, second factor and session records present at backup time. Previously revoked sessions can become valid again if the snapshot predates revocation. Rotate the password after recovery when access may have changed. Recheck the selected address on a different server.

## Limitations and Differences

This package targets a single private ledger.

1. The package removes web registration, email verification and mail-based recovery routes. Its local mitigation for GHSA-5xrj-56w9-6wv6 removes both email resend handlers from the build. SMTP, external sign-in, standalone API tokens and MCP are disabled.
2. Map providers, remote exchange-rate feeds and AI services are disabled. Browser security policy restricts network requests and blocks custom JavaScript imports and scripted charts.
3. Individual receipt images and import files are limited to 10 MiB. The HTTP server caps each request at 16 MiB.
4. The proxy sees login traffic, so failed attempts from multiple devices may share a rate limit. The package limits failures per user and per connecting address to five per minute. Sessions have a seven-day lifetime and can be refreshed by the app.

---

## Quick Reference for AI Consumers

The names below match the SDK declarations and runtime mounts.

```yaml
package_id: ezbookkeeping
image: ezbookkeeping
architectures: [x86_64, aarch64]
subcontainers: [ezbookkeeping, owner-setup]
volumes:
  data: /data
  settings: /settings
file_models:
  - /settings/secret
  - /settings/url
startos_managed_env_vars:
  - EBKCFP_SECURITY_SECRET_KEY
  - EBK_SERVER_ROOT_URL
dependencies: []
interfaces:
  ui: { type: ui, port: 8080 }
actions:
  - set-password
  - set-primary-url
tasks:
  - { action: set-password, severity: critical }
health_checks:
  - ezbookkeeping
```
