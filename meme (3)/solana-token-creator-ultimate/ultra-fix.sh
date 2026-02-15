#!/bin/bash

echo "🔧 Ultra-Simple Fix Script"
echo "=========================="
echo ""

# Navigate to project root
cd "$(dirname "$0")"

echo "Step 1: Installing root dependencies (concurrently)..."
npm install
echo ""

echo "Step 2: Installing frontend..."
cd frontend
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
echo ""

echo "Step 3: Installing backend..."
cd ../backend
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ..
echo ""

echo "✅ All fixed!"
echo ""
echo "Now run: npm run dev"
echo "Then open: http://localhost:3000"
