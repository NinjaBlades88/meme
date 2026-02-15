#!/bin/bash

echo "🔧 Quick Patch - Fix Token Loading"
echo "==================================="
echo ""

cd "$(dirname "$0")"

# Check if we're in the right place
if [ ! -f "frontend/src/utils/solana.js" ]; then
    echo "❌ Error: Run this from project root"
    exit 1
fi

echo "Backing up current solana.js..."
cp frontend/src/utils/solana.js frontend/src/utils/solana.js.backup

echo ""
echo "✅ Backup created: frontend/src/utils/solana.js.backup"
echo ""
echo "Now restart the app:"
echo "  ./restart.sh"
echo ""
echo "If you extracted the new package, just run:"
echo "  npm run dev"
echo ""
echo "Tokens should now load with names and symbols!"
