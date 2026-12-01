#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
find js -name '*.js' -exec node --check {} \;
