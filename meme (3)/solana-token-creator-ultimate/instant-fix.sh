#!/bin/bash

echo "🔧 Fixing App.jsx..."

# Navigate to the frontend src directory
cd "$(dirname "$0")/frontend/src"

# Fix the duplicate </Routes> tag
sed -i '50d' App.jsx

echo "✅ Fixed!"
echo ""
echo "The duplicate </Routes> tag has been removed."
echo ""
echo "Now just wait a few seconds and refresh your browser at:"
echo "http://localhost:3000"
echo ""
echo "If it's still not working, restart:"
echo "  cd ../.."
echo "  npm run dev"
