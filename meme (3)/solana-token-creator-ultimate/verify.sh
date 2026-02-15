#!/bin/bash

echo "🔍 Verifying Solana Token Creator Installation..."
echo ""

ERRORS=0

# Check directories
echo "📁 Checking directory structure..."
for dir in "frontend" "backend" "backend/src" "backend/src/routes" "backend/src/database" "backend/src/services" "frontend/src" "frontend/src/pages" "frontend/src/utils"; do
    if [ -d "$dir" ]; then
        echo "  ✓ $dir"
    else
        echo "  ✗ $dir - MISSING"
        ((ERRORS++))
    fi
done
echo ""

# Check critical files
echo "📄 Checking critical files..."
for file in "package.json" "setup.sh" "backend/package.json" "frontend/package.json" "backend/src/index.js" "frontend/src/main.jsx"; do
    if [ -f "$file" ]; then
        echo "  ✓ $file"
    else
        echo "  ✗ $file - MISSING"
        ((ERRORS++))
    fi
done
echo ""

# Check Node.js
echo "🔧 Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "  ✓ Node.js $NODE_VERSION"
else
    echo "  ✗ Node.js not found"
    ((ERRORS++))
fi
echo ""

# Check npm
echo "📦 Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo "  ✓ npm $NPM_VERSION"
else
    echo "  ✗ npm not found"
    ((ERRORS++))
fi
echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ERRORS -eq 0 ]; then
    echo "✅ All checks passed!"
    echo ""
    echo "Next step: Run './setup.sh' to install dependencies"
else
    echo "❌ Found $ERRORS error(s)"
    echo ""
    echo "Please fix the issues above before proceeding"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
