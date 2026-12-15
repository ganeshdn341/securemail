#!/bin/bash
# Linux build script for custom Securemail (Gophish fork)
# Run this on Ubuntu/Debian (x86_64) from the project root.

set -e

GO_VERSION="${GO_VERSION:-1.27.5}"

# Install Go if it is not already available
if ! command -v go >/dev/null 2>&1; then
    echo "=== Installing Go ${GO_VERSION} ==="
    curl -fsSL -o "/tmp/go${GO_VERSION}.linux-amd64.tar.gz" "https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz"
    sudo rm -rf /usr/local/go
    sudo tar -C /usr/local -xzf "/tmp/go${GO_VERSION}.linux-amd64.tar.gz"
    export PATH=/usr/local/go/bin:$PATH
fi

echo "=== Installing build dependencies ==="
sudo apt-get update
sudo apt-get install -y build-essential gcc sqlite3 libsqlite3-dev curl ca-certificates

# Ensure Node.js 18+ is available for gulp + webpack
if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'parseInt(process.versions.node)')" -lt 18 ]; then
    echo "=== Installing Node.js 20 ==="
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

echo "=== Installing Node.js dependencies ==="
npm install

echo "=== Building frontend assets (gulp + webpack) ==="
# webpack 4 needs the legacy OpenSSL provider on modern Node.js releases.
export NODE_OPTIONS=--openssl-legacy-provider
npx gulp

echo "=== Building Go binary ==="
export CGO_ENABLED=1
go build -v -trimpath -ldflags "-s -w" -o securemail .

# Ensure the symbol table and DWARF debug sections are removed even when
# linking through wrappers that ignore the -s flag.
if command -v strip >/dev/null 2>&1; then
    strip --strip-all securemail
fi

echo "=== Build complete ==="
echo "Binary: ./securemail"
echo ""
echo "To run:"
echo "  1. Review config.json (adjust paths/ports as needed)"
echo "  2. ./securemail --config config.json"
echo ""
echo "Default admin password will be shown in logs on first run"
