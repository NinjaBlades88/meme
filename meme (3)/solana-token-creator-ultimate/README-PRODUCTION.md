# 🪙 Solana Token Creator - Production Ready

Create, manage, and distribute SPL tokens on Solana with a professional web interface.

## ✨ Features

### Token Creation
- ✅ Create SPL tokens with custom metadata
- ✅ Upload logos to IPFS (Pinata/NFT.Storage)
- ✅ Set name, symbol, decimals, supply
- ✅ Configure mint/freeze authorities
- ✅ Professional token metadata (Metaplex standard)

### Token Management
- ✅ Mint additional tokens
- ✅ Burn tokens
- ✅ Transfer to any wallet
- ✅ Freeze/unfreeze accounts
- ✅ Revoke authorities permanently
- ✅ Whitelist/blacklist addresses
- ✅ Batch distribute to multiple wallets
- ✅ Transaction history tracking

### Data & Storage
- ✅ **SQLite database** - Persistent storage
- ✅ **IPFS integration** - Decentralized metadata via Pinata/NFT.Storage
- ✅ **Local fallback** - Works without IPFS setup
- ✅ **Transaction history** - Complete audit trail

### DEX & Liquidity
- ✅ **Jupiter Aggregator** - Best swap rates
- ✅ **Raydium framework** - Liquidity pool support
- ✅ **Orca integration** - Alternative DEX option

## 🚀 Quick Start

### One-Command Setup

```bash
chmod +x setup-production.sh && ./setup-production.sh
npm run dev
```

Visit http://localhost:3000

### Manual Setup

```bash
# Install dependencies
npm install
cd backend && npm install
cd ../frontend && npm install --legacy-peer-deps

# Start development servers
npm run dev
```

## 🔧 Configuration

### IPFS Storage (Optional but Recommended)

**Option 1: Pinata (Recommended)**
```bash
# 1. Get API keys: https://app.pinata.cloud/keys
# 2. Edit backend/.env:
PINATA_API_KEY=your_key_here
PINATA_SECRET_KEY=your_secret_here
```

**Option 2: NFT.Storage (Free)**
```bash
# 1. Get API key: https://nft.storage/manage/
# 2. Edit backend/.env:
NFT_STORAGE_API_KEY=your_key_here
```

**No Setup Needed:**
- Without IPFS keys, images store locally
- Everything still works!
- Just not decentralized

### Private RPC (Optional - Better Performance)

```bash
# Get from: Helius, QuickNode, or Alchemy
# Add to backend/.env:
MAINNET_RPC=https://your-private-rpc
DEVNET_RPC=https://your-devnet-rpc
```

## 📁 Project Structure

```
solana-token-creator/
├── frontend/              # React + Vite frontend
│   ├── src/
│   │   ├── pages/        # Dashboard, TokenCreator, TokenManager
│   │   ├── utils/        # Solana interactions
│   │   ├── contexts/     # Network context
│   │   └── styles/       # CSS files
├── backend/               # Express API server
│   ├── src/
│   │   ├── database/     # SQLite setup
│   │   ├── routes/       # API endpoints
│   │   ├── services/     # IPFS, DEX integrations
│   │   └── index.js      # Server entry point
│   ├── uploads/          # Local file storage
│   └── data/             # SQLite database
└── docs/                  # Documentation
```

## 🌐 Deploy to Production

See [PRODUCTION-DEPLOYMENT.md](./PRODUCTION-DEPLOYMENT.md) for full guide.

### Quick Deploy Options:

**Railway (Easiest)**
1. Push to GitHub
2. Connect Railway to repo
3. Add environment variables
4. Deploy automatically

**Vercel + Railway**
- Frontend: Vercel (auto-deploys from GitHub)
- Backend: Railway (handles Node.js server)

**VPS (Full Control)**
- Use PM2 for process management
- nginx for reverse proxy
- See deployment guide for details

## 🎯 Usage Guide

### Create Your First Token

1. **Connect Wallet**
   - Click "Select Wallet"
   - Choose Phantom/Solflare
   - Approve connection

