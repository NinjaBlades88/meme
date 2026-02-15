#!/bin/bash

# Solana Token Creator - Complete Setup Script
# This script sets up the entire project and prepares it for deployment

set -e

echo "🚀 Solana Token Creator - Complete Setup"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Check if Node.js is installed
print_info "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js v18+ first."
    exit 1
fi
print_success "Node.js $(node --version) found"

# Check if npm is installed
print_info "Checking npm installation..."
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi
print_success "npm $(npm --version) found"

echo ""
echo "📦 Installing Dependencies"
echo "=========================="

# Install root dependencies
print_info "Installing root dependencies..."
npm install
print_success "Root dependencies installed"

# Install frontend dependencies
print_info "Installing frontend dependencies..."
cd frontend
npm install
print_success "Frontend dependencies installed"

# Install backend dependencies
print_info "Installing backend dependencies..."
cd ../backend
npm install
print_success "Backend dependencies installed"

cd ..

echo ""
echo "⚙️  Configuration Setup"
echo "======================"

# Setup backend .env if it doesn't exist
if [ ! -f "backend/.env" ]; then
    print_info "Creating backend .env file..."
    cp backend/.env.example backend/.env
    print_success "Backend .env created - Please update with your settings"
else
    print_info "Backend .env already exists"
fi

# Setup frontend .env if it doesn't exist
if [ ! -f "frontend/.env" ]; then
    print_info "Creating frontend .env file..."
    cp frontend/.env.example frontend/.env
    print_success "Frontend .env created - Please update with your settings"
else
    print_info "Frontend .env already exists"
fi

# Create uploads directory
print_info "Creating uploads directory..."
mkdir -p backend/uploads
print_success "Uploads directory created"

echo ""
echo "🎨 Building Frontend"
echo "==================="
print_info "This may take a few moments..."
cd frontend
npm run build
print_success "Frontend build complete"
cd ..

echo ""
echo "✅ Setup Complete!"
echo "=================="
echo ""
echo "Next Steps:"
echo "1. Update backend/.env with your RPC endpoints (if needed)"
echo "2. Update frontend/.env with your API URL (if deploying)"
echo "3. Start development: npm run dev"
echo "4. Test on Devnet first before using Mainnet"
echo ""
echo "Development Commands:"
echo "  npm run dev           - Start both frontend and backend"
echo "  cd frontend && npm run dev  - Start frontend only"
echo "  cd backend && npm run dev   - Start backend only"
echo ""
echo "Production Commands:"
echo "  cd frontend && npm run build  - Build frontend for production"
echo "  cd backend && npm start       - Start backend in production"
echo ""
echo "Documentation:"
echo "  README.md - Complete usage guide and API documentation"
echo ""
print_success "Ready to create tokens on Solana! 🪙"
