# 🔧 Quick Fix - Frontend Not Loading

## Problem
You see:
```
sh: 1: vite: not found
cd frontend && npm run dev exited with code 127
```

And http://localhost:3000 doesn't load.

## Solution (30 seconds)

### Option 1: Run the Fix Script

```bash
chmod +x fix-frontend.sh
./fix-frontend.sh
```

Then start the app:
```bash
npm run dev
```

### Option 2: Manual Fix

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
cd ..
npm run dev
```

---

## What This Does

The frontend dependencies weren't installed correctly. This:
1. Removes old installation
2. Reinstalls everything properly
3. Ensures Vite is installed

---

## After Running Fix

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

Then open http://localhost:3000 in your browser!

---

## Still Having Issues?

### Check Node Version
```bash
node -v
```
Should be 18.x or higher

### Check npm Version
```bash
npm -v
```
Should be 9.x or higher

### Manual Vite Install
```bash
cd frontend
npm install vite @vitejs/plugin-react --save-dev --legacy-peer-deps
cd ..
npm run dev
```

---

## Prevention

To avoid this in the future, the setup script has been updated. If you extract the package fresh, run:

```bash
./setup.sh
```

It will now check that Vite is installed correctly.

---

## Need More Help?

1. Check that backend is running (you should see "Server running on port 3001")
2. Make sure you're in the project root directory
3. Try: `npm run dev:frontend` to test frontend alone
4. Check browser console (F12) for errors
