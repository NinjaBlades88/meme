# 🚀 Solana Token Creator - Quick Start

## ONE COMMAND TO RUN EVERYTHING

```bash
chmod +x start.sh && ./start.sh
```

This automatically:
- ✅ Installs all dependencies (first time only)
- ✅ Applies code fixes
- ✅ Starts frontend at http://localhost:3000
- ✅ Starts backend at http://localhost:3001

**First run takes 1-2 minutes for npm install. Subsequent runs are instant!**

---

## What Happened To You

You ran `apply-code-fixes.sh` which fixed the code, but the dependencies weren't installed yet. The `concurrently` package (which runs frontend and backend together) wasn't available.

The `start.sh` script handles everything in the right order.

---

## Manual Installation (if preferred)

```bash
# 1. Install dependencies
npm install
cd frontend && npm install --legacy-peer-deps && cd ..
cd backend && npm install && cd ..

# 2. Apply code fixes
./apply-code-fixes.sh

# 3. Run
npm run dev
```

---

## After It's Running

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Connect your Phantom wallet (make sure you're on Devnet)
4. Start creating tokens!

## Stop Servers

Press `Ctrl+C` in the terminal.
