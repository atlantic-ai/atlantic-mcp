#!/bin/sh
# Download this wrapper, review it, and run it from disk. Never pipe it to sh.
set -eu
if [ "$#" -lt 2 ]; then
  echo 'Usage: sh install.sh VERSION TRUSTED_SHA256 [setup options]' >&2
  exit 1
fi
version=$1
expected=$2
shift 2
case "$version" in *[!0-9.]*|'') echo 'Invalid release version' >&2; exit 1;; esac
if ! printf '%s' "$version" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'; then exit 1; fi
if ! printf '%s' "$expected" | grep -Eq '^[a-fA-F0-9]{64}$'; then echo 'An independently trusted SHA256 is required' >&2; exit 1; fi
command -v node >/dev/null || { echo 'Install Node.js 22 or newer first' >&2; exit 1; }
node -e 'if(Number(process.versions.node.split(".")[0])<22)process.exit(1)'
install_dir=${ATLANTIC_INSTALL_DIR:-"${XDG_DATA_HOME:-$HOME/.local/share}/atlantic-mcp"}
mkdir -p "$install_dir"
temp=$(mktemp "$install_dir/.download.XXXXXX")
trap 'rm -f "$temp"' EXIT HUP INT TERM
curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --max-time 30 --max-filesize 1048576 \
  "https://github.com/atlantic-ai/atlantic-mcp/releases/download/v$version/atlantic.mjs" -o "$temp"
node -e 'const fs=require("node:fs"),crypto=require("node:crypto");const actual=crypto.createHash("sha256").update(fs.readFileSync(process.argv[1])).digest("hex");if(actual!==process.argv[2].toLowerCase()){console.error("SHA256 mismatch; no code executed");process.exit(1)}' "$temp" "$expected"
if [ -L "$install_dir/atlantic.mjs" ]; then echo 'Refusing symlink destination' >&2; exit 1; fi
if [ -e "$install_dir/atlantic.mjs" ]; then
  node -e 'const fs=require("node:fs");if(!fs.statSync(process.argv[1]).isFile()||!fs.readFileSync(process.argv[1],"utf8").includes("ATLANTIC_SINGLE_FILE_RELEASE")){console.error("Destination belongs to another file; choose ATLANTIC_INSTALL_DIR explicitly");process.exit(1)}' "$install_dir/atlantic.mjs"
fi
chmod 700 "$temp"
mv "$temp" "$install_dir/atlantic.mjs"
printf 'Verified helper installed at %s\n' "$install_dir/atlantic.mjs"
node "$install_dir/atlantic.mjs" setup "$@"
