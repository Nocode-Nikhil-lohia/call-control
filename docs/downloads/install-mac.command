#!/usr/bin/env bash
# Call Control — one-command installer for macOS
set -euo pipefail

REPO_URL="${CALL_CONTROL_REPO:-https://github.com/Nocode-Nikhil-lohia/call-control.git}"
INSTALL_DIR="${CALL_CONTROL_DIR:-$HOME/call-control}"
PORT="${PORT:-8080}"

green() { printf "\n\033[1;32m%s\033[0m\n" "$*"; }
yellow() { printf "\n\033[1;33m%s\033[0m\n" "$*"; }
red() { printf "\n\033[1;31m%s\033[0m\n" "$*" >&2; }

green "Call Control installer"

# --- prerequisites ---
if ! command -v git >/dev/null 2>&1; then
  red "git is missing. Install Apple Command Line Tools with: xcode-select --install"
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then
    yellow "Node.js is missing. Installing Node.js with Homebrew..."
    brew install node
  else
    red "Node.js 20.12+ is required. Install it from https://nodejs.org or install Homebrew first."
    exit 1
  fi
fi

if ! node -e "const [a,b]=process.versions.node.split('.').map(Number); process.exit(a>20||(a===20&&b>=12)?0:1)"; then
  red "Node.js 20.12 or newer is required. Current version: $(node -v)"
  exit 1
fi

# --- download ---
if [ ! -d "$INSTALL_DIR/.git" ]; then
  if [ -e "$INSTALL_DIR" ] && [ -n "$(ls -A "$INSTALL_DIR" 2>/dev/null || true)" ]; then
    red "$INSTALL_DIR already exists and is not a Call Control checkout. Set CALL_CONTROL_DIR to another folder."
    exit 1
  fi
  green "Cloning Call Control into $INSTALL_DIR"
  git clone --depth 1 "$REPO_URL" "$INSTALL_DIR"
else
  green "Using the existing checkout at $INSTALL_DIR"
fi

cd "$INSTALL_DIR"

green "Installing server and client dependencies (one-time, takes a couple of minutes)"
npm install
npm --prefix client install

[ -f .env ] || cp .env.example .env

# --- credentials ---
set_env() {
  node -e '
    const fs = require("fs");
    const [key, value] = process.argv.slice(1);
    const lines = fs.readFileSync(".env", "utf8").split(/\r?\n/).filter((l) => !l.startsWith(key + "="));
    lines.push(key + "=" + value);
    fs.writeFileSync(".env", lines.join("\n").trim() + "\n");
  ' "$1" "$2"
}

current_env() {
  grep -E "^$1=" .env | head -1 | cut -d= -f2- || true
}

if [ -r /dev/tty ]; then
  ask_value() {
    local label="$1" key="$2" placeholder="$3"
    local cur
    cur="$(current_env "$key")"
    if [ -z "$cur" ] || [ "$cur" = "$placeholder" ]; then
      printf "%s (press Enter to skip and add it to .env later): " "$label"
      local value=""
      IFS= read -r value < /dev/tty || value=""
      if [ -n "$value" ]; then
        set_env "$key" "$value"
      fi
    fi
  }

  green "Vapi credentials (stored only in your local .env)"
  ask_value "Vapi API key" "VAPI_API_KEY" "your_vapi_api_key"
  ask_value "Vapi phone number ID" "VAPI_PHONE_NUMBER_ID" "your_vapi_phone_number_id"
  ask_value "Vapi assistant ID" "VAPI_ASSISTANT_ID" "your_vapi_assistant_id"
  ask_value "Transfer number for human handoff (E.164, optional)" "TRANSFER_NUMBER" "+910000000000"
fi

# --- build ---
green "Building the React console"
CI=false npm run build

# --- run ---
if lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  yellow "Port $PORT is busy, using $((PORT + 1)) instead."
  PORT=$((PORT + 1))
fi

green "Starting Call Control at http://localhost:$PORT"
echo "First load can take a few seconds. Leave this terminal open; press Ctrl+C to stop."
( sleep 2; open "http://localhost:$PORT" >/dev/null 2>&1 || true ) &
NODE_ENV=production PORT="$PORT" npm start
