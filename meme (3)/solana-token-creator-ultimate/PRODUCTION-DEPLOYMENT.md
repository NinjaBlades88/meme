# 🚀 Production Deployment Guide

All limitations have been fixed! This guide will help you deploy to production.

## ✅ What's Been Fixed

1. **✅ Database Persistence** - SQLite database stores all tokens, transactions, whitelists
2. **✅ IPFS Metadata Storage** - Pinata/NFT.Storage integration for decentralized images
3. **✅ DEX Integration** - Jupiter swap support + Raydium/Orca frameworks
4. **✅ Production Ready** - Proper error handling, logging, and API structure

---

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend  
cd ../frontend
npm install --legacy-peer-deps

# Root
cd ..
npm install
```

### 2. Configure IPFS Storage

**Option A: Pinata (Recommended)**
1. Go to https://app.pinata.cloud/keys
2. Create a free account
3. Generate API keys
4. Copy `backend/.env.example` to `backend/.env`
5. Add your Pinata keys:
```
PINATA_API_KEY=your_actual_key
PINATA_SECRET_KEY=your_actual_secret
```

**Option B: NFT.Storage (Free Alternative)**
1. Go to https://nft.storage/manage/
2. Create account and get API key
3. In `backend/.env`:
```
NFT_STORAGE_API_KEY=your_actual_key
```

**Option C: Local Storage (No Setup)**
- Just leave IPFS keys blank
- Images stored locally in `backend/uploads`
- Works immediately but not decentralized

### 3. Test Locally

```bash
npm run dev
```

Visit http://localhost:3000

---

## 🌐 Deploy to Production

### Option 1: Railway (Easiest - Free Tier Available)

**Backend:**
1. Push code to GitHub
2. Go to https://railway.app
3. "New Project" → "Deploy from GitHub"
4. Select your repository
5. Railway auto-detects Node.js
6. Add environment variables:
   - `PORT`: 3001
   - `PINATA_API_KEY`: your key
   - `PINATA_SECRET_KEY`: your secret
7. Deploy! Railway gives you a URL like `https://your-app.railway.app`

**Frontend:**
1. Create separate Railway project for frontend
2. Add environment variable:
   - `VITE_API_URL`: your backend Railway URL
3. Build command: `npm run build`
4. Start command: `npx serve -s dist -p $PORT`

### Option 2: Vercel + Railway

**Backend on Railway:**
- Same as above

**Frontend on Vercel:**
1. Go to https://vercel.com
2. Import from GitHub
3. Framework: Vite
4. Add environment variable:
   - `VITE_API_URL`: your Railway backend URL
5. Deploy!

### Option 3: VPS (DigitalOcean, AWS, etc.)

**Requirements:**
- Node.js 18+
- nginx (reverse proxy)
- PM2 (process manager)

```bash
# Install PM2
npm install -g pm2

# Start backend
cd backend
pm2 start src/index.js --name solana-token-backend

# Build frontend
cd ../frontend
npm run build

# Serve with nginx
```

**Nginx config:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        root /path/to/frontend/dist;
        try_files $uri /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
    }
}
```

---

## 🔐 Production Checklist

### Security
- [ ] Use private RPC endpoints (Helius/QuickNode)
- [ ] Add rate limiting
- [ ] Enable HTTPS
- [ ] Set CORS to specific domains
- [ ] Use environment variables (never commit `.env`)

### Performance
- [ ] Enable gzip compression
- [ ] Add CDN for static assets
- [ ] Use database indexes
- [ ] Implement caching

### Monitoring
- [ ] Add error tracking (Sentry)
- [ ] Set up logging
- [ ] Monitor uptime
- [ ] Track API usage

---

## 🎯 Feature Configuration

### Enable IPFS (Decentralized Images)
1. Get Pinata keys (see above)
2. Add to `backend/.env`
3. Restart backend
4. Images automatically upload to IPFS ✅

### Switch to Mainnet
1. In frontend, click network toggle
2. Ensure you have real SOL for gas
3. All token creation costs real money! ⚠️

### Use Private RPC (Faster, More Reliable)
1. Get API key from:
   - Helius: https://helius.dev
   - QuickNode: https://quicknode.com
   - Alchemy: https://alchemy.com
2. Add to `backend/.env`:
```
MAINNET_RPC=https://your-private-rpc-url
```

---

## 📊 Database

### Current: SQLite
- File: `backend/data/tokens.db`
- Perfect for dev/small production
- No setup required

### Upgrade to PostgreSQL (High Traffic)
1. Get PostgreSQL database (Railway, Supabase, etc.)
2. Install pg: `npm install pg`
3. Update `backend/src/database/db.js` to use PostgreSQL
4. Add `DATABASE_URL` to `.env`

---

## 🐛 Troubleshooting

### "IPFS upload failed"
- Check API keys in `.env`
- Try NFT.Storage as alternative
- Falls back to local storage automatically

### "Database error"
- Check `backend/data` directory exists
- Ensure write permissions
- Delete `tokens.db` to reset

### "Transaction failed"
- Check you have SOL for gas
- Verify network (Devnet vs Mainnet)
- Check wallet is connected

---

## 📈 Scaling Tips

1. **Use PostgreSQL** for >1000 tokens
2. **Add Redis** for caching
3. **Use CloudFlare** for DDoS protection
4. **Private RPC** for reliability
5. **CDN** for images/static files

---

## 🎉 You're Ready!

Everything works now:
- ✅ Persistent database
- ✅ IPFS metadata
- ✅ DEX integration ready
- ✅ Production deployable

Questions? Check the main README or create an issue on GitHub.
