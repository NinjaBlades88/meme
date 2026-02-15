#!/bin/bash

echo "🚀 Solana Token Creator - Production Setup"
echo "=========================================="
echo ""

cd "$(dirname "$0")"

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend/.env file..."
    cp backend/.env.example backend/.env
    echo "⚠️  IMPORTANT: Edit backend/.env and add your IPFS API keys!"
    echo "   Get free keys at: https://nft.storage or https://pinata.cloud"
    echo ""
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install --legacy-peer-deps
cd ..

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Edit backend/.env and add IPFS API keys (optional but recommended)"
echo "   2. Run: npm run dev"
echo "   3. Visit: http://localhost:3000"
echo ""
echo "📚 See PRODUCTION-DEPLOYMENT.md for deployment instructions"
echo ""
echo "Features enabled:"
echo "   ✅ SQLite database (automatic)"
echo "   ✅ Local file storage (works now)"
echo "   ⚙️  IPFS storage (add keys to backend/.env)"
echo "   ⚙️  DEX integration (ready to use)"
echo ""
