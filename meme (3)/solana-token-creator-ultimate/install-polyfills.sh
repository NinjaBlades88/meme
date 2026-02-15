#!/bin/bash

echo "🔧 Installing Node.js Polyfills for Browser"
echo "==========================================="
echo ""

cd "$(dirname "$0")"

echo "📦 Installing buffer and stream-browserify..."
cd frontend
npm install buffer@^6.0.3 stream-browserify@^3.0.0 --legacy-peer-deps
cd ..

echo ""
echo "✅ Polyfills installed!"
echo ""
echo "Now restart your dev server:"
echo "  1. Stop the current server (Ctrl+C)"
echo "  2. Run: npm run dev"
echo "  3. Hard refresh browser (Ctrl+Shift+R)"
