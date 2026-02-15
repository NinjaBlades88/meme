#!/bin/bash

echo "🔍 Checking IPFS Configuration"
echo "=============================="
echo ""

cd "$(dirname "$0")"

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo "❌ backend/.env file not found!"
    echo ""
    echo "Creating from template..."
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env"
    echo ""
    echo "⚠️  IMPORTANT: Edit backend/.env and add your Pinata API keys!"
    echo ""
else
    echo "✅ backend/.env file exists"
    echo ""
fi

# Check if Pinata keys are set
if [ -f "backend/.env" ]; then
    if grep -q "PINATA_API_KEY=your_pinata" backend/.env || ! grep -q "PINATA_API_KEY=" backend/.env; then
        echo "⚠️  Pinata API key not configured"
        echo ""
        echo "To enable IPFS image storage:"
        echo "1. Go to: https://app.pinata.cloud/keys"
        echo "2. Create a free account (if you haven't already)"
        echo "3. Click 'New Key' and create an API key"
        echo "4. Edit backend/.env and add:"
        echo "   PINATA_API_KEY=your_actual_key"
        echo "   PINATA_SECRET_KEY=your_actual_secret"
        echo ""
    else
        PINATA_KEY=$(grep "PINATA_API_KEY=" backend/.env | cut -d '=' -f 2)
        if [ ! -z "$PINATA_KEY" ] && [ "$PINATA_KEY" != "your_pinata_api_key_here" ]; then
            echo "✅ Pinata API key is configured!"
            echo "   Key: ${PINATA_KEY:0:10}..."
            echo ""
            echo "🎉 IPFS is ready! Token images will be stored on Pinata."
        else
            echo "⚠️  Pinata API key placeholder detected"
            echo "   Please replace with your actual key from https://pinata.cloud"
            echo ""
        fi
    fi
fi

# Check backend health endpoint for IPFS status
echo "Checking backend status..."
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "✅ Backend is running on port 3001"
    echo ""
    echo "Testing health endpoint..."
    curl -s http://localhost:3001/health | python3 -m json.tool 2>/dev/null || echo "Backend running but health check unavailable"
    echo ""
else
    echo "⚠️  Backend is not running"
    echo "   Start with: npm run dev"
    echo ""
fi

echo ""
echo "📋 Summary:"
echo "=========="
if grep -q "PINATA_API_KEY=" backend/.env 2>/dev/null && ! grep -q "your_pinata" backend/.env; then
    echo "✅ IPFS: Configured with Pinata"
    echo "✅ Images: Will be uploaded to IPFS"
    echo "✅ Wallets: Will show token images"
else
    echo "⚠️  IPFS: Not configured"
    echo "ℹ️  Images: Will be stored locally"
    echo "⚠️  Wallets: Won't show token images (need IPFS)"
    echo ""
    echo "To fix: Add Pinata keys to backend/.env"
fi
echo ""
