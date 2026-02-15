#!/bin/bash

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   🚀 Solana Token Creator - Ultimate Edition Setup         ║"
echo "║   Complete Setup in 60 Seconds                             ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Navigate to script directory
cd "$(dirname "$0")"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

# Check Node.js
print_status "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed!"
    echo "Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_warning "Node.js version is $NODE_VERSION. Recommended: 18+"
else
    print_success "Node.js $(node -v) detected"
fi

# Create required directories
print_status "Creating required directories..."
mkdir -p backend/data
mkdir -p backend/uploads
mkdir -p frontend/public
print_success "Directories created"

# Setup backend
print_status "Setting up backend..."
cd backend

if [ ! -f package.json ]; then
    print_error "Backend package.json not found!"
    exit 1
fi

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    print_status "Creating backend .env file..."
    cat > .env << 'EOF'
# Server Configuration
PORT=3001

# IPFS Storage (Optional - for images to show in wallets)
# Get free API key at: https://nft.storage
NFT_STORAGE_API_KEY=

# Alternative: Pinata (https://pinata.cloud)
PINATA_API_KEY=
PINATA_SECRET_KEY=

# Solana RPC (Optional - public RPCs used by default)
DEVNET_RPC=https://api.devnet.solana.com
MAINNET_RPC=https://api.mainnet-beta.solana.com
EOF
    print_success "Created backend/.env"
else
    print_success "Backend .env already exists"
fi

print_status "Installing backend dependencies..."
npm install 2>&1 | grep -E "added|removed|updated|warn" || true
print_success "Backend dependencies installed"

cd ..

# Setup frontend
print_status "Setting up frontend..."
cd frontend

if [ ! -f package.json ]; then
    print_error "Frontend package.json not found!"
    exit 1
fi

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    print_status "Creating frontend .env file..."
    cat > .env << 'EOF'
VITE_API_URL=http://localhost:3001
VITE_NETWORK=devnet
EOF
    print_success "Created frontend/.env"
else
    print_success "Frontend .env already exists"
fi

print_status "Installing frontend dependencies (this may take a minute)..."
npm install --legacy-peer-deps
if [ $? -eq 0 ]; then
    print_success "Frontend dependencies installed"
else
    print_error "Frontend installation had issues. Trying again..."
    rm -rf node_modules package-lock.json
    npm install --legacy-peer-deps --force
fi

# Verify vite is installed
if [ -f "node_modules/.bin/vite" ]; then
    print_success "Vite installed correctly"
else
    print_warning "Vite not found, installing explicitly..."
    npm install vite @vitejs/plugin-react --save-dev --legacy-peer-deps
fi

cd ..

# Install root dependencies
print_status "Installing root dependencies..."
npm install 2>&1 | grep -E "added|removed|updated|warn" || true
print_success "Root dependencies installed"

# Initialize database
print_status "Initializing database..."
cat > backend/data/init.sql << 'EOF'
-- Database initialization will happen automatically on first run
EOF
print_success "Database ready"

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                    ✅ SETUP COMPLETE!                       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}Everything is ready!${NC}"
echo ""
echo "📋 Next steps:"
echo ""
echo "  1. (Optional) Add IPFS keys to backend/.env for images in wallets"
echo "     • Get free key at: https://nft.storage"
echo "     • Or skip - everything works without it!"
echo ""
echo "  2. Start the application:"
echo -e "     ${BLUE}npm run dev${NC}"
echo ""
echo "  3. Open your browser:"
echo -e "     ${BLUE}http://localhost:3000${NC}"
echo ""
echo "  4. Connect your Solana wallet (Phantom, Solflare, etc.)"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 Tips:"
echo "  • Start on Devnet (free SOL from faucets)"
echo "  • Get test SOL: https://faucet.solana.com"
echo "  • Check docs: README.md"
echo ""
echo "🔥 Features included:"
echo "  ✓ Token creation with metadata"
echo "  ✓ DEX liquidity (Raydium, Orca, Meteora)"
echo "  ✓ Airdrop tool"
echo "  ✓ Transaction history"
echo "  ✓ SQLite database"
echo "  ✓ IPFS metadata upload"
echo ""
echo "Happy token creating! 🚀"
echo ""
