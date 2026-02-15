#!/bin/bash

echo "🔄 Switching to Minimal Test App"
echo "================================"
echo ""

cd "$(dirname "$0")"

# Backup current App if not already backed up
if [ ! -f "frontend/src/App.full.jsx" ]; then
    echo "📦 Backing up full App.jsx..."
    cp frontend/src/App.jsx frontend/src/App.full.jsx
fi

# Copy minimal app
echo "✅ Installing minimal test app..."
cp frontend/src/App.minimal.jsx frontend/src/App.jsx

echo ""
echo "✅ Minimal app installed!"
echo ""
echo "Now:"
echo "1. Refresh your browser (Ctrl + Shift + R)"
echo "2. You should see: '🎉 React is Working!'"
echo ""
echo "If you see it:"
echo "  - React works, the problem is in the full app code"
echo "  - Press F12 and check Console tab for errors"
echo ""
echo "If you DON'T see it:"
echo "  - Press F12 and share the Console errors"
echo ""
echo "To restore full app: ./restore-full-app.sh"
