#!/bin/bash

echo "═══════════════════════════════════════════════════════════════"
echo "  🔧 Complete Frontend Fix & Restart"
echo "═══════════════════════════════════════════════════════════════"
echo ""

# Check if we're in the right directory
if [ ! -d "frontend" ] || [ ! -d "backend" ]; then
    echo "❌ Error: Please run this from the project root directory"
    echo "   (the directory containing frontend/ and backend/)"
    exit 1
fi

echo "✓ Found project directories"
echo ""

# Step 1: Kill any existing processes
echo "Step 1: Stopping any running processes..."
pkill -f "vite" 2>/dev/null
pkill -f "nodemon" 2>/dev/null
pkill -f "node.*3001" 2>/dev/null
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null
sleep 1
echo "✓ Processes stopped"
echo ""

# Step 2: Fix frontend
echo "Step 2: Reinstalling frontend dependencies..."
cd frontend
rm -rf node_modules package-lock.json
echo "   Installing... (this takes ~1 minute)"
npm install --legacy-peer-deps

if [ -f "node_modules/.bin/vite" ]; then
    echo "✓ Frontend dependencies installed"
else
    echo "⚠️  Vite missing, installing explicitly..."
    npm install vite @vitejs/plugin-react --save-dev --legacy-peer-deps
fi
cd ..
echo ""

# Step 3: Verify backend
echo "Step 3: Checking backend..."
cd backend
if [ ! -d "node_modules" ]; then
    echo "   Installing backend dependencies..."
    npm install
fi
echo "✓ Backend ready"
cd ..
echo ""

# Step 4: Test ports are free
echo "Step 4: Checking ports..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3000 is in use, killing process..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    sleep 1
fi

if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3001 is in use, killing process..."
    lsof -ti:3001 | xargs kill -9 2>/dev/null
    sleep 1
fi
echo "✓ Ports 3000 and 3001 are free"
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  ✅ FIX COMPLETE!"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "Now starting the application..."
echo ""
echo "You should see:"
echo "  1. Backend: 'Server running on port 3001'"
echo "  2. Frontend: 'Local: http://localhost:3000/'"
echo ""
echo "Then open: http://localhost:3000 in your browser"
echo ""
echo "Press Ctrl+C to stop the servers"
echo ""
echo "─────────────────────────────────────────────────────────────"
echo ""

# Start the app
npm run dev
