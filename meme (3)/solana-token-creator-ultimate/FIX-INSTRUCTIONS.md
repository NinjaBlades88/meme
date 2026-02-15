# 🔧 Dependency Fix Instructions

Your Solana Token Creator project has missing dependencies. Here are two ways to fix it:

## Option 1: Quick Fix (Recommended)
This just installs the missing packages without removing anything:

```bash
chmod +x quick-fix.sh
./quick-fix.sh
```

## Option 2: Complete Clean Install
This removes all node_modules and reinstalls everything from scratch:

```bash
chmod +x complete-fix.sh
./complete-fix.sh
```

## What was wrong?
The previous fix script removed these critical dependencies:
- `@metaplex-foundation/js` - Required for Solana token metadata
- `crypto-js` - Required by the wallet adapter packages

## After fixing
Once either fix script completes successfully, you can start the development servers:

```bash
npm run dev
```

This will start:
- Frontend on http://localhost:3000
- Backend on http://localhost:3001

## Manual Fix (if scripts don't work)
If the scripts don't work, you can manually install the missing packages:

```bash
cd frontend
npm install crypto-js@^4.2.0 --legacy-peer-deps
npm install @metaplex-foundation/js@^0.19.4 --legacy-peer-deps
cd ..
npm run dev
```

## Known Warnings
You may see peer dependency warnings - these are normal for this project due to wallet adapter version conflicts. They won't prevent the app from running.
