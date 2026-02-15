#!/bin/bash

echo "🔄 Restoring Full App"
echo "===================="
echo ""

cd "$(dirname "$0")"

if [ -f "frontend/src/App.full.jsx" ]; then
    echo "✅ Restoring full app..."
    cp frontend/src/App.full.jsx frontend/src/App.jsx
    echo ""
    echo "✅ Full app restored!"
    echo ""
    echo "Refresh your browser (Ctrl + Shift + R)"
else
    echo "❌ No backup found (App.full.jsx doesn't exist)"
    echo ""
    echo "The current App.jsx is either:"
    echo "  - The original full app, or"
    echo "  - The minimal test app"
fi
