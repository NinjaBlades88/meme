# 🛠️ White Screen Fix - Complete Guide

## The Problem
The app shows a white screen because of two code bugs:

1. **Missing Keypair import** in `frontend/src/utils/solana.js`
2. **Wrong environment variables** in `frontend/src/contexts/NetworkContext.jsx`

## Quick Fix (Recommended)

Run this script to automatically fix the code:

```bash
chmod +x apply-code-fixes.sh
./apply-code-fixes.sh
```

Then restart your dev server (if it's running, press Ctrl+C first):

```bash
npm run dev
```

## Manual Fix

If the script doesn't work, manually apply these changes:

### Fix 1: frontend/src/utils/solana.js

**Change line 1-7 from:**
```javascript
import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
} from '@solana/web3.js';
```

**To:**
```javascript
import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  Keypair,
} from '@solana/web3.js';
```

**Change line 42 from:**
```javascript
const mintKeypair = web3.Keypair.generate();
```

**To:**
```javascript
const mintKeypair = Keypair.generate();
```

### Fix 2: frontend/src/contexts/NetworkContext.jsx

**Change lines 21-23 from:**
```javascript
const rpcEndpoint = network === 'mainnet-beta'
  ? process.env.REACT_APP_MAINNET_RPC || 'https://api.mainnet-beta.solana.com'
  : process.env.REACT_APP_DEVNET_RPC || 'https://api.devnet.solana.com';
```

**To:**
```javascript
const rpcEndpoint = network === 'mainnet-beta'
  ? import.meta.env.VITE_MAINNET_RPC || 'https://api.mainnet-beta.solana.com'
  : import.meta.env.VITE_DEVNET_RPC || 'https://api.devnet.solana.com';
```

## After Fixing

1. Stop the dev server if running (Ctrl+C)
2. Restart it: `npm run dev`
3. Open http://localhost:3000
4. Connect your Phantom wallet
5. Start creating tokens!

## Still Having Issues?

Check the browser console (F12) for specific error messages and share them.
