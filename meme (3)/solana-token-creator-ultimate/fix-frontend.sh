#!/bin/bash

echo "🔧 Quick Fix for Frontend"
echo "=========================="
echo ""

cd "$(dirname "$0")"

echo "📍 Current directory: $(pwd)"
echo ""

# Go to frontend
if [ -d "frontend" ]; then
    cd frontend
    echo "✓ Found frontend directory"
else
    echo "✗ Frontend directory not found!"
    exit 1
fi

echo ""
echo "🗑️  Cleaning old installations..."
rm -rf node_modules package-lock.json

echo ""
echo "📦 Installing all frontend dependencies..."
echo "   (This may take 1-2 minutes)"
echo ""

npm install --legacy-peer-deps

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation complete!"
    echo ""
    echo "Verifying Vite..."
    if [ -f "node_modules/.bin/vite" ]; then
        echo "✓ Vite is installed"
    else
        echo "⚠️  Vite not found, installing..."
        npm install vite @vitejs/plugin-react --save-dev --legacy-peer-deps
    fi
    
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "✅ Frontend is now fixed!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "Run this to start the app:"
    echo "  cd .."
    echo "  npm run dev"
    echo ""
else
    echo ""
    echo "❌ Installation failed"
    echo ""
    echo "Try this manually:"
    echo "  cd frontend"
    echo "  rm -rf node_modules package-lock.json"
    echo "  npm install --legacy-peer-deps"
fi
