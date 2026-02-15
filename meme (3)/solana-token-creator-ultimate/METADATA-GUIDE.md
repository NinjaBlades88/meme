# 🎨 Token Metadata & Wallet Display Guide

## Why Your Token Shows as "Unknown"

Phantom and other wallets read token information from the **Metaplex Token Metadata** account. For your token to display properly, you need:

1. ✅ **Name and Symbol** - Created with the metadata account
2. ✅ **Metadata URI** - JSON file with token details and image
3. ✅ **Image hosted on IPFS** - Decentralized, permanent storage

## The Fix Applied

The new code now:
1. ✅ Creates proper Metaplex Token Metadata account
2. ✅ Uses `createCreateMetadataAccountV3Instruction`
3. ✅ Attaches name, symbol, and URI to your token
4. ✅ Wallets can now read and display your token!

## Metadata URI Format

Your metadata JSON should look like this:

```json
{
  "name": "My Token",
  "symbol": "MTK",
  "description": "This is my awesome token",
  "image": "https://gateway.pinata.cloud/ipfs/Qm...",
  "external_url": "https://mytoken.com",
  "attributes": [
    {
      "trait_type": "Type",
      "value": "Utility"
    },
    {
      "trait_type": "Supply",
      "value": "1000000"
    }
  ],
  "properties": {
    "files": [
      {
        "uri": "https://gateway.pinata.cloud/ipfs/Qm...",
        "type": "image/png"
      }
    ],
    "category": "image"
  }
}
```

## How to Set Up IPFS (For Images to Show in Wallet)

### Option 1: NFT.Storage (Free & Easy)

1. Go to https://nft.storage
2. Sign up (free)
3. Click "API Keys"
4. Create new key
5. Add to `backend/.env`:
```
NFT_STORAGE_API_KEY=your_key_here
```
6. Restart backend: `npm run dev`

### Option 2: Pinata (More Features)

1. Go to https://app.pinata.cloud
2. Sign up (free tier: 1GB)
3. Click "API Keys" → "New Key"
4. Enable pinning permissions
5. Add to `backend/.env`:
```
PINATA_API_KEY=your_api_key
PINATA_SECRET_KEY=your_secret_key
```
6. Restart backend

### Option 3: Local Storage (Works but No Wallet Images)

- No setup needed
- Images stored in `backend/uploads`
- ⚠️ Not permanent/decentralized
- ⚠️ Won't show in wallets (needs public URL)

## Testing Your Token

After creating a token:

1. **Check Solana Explorer:**
   - Go to https://explorer.solana.com/?cluster=devnet
   - Paste your token mint address
   - Look for "Token Metadata" section
   - Should show name, symbol, and URI

2. **Check in Phantom:**
   - Open Phantom wallet
   - Click "Settings" → "Developer Settings"
   - Enable "Testnet Mode"
   - Switch to Devnet
   - Your token should show with name & image!

3. **Verify Metadata:**
   - If you set a metadata URI, visit it
   - Should return JSON with token info
   - Image URL should be accessible

## Common Issues

### "Unknown Token" in Phantom
**Cause:** No metadata account created
**Fix:** Use the new code - it creates metadata automatically

### No Image Shows
**Cause:** Image not on IPFS or URL not accessible
**Fix:** Set up Pinata/NFT.Storage (see above)

### Metadata URI Error
**Cause:** URI not properly formatted or not accessible
**Fix:** Check the JSON format above

### Token Created But No Metadata
**Cause:** Metadata transaction failed (check console)
**Fix:** 
- Check you have enough SOL for rent
- Look at browser console (F12) for errors
- Metadata creates in separate transaction

## Manual Metadata Creation

If metadata didn't create automatically, you can add it later using Solana CLI:

```bash
# Install Metaplex CLI
npm install -g @metaplex-foundation/cli

# Create metadata
metaplex create_metadata \
  --mint YOUR_MINT_ADDRESS \
  --name "Token Name" \
  --symbol "SYM" \
  --uri "https://your-metadata-uri.json"
```

## Best Practices

✅ **DO:**
- Use IPFS for images (Pinata/NFT.Storage)
- Keep metadata URI under 200 characters
- Use PNG or JPG for images (< 5MB)
- Test on Devnet first
- Verify metadata in Solana Explorer

❌ **DON'T:**
- Use local file paths in URI
- Use temporary URLs (they'll break)
- Skip the metadata (token will be "Unknown")
- Forget to switch Phantom to Devnet for testing

## Example: Complete Token Creation Flow

1. **Upload image to IPFS:**
   - Backend automatically does this if configured
   - Returns: `https://gateway.pinata.cloud/ipfs/Qm...`

2. **Create metadata JSON:**
   - Backend creates this with image URL
   - Uploads JSON to IPFS
   - Returns: `https://gateway.pinata.cloud/ipfs/Qm...`

3. **Create token with metadata:**
   - Transaction 1: Create mint account
   - Transaction 2: Create metadata account (name, symbol, URI)
   - Transaction 3: Mint initial supply (if requested)

4. **Result:**
   - Token shows in Phantom with name & image
   - Fully functional SPL token
   - Metadata stored on-chain

## Need Help?

Check the browser console (F12) for detailed error messages. Most issues are:
- Not enough SOL for transaction fees
- IPFS not configured (images won't show)
- Wallet not on Devnet (for testing)
