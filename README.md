# Securemail (Custom Gophish v0.12.1 Fork)

A rebranded, detection-evasion-hardened build of Gophish v0.12.1 for **authorized security testing and phishing simulations only**.

## Pre-built Binaries

- **Windows:** `gophish.exe` (x86-64, run from this directory)
- **Linux:** `securemail-linux-release/securemail` (x86-64 ELF, glibc 2.14+)

## Quick Start - Windows

```powershell
.\gophish.exe --config config.json
```

- Admin UI: `https://127.0.0.1:8443` (TLS enabled in `config.json`, using `securemail_admin.crt` / `securemail_admin.key`)
- Phishing server: `http://0.0.0.0:8080`

## Quick Start - Linux

Use the deployment bundle in `securemail-linux-release/`:

```bash
cd securemail-linux-release
chmod +x securemail
./securemail --config config.json
```

- Admin UI: `http://127.0.0.1:8443` (TLS is disabled in the bundled Linux `config.json`; enable it for production)
- Phishing server: `http://0.0.0.0:8080`

See `securemail-linux-release/README.md` for systemd, firewall and full deployment notes.

## Building

### Windows

Requires Go 1.27.x with CGO and a MinGW-w64 GCC toolchain:

```powershell
$env:CGO_ENABLED = "1"
go build -trimpath -ldflags "-s -w" -o gophish.exe .
```

### Linux (Ubuntu/Debian)

The `securemail-linux-release/` folder contains the complete source tree plus `build-linux.sh`, which installs missing Go/Node/GCC dependencies, rebuilds the frontend (gulp + webpack), and compiles the binary:

```bash
cd securemail-linux-release
chmod +x build-linux.sh
./build-linux.sh
./securemail --config config.json
```

The same script is available in the project root.

### Frontend Assets Only

```bash
npm install
# webpack 4 requires the legacy OpenSSL provider on modern Node.js
NODE_OPTIONS=--openssl-legacy-provider npx gulp
```

`gulp` concatenates/minifies vendor and plain scripts and styles, then runs webpack to bundle the ES-module entry points (`passwords`, `users`, `webhooks`).

## Default Admin Credentials

On first run with a fresh database, a random password is printed in the logs:

```
level=info msg="Please login with the username admin and the password <RANDOM_PASSWORD>"
```

You can also supply the initial credentials via environment variables:

```bash
SECUREMAIL_INITIAL_ADMIN_PASSWORD='ChooseAStrongPassword!' ./securemail --config config.json
SECUREMAIL_INITIAL_ADMIN_API_TOKEN='...' ./securemail --config config.json
```

> The variables were renamed from `GOPHISH_INITIAL_ADMIN_PASSWORD` / `GOPHISH_INITIAL_ADMIN_API_TOKEN` to `SECUREMAIL_INITIAL_ADMIN_PASSWORD` / `SECUREMAIL_INITIAL_ADMIN_API_TOKEN`.

## Detection Evasion / Rebranding Changes

- Go module/package path: `github.com/gophish/gophish` -> `securemail`
- Main source file: `gophish.go` -> `main.go`
- Server name / `X-Server` header: `gophish` -> `securemail`
- Recipient URL parameter: `rid` -> `uid`
- Preview prefix: `preview-` -> `test-`
- Transparency suffix: `+` -> `-`
- Tracking pixel endpoint: `/track` -> `/open`
- Email headers: `X-Gophish-*` -> `X-Securemail-*`
- Session cookie / session name: `gophish` -> `securemail`
- Default TLS certificate organization: `Gophish` -> `Securemail`
- Initial admin environment variables: `GOPHISH_*` -> `SECUREMAIL_*`
- IMAP report matching: `?rid=` -> `?uid=`
- Frontend assets: `gophish.css` -> `securemail.css`, `securemail.min.js`, `securemail-vendor.min.js`
- All UI labels, titles, meta tags and help text rebranded to Securemail
- `github.com/gophish/gomail` fork vendored as `securemail/third_party/gomail`
- Binaries built with `-trimpath -ldflags "-s -w"`, plus post-link `strip --strip-all` on Linux (build paths, symbols and debug info stripped)
- Verified both `gophish.exe` and `securemail` contain **zero** printable strings containing `gophish`

## Frontend / GUI Fix

The upstream jQuery/Bootstrap UI could show a loading spinner without opening modals or performing actions. This fork fixes the asset pipeline:

- Corrected stale asset references in `templates/base.html` (now `securemail.css`, `securemail-vendor.min.js`, `securemail.min.js`)
- Bundled ES-module entry points (`passwords`, `users`, `webhooks`) through webpack instead of serving raw ES module files
- Verified login, password reset, dashboard, New Group, New Template, `/open?uid=...` tracking and `/report?uid=...` with zero console errors or failed requests

## Configuration

Edit `config.json`:

- `admin_server.listen_url`: Admin UI address
- `admin_server.use_tls` / `cert_path` / `key_path`: TLS settings
- `phish_server.listen_url`: Phishing server address
- `db_name` / `db_path`: Database backend and SQLite path
- `migrations_prefix`: Migration files prefix (default `db/db_`)
- `contact_address`: Contact address included in transparency reports

## Legal Notice

This tool is provided for **authorized security testing only**. Ensure you have written permission before using it against any target. Unauthorized use is illegal.
