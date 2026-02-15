#!/bin/bash

echo "🧪 Testing with Simple React App"
echo "================================"
echo ""

cd "$(dirname "$0")"

# Backup current App
echo "📦 Backing up current App.jsx..."
cp frontend/src/App.jsx frontend/src/App.jsx.backup

# Use simple app
echo "📝 Switching to simple test app..."
cp frontend/src/App.simple.jsx frontend/src/App.jsx

echo ""
echo "✅ Simple app in place!"
echo ""
echo "The dev server should auto-reload."
echo "Check http://localhost:3000"
echo ""
echo "You should see: '✅ IT WORKS!'"
echo ""
echo "To restore the full app:"
echo "  mv frontend/src/App.jsx.backup frontend/src/App.jsx"
