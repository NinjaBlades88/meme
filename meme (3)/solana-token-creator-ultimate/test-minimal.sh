#!/bin/bash

echo "🧪 Testing with Minimal React App"
echo "=================================="
echo ""

cd "$(dirname "$0")"

# Backup original App
echo "Backing up App.jsx..."
cp frontend/src/App.jsx frontend/src/App.jsx.backup

# Copy test app
echo "Using minimal test App..."
cp frontend/src/App.test.jsx frontend/src/App.jsx

echo ""
echo "✅ Test app in place!"
echo ""
echo "Now open http://localhost:3000 in your browser"
echo "You should see: '🎉 React is Working!'"
echo ""
echo "To restore original app, run:"
echo "  mv frontend/src/App.jsx.backup frontend/src/App.jsx"
