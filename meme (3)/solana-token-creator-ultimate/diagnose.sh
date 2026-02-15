#!/bin/bash

echo "🔍 Solana Token Creator - Diagnostic Check"
echo "=========================================="
echo ""

cd "$(dirname "$0")"

echo "1️⃣ Checking if servers are running..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "   ✅ Frontend server running on port 3000"
else
    echo "   ❌ Frontend server NOT running"
fi

if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null ; then
    echo "   ✅ Backend server running on port 3001"
else
    echo "   ❌ Backend server NOT running"
fi

echo ""
echo "2️⃣ Checking dependencies..."
if [ -d "frontend/node_modules/@solana" ]; then
    echo "   ✅ Solana packages installed"
else
    echo "   ❌ Solana packages NOT found - need to reinstall"
fi

if [ -f "frontend/node_modules/@solana/wallet-adapter-react-ui/lib/styles.css" ]; then
    echo "   ✅ Wallet adapter CSS found"
elif [ -f "frontend/node_modules/@solana/wallet-adapter-react-ui/styles.css" ]; then
    echo "   ✅ Wallet adapter CSS found (alt location)"
else
    echo "   ⚠️  Wallet adapter CSS location unknown"
fi

echo ""
echo "3️⃣ Checking code fixes..."
if grep -q "Keypair," frontend/src/utils/solana.js; then
    echo "   ✅ Keypair import present"
else
    echo "   ❌ Keypair import missing"
fi

if grep -q "import.meta.env" frontend/src/contexts/NetworkContext.jsx; then
    echo "   ✅ Vite env vars used"
else
    echo "   ❌ Still using process.env"
fi

echo ""
echo "4️⃣ Browser console check instructions:"
echo "   Open http://localhost:3000 in browser"
echo "   Press F12 to open Developer Tools"
echo "   Click 'Console' tab"
echo "   Look for RED error messages"
echo ""
echo "Common errors to look for:"
echo "   - 'Failed to resolve import' = missing package"
echo "   - 'X is not defined' = code error"  
echo "   - 'Cannot read property' = undefined variable"
echo ""
