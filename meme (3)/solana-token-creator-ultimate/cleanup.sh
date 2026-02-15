#!/bin/bash

echo "🧹 Cleaning up old processes..."
echo ""

# Kill any processes running on port 3000 and 3001
echo "Killing processes on port 3000..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || echo "  No process found on port 3000"

echo "Killing processes on port 3001..."
lsof -ti:3001 | xargs kill -9 2>/dev/null || echo "  No process found on port 3001"

# Also kill any node processes that might be related
echo "Killing any remaining node/nodemon processes..."
pkill -f "nodemon" 2>/dev/null || echo "  No nodemon processes found"
pkill -f "vite" 2>/dev/null || echo "  No vite processes found"

echo ""
echo "✅ Cleanup complete!"
echo ""
echo "Now you can run: npm run dev"
