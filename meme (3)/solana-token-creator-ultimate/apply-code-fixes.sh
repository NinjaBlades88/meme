#!/bin/bash

echo "🔧 Applying Code Fixes"
echo "====================="
echo ""

cd "$(dirname "$0")"

# Fix 1: Update solana.js to import Keypair
echo "Fixing solana.js..."
sed -i 's/web3\.Keypair\.generate()/Keypair.generate()/g' frontend/src/utils/solana.js
sed -i 's/LAMPORTS_PER_SOL,/LAMPORTS_PER_SOL,\n  Keypair,/g' frontend/src/utils/solana.js

# Fix 2: Update NetworkContext to use Vite env vars
echo "Fixing NetworkContext.jsx..."
sed -i 's/process\.env\.REACT_APP_/import.meta.env.VITE_/g' frontend/src/contexts/NetworkContext.jsx

echo ""
echo "✅ Code fixes applied!"
echo ""
echo "Please restart the dev server:"
echo "  npm run dev"
