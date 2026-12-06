#!/bin/zsh

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

cd "$SCRIPT_DIR" || exit 1
echo "Starting arthurcv.com dev server from $SCRIPT_DIR..."
npm run dev -- --open