2. **Create Token**
   - Click "Create Token"
   - Fill in name, symbol, decimals
   - Upload logo (optional)
   - Set initial supply
   - Click "Create Token"
   - Approve transaction

3. **Manage Tokens**
   - View all your tokens
   - Mint, burn, transfer
   - Freeze accounts
   - Revoke authorities

### Switch Networks

- **Devnet** (Testing - Free SOL)
  - Click network toggle
  - Safe to experiment
  - Get free SOL from faucets

- **Mainnet** (Real Money!)
  - Click network toggle again
  - Requires real SOL
  - Creates real tokens

## 💾 Database

### SQLite (Default)
- Located: `backend/data/tokens.db`
- No setup required
- Perfect for small-medium usage

### PostgreSQL (Optional - High Scale)
```bash
# Install pg
npm install pg

# Add to backend/.env
DATABASE_URL=postgresql://user:pass@host/db

# Update backend/src/database/db.js to use PostgreSQL
```

## 🔐 Security

- ✅ Owner verification for sensitive operations
- ✅ Input validation on all endpoints
- ✅ CORS configuration
- ✅ Environment variable protection
- ⚠️  Add rate limiting for production
- ⚠️  Use HTTPS in production
- ⚠️  Use private RPC endpoints

## 📊 API Endpoints

```
GET    /api/tokens/user/:address      # Get user's tokens
GET    /api/tokens/:mint               # Get specific token
POST   /api/tokens                     # Save token
PUT    /api/tokens/:mint/supply        # Update supply
POST   /api/tokens/:mint/whitelist     # Add to whitelist
GET    /api/tokens/:mint/whitelist     # Get whitelist
POST   /api/tokens/:mint/blacklist     # Add to blacklist
GET    /api/tokens/:mint/blacklist     # Get blacklist
GET    /api/tokens/:mint/transactions  # Get history
POST   /api/metadata/upload            # Upload image/metadata
GET    /health                         # Health check
```

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Vite
- Solana Web3.js
- Wallet Adapter
- Framer Motion
- Tailwind CSS (utility classes)

**Backend:**
- Node.js + Express
- SQLite3 / PostgreSQL
- Multer (file uploads)
- Sharp (image processing)
- Axios (HTTP requests)

**Blockchain:**
- Solana SPL Token Program
- Metaplex Token Metadata
- Jupiter Aggregator (swaps)
- Raydium/Orca (liquidity)

## 🐛 Troubleshooting

### White Screen
- Check browser console (F12)
- Hard refresh: Ctrl+Shift+R
- Clear browser cache

### Wallet Won't Connect
- Install Phantom or Solflare
- Check wallet extension is enabled
- Try different browser

### Transaction Fails
- Ensure you have SOL for gas
- Check correct network (Devnet/Mainnet)
- Verify wallet has authority

### IPFS Upload Fails
- Check API keys in backend/.env
- Try alternative (Pinata ↔ NFT.Storage)
- Falls back to local storage automatically

## 📚 Documentation

- [Production Deployment Guide](./PRODUCTION-DEPLOYMENT.md)
- [API Documentation](./docs/API.md) (coming soon)
- [Troubleshooting Guide](./TROUBLESHOOTING.md) (coming soon)

## 🎉 All Limitations Fixed!

- ✅ **Database persistence** - SQLite with full CRUD
- ✅ **IPFS metadata storage** - Pinata/NFT.Storage integration
- ✅ **DEX integration** - Jupiter + Raydium/Orca ready
- ✅ **Production deployment** - Railway/Vercel guides included
- ✅ **Error handling** - Comprehensive try-catch
- ✅ **Transaction history** - Complete audit trail
- ✅ **Whitelist/Blacklist** - Database-backed lists

## 📝 License

MIT

## 🤝 Contributing

PRs welcome! Please open an issue first.

## ⚠️ Disclaimer

This software is provided as-is. Use at your own risk. Creating tokens on Mainnet costs real money. Always test on Devnet first.
