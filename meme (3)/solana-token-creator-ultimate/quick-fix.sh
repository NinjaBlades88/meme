#!/bin/bash

echo "🔧 Quick Fix - Installing Missing Dependencies"
echo "=============================================="
echo ""

cd "$(dirname "$0")"

echo "📦 Installing missing frontend dependencies..."
cd frontend
npm install crypto-js@^4.2.0 --legacy-peer-deps
npm install @metaplex-foundation/js@^0.19.4 --legacy-peer-deps
cd ..

echo ""
echo "✅ Missing dependencies installed!"
echo ""
echo "You can now run: npm run dev"
