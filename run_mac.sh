#!/bin/bash
# GlowCheck Mac quick start. Run from Terminal: bash run_mac.sh
set -e
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is needed: https://www.python.org/downloads/"
  exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js is needed: https://nodejs.org/"
  exit 1
fi

if [ ! -d .venv ]; then
  python3 -m venv .venv
fi
. .venv/bin/activate
python -m pip install -r requirements.txt
if [ ! -f public/products.json ]; then
  echo "Downloading Kaggle dataset and generating actual product records..."
  python scripts/prepare_data.py
fi
npm install
printf '\nGlowCheck is ready to start. Open http://localhost:3000 in your browser.\n\n'
npm run dev
