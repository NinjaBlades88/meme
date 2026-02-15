#!/bin/bash

# Verification Script - Checks if all files are in place

echo "🔍 Verifying Solana Token Creator Setup"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

ERRORS=0
WARNINGS=0

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
    else
        echo -e "${RED}✗${NC} $1 - MISSING"
        ((ERRORS++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
    else
        echo -e "${RED}✗${NC} $1/ - MISSING"
        ((ERRORS++))
    fi
}

check_optional() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
    else
        echo -e "${YELLOW}⚠${NC} $1 - Optional (will be created)"
        ((WARNINGS++))
    fi
}

echo "📁 Checking Project Structure"
echo "=============================="
check_dir "frontend"
check_dir "frontend/src"
check_dir "frontend/src/components"
check_dir "frontend/src/contexts"
check_dir "frontend/src/pages"
check_dir "frontend/src/styles"
check_dir "frontend/src/utils"
check_dir "backend"
check_dir "backend/src"
check_dir "backend/src/routes"
echo ""

echo "⚛️  Checking Frontend Files"
echo "==========================="
check_file "frontend/package.json"
check_file "frontend/vite.config.js"
check_file "frontend/index.html"
check_file "frontend/src/main.jsx"
check_file "frontend/src/App.jsx"
check_file "frontend/src/contexts/NetworkContext.jsx"
check_file "frontend/src/pages/Dashboard.jsx"
check_file "frontend/src/pages/TokenCreator.jsx"
check_file "frontend/src/pages/TokenManager.jsx"
check_file "frontend/src/pages/LiquidityManager.jsx"
check_file "frontend/src/utils/solana.js"
check_file "frontend/src/utils/liquidity.js"
check_file "frontend/src/styles/App.css"
check_file "frontend/src/styles/Dashboard.css"
check_file "frontend/src/styles/TokenCreator.css"
check_file "frontend/src/styles/TokenManager.css"
check_file "frontend/src/styles/LiquidityManager.css"
check_file "frontend/.env.example"
check_optional "frontend/.env"
echo ""

echo "🔧 Checking Backend Files"
echo "=========================="
check_file "backend/package.json"
check_file "backend/src/index.js"
check_file "backend/src/routes/tokens.js"
check_file "backend/src/routes/liquidity.js"
check_file "backend/src/routes/metadata.js"
check_file "backend/.env.example"
check_optional "backend/.env"
check_dir "backend/uploads"
echo ""

echo "📦 Checking Root Files"
echo "======================"
check_file "package.json"
check_file "README.md"
check_file "DEPLOYMENT.md"
check_file "setup-complete.sh"
echo ""

echo "📊 Summary"
echo "=========="
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✓ All required files present!${NC}"
else
    echo -e "${RED}✗ $ERRORS missing file(s)${NC}"
fi

if [ $WARNINGS -gt 0 ]; then
    echo -e "${YELLOW}⚠ $WARNINGS optional file(s) will be created during setup${NC}"
fi

echo ""
if [ $ERRORS -eq 0 ]; then
    echo "✅ Project structure verified!"
    echo ""
    echo "Next steps:"
    echo "1. Run: chmod +x setup-complete.sh"
    echo "2. Run: ./setup-complete.sh"
    echo "3. Start development: npm run dev"
    exit 0
else
    echo "❌ Please fix missing files before continuing"
    exit 1
fi
