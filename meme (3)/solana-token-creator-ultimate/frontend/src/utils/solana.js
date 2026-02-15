import {
  PublicKey,
  Transaction,
  SystemProgram,
  Keypair,
  SYSVAR_RENT_PUBKEY,
} from '@solana/web3.js';
import { Buffer } from 'buffer';
import {
  TOKEN_PROGRAM_ID,
  MINT_SIZE,
  AuthorityType,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  createTransferInstruction,
  createBurnInstruction,
  createFreezeAccountInstruction,
  createThawAccountInstruction,
  createSetAuthorityInstruction,
} from '@solana/spl-token';
import { createCreateMetadataAccountV3Instruction, Metadata } from '@metaplex-foundation/mpl-token-metadata';
import axios from 'axios';

// Ensure Buffer exists in Vite/browser environment
// (mpl-token-metadata & PDA derivation rely on Buffer)
if (typeof globalThis !== 'undefined' && !globalThis.Buffer) {
  globalThis.Buffer = Buffer;
}

// Metaplex Token Metadata program id (constant across clusters)
const TOKEN_METADATA_PROGRAM_ID = new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function requireWallet(wallet) {
  if (!wallet?.publicKey) throw new Error('Wallet not connected');
  if (!wallet.sendTransaction) throw new Error('Wallet adapter missing sendTransaction');
}

async function sendTx(connection, wallet, tx, extraSigners = []) {
  requireWallet(wallet);

  tx.feePayer = wallet.publicKey;
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
  tx.recentBlockhash = blockhash;

  if (extraSigners.length) {
    tx.partialSign(...extraSigners);
  }

  const sig = await wallet.sendTransaction(tx, connection);
  await connection.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, 'confirmed');
  return sig;
}

function toBaseUnits(amountStr, decimals) {
  // Safe decimal -> BigInt conversion (avoids floating point)
  const s = String(amountStr ?? '').trim();
  if (!s) return 0n;
  if (!/^[0-9]+(\.[0-9]+)?$/.test(s)) throw new Error('Invalid amount');

  const [whole, frac = ''] = s.split('.');
  const fracPadded = (frac + '0'.repeat(decimals)).slice(0, decimals);
  const digits = (whole + fracPadded).replace(/^0+/, '') || '0';
  return BigInt(digits);
}

function deriveMetadataPda(mint) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('metadata'), TOKEN_METADATA_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    TOKEN_METADATA_PROGRAM_ID
  )[0];
}

function normalizeCreators(creators, fallbackPublicKey) {
  // mpl-token-metadata requires creators addresses as PublicKey and shares totaling 100.
  // This function is defensive: it *never* throws due to user input.
  const list = Array.isArray(creators) ? creators : [];

  const parsed = [];
  for (const c of list) {
    const raw = c?.address ? String(c.address).trim() : '';
    const shareNum = Number(c?.share ?? 0);
    if (!raw || !Number.isFinite(shareNum) || shareNum <= 0) continue;
    try {
      parsed.push({
        address: new PublicKey(raw),
        verified: false,
        share: shareNum,
      });
    } catch {
      // Skip invalid base58 strings
      console.warn('Invalid creator address skipped:', raw);
    }
  }

  if (!parsed.length) {
    return [{ address: fallbackPublicKey, verified: false, share: 100 }];
  }

  // Normalize shares to integers summing to 100
  const total = parsed.reduce((sum, c) => sum + c.share, 0) || 1;
  const normalized = parsed.map((c) => ({
    address: c.address,
    verified: c.verified,
    share: Math.max(0, Math.min(100, Math.round((c.share / total) * 100))),
  }));

  const sumShares = normalized.reduce((sum, c) => sum + c.share, 0);
  if (sumShares !== 100 && normalized.length) {
    normalized[0].share = Math.max(0, Math.min(100, normalized[0].share + (100 - sumShares)));
  }

  return normalized;
}

export async function getUserTokens(publicKey, network) {
  try {
    const response = await axios.get(`${API_URL}/api/tokens/user/${publicKey.toBase58()}`, {
      params: { network },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user tokens:', error);
    return [];
  }
}


// Fetch metadata for a single token mint
export async function getTokenMetadata(connection, mintAddress) {
  try {
    const mintPubkey = new PublicKey(mintAddress);
    
    // Derive metadata account address
    const [metadataAccount] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('metadata'),
        TOKEN_METADATA_PROGRAM_ID.toBuffer(),
        mintPubkey.toBuffer(),
      ],
      TOKEN_METADATA_PROGRAM_ID
    );

    // Fetch metadata account with timeout
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Metadata fetch timeout')), 3000)
    );
    
    const fetchPromise = connection.getAccountInfo(metadataAccount);
    const accountInfo = await Promise.race([fetchPromise, timeoutPromise]);
    
    if (!accountInfo) {
      return { name: 'Unknown', symbol: 'N/A', uri: '' };
    }

    // Deserialize metadata
    const [metadata] = Metadata.deserialize(accountInfo.data);
    
    return {
      name: metadata?.data?.name?.replace(/\0/g, '').trim() || 'Unknown',
      symbol: metadata?.data?.symbol?.replace(/\0/g, '').trim() || 'N/A',
      uri: metadata?.data?.uri?.replace(/\0/g, '').trim() || '',
    };
  } catch (error) {
    console.warn('Failed to fetch metadata for', mintAddress, error.message);
    return { name: 'Unknown', symbol: 'N/A', uri: '' };
  }
}

// Fetch SOL balance and all token balances held by the connected wallet.
// This is used for the dashboard + manage screens (independent of tokens created by this app).
export async function getWalletOverview({ connection, walletPublicKey }) {
  try {
    const solLamports = await connection.getBalance(walletPublicKey, 'confirmed');

    // SPL Token accounts
    const resp = await connection.getParsedTokenAccountsByOwner(walletPublicKey, {
      programId: TOKEN_PROGRAM_ID,
    });

    // Process tokens with metadata fetching
    const tokensWithMetadata = await Promise.allSettled(
      resp.value.map(async (acc) => {
        const info = acc.account.data.parsed.info;
        const mint = info.mint;
        const decimals = info.tokenAmount.decimals;
        const uiAmount = info.tokenAmount.uiAmount ?? 0;
        const amount = info.tokenAmount.amount;
        
        // Skip tokens with 0 balance
        if (Number(amount) === 0) {
          return null;
        }
        
        // Fetch metadata for this token (with timeout)
        let metadata = { name: 'Unknown', symbol: 'N/A', uri: '' };
        try {
          metadata = await getTokenMetadata(connection, mint);
        } catch (error) {
          console.warn('Metadata fetch failed for', mint);
        }
        
        return {
          mint,
          decimals,
          balance: uiAmount,
          balanceRaw: amount,
          tokenAccount: acc.pubkey.toBase58(),
          name: metadata?.name || 'Unknown',
          symbol: metadata?.symbol || 'N/A',
          uri: metadata?.uri || '',
        };
      })
    );

    // Filter out null values and failed promises
    const tokens = tokensWithMetadata
      .filter(result => result.status === 'fulfilled' && result.value !== null)
      .map(result => result.value);

    return {
      solLamports,
      sol: solLamports / 1e9,
      tokens,
    };
  } catch (error) {
    console.error('Error in getWalletOverview:', error);
    return {
      solLamports: 0,
      sol: 0,
      tokens: [],
    };
  }
}

// Discover mints whose Metaplex metadata update authority is the provided wallet.
// This allows "tokens created by this wallet" to show up even if they were not created via this app.
// Uses a memcmp filter on update authority (offset 1) per common MetadataV1 layout.
export async function discoverCreatedTokensByWallet({ connection, walletPublicKey }) {
  try {
    // Add 5 second timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Discovery timeout')), 5000)
    );

    const discoveryPromise = (async () => {
      const filters = [
        {
          memcmp: {
            offset: 1, // key (1 byte) comes first, then updateAuthority (32 bytes)
            bytes: walletPublicKey.toBase58(),
          },
        },
      ];

      const accounts = await connection.getProgramAccounts(TOKEN_METADATA_PROGRAM_ID, {
        filters,
        commitment: 'confirmed',
      });

      const out = [];
      for (const acc of accounts) {
        try {
          const [metadata] = Metadata.deserialize(acc.account.data);
          const mint = metadata?.mint?.toBase58?.() || metadata?.mint?.toString?.();
          if (!mint) continue;
          out.push({
            mint,
            name: metadata?.data?.name?.trim?.() || '',
            symbol: metadata?.data?.symbol?.trim?.() || '',
            uri: metadata?.data?.uri?.trim?.() || '',
          });
        } catch (e) {
          // Skip unrecognized/invalid metadata accounts
          continue;
        }
      }

      // de-dupe by mint
      const seen = new Set();
      return out.filter((x) => {
        if (seen.has(x.mint)) return false;
        seen.add(x.mint);
        return true;
      });
    })();

    return await Promise.race([discoveryPromise, timeoutPromise]);
  } catch (error) {
    console.warn('Token discovery failed or timed out:', error.message);
    return []; // Return empty array if discovery fails
  }
}


// Wallet-adapter compatible mint + metadata creation
export async function createToken({ connection, wallet, tokenData, network }) {
  console.log('==== createToken function called ====');
  console.log('Wallet publicKey:', wallet?.publicKey?.toBase58());
  console.log('Token data:', tokenData);
  
  try {
    requireWallet(wallet);

    const decimals = Number(tokenData.decimals ?? 9);
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
      throw new Error('Invalid decimals (0-18)');
    }

    const mintKeypair = Keypair.generate();
    const mintPubkey = mintKeypair.publicKey;

    const tx = new Transaction();
    const lamports = await connection.getMinimumBalanceForRentExemption(MINT_SIZE);

    tx.add(
      SystemProgram.createAccount({
        fromPubkey: wallet.publicKey,
        newAccountPubkey: mintPubkey,
        space: MINT_SIZE,
        lamports,
        programId: TOKEN_PROGRAM_ID,
      }),
      createInitializeMintInstruction(
        mintPubkey,
        decimals,
        wallet.publicKey,
        tokenData.freezeAuthority ? wallet.publicKey : null,
        TOKEN_PROGRAM_ID
      )
    );

    // Create ATA for wallet (so minted tokens show up immediately)
    const ata = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey, false, TOKEN_PROGRAM_ID);
    tx.add(createAssociatedTokenAccountInstruction(wallet.publicKey, ata, wallet.publicKey, mintPubkey, TOKEN_PROGRAM_ID));

    // Mint initial supply
    const supplyStr = String(tokenData.supply ?? '').trim();
    const supplyBase = supplyStr ? toBaseUnits(supplyStr, decimals) : 0n;
    if (supplyBase > 0n) {
      tx.add(createMintToInstruction(mintPubkey, ata, wallet.publicKey, supplyBase, [], TOKEN_PROGRAM_ID));
    }

    // Create on-chain token metadata (Metaplex)
    const uri = String(tokenData.metadataUri ?? '').trim();
    if (uri) {
      const metadataPda = deriveMetadataPda(mintPubkey);
      const creators = normalizeCreators(tokenData.creators, wallet.publicKey);
      const sellerFeeBasisPoints = Math.max(0, Math.min(10000, Math.round(Number(tokenData.royaltyPercentage ?? 0) * 100)));

      tx.add(
        createCreateMetadataAccountV3Instruction(
          {
            metadata: metadataPda,
            mint: mintPubkey,
            mintAuthority: wallet.publicKey,
            payer: wallet.publicKey,
            updateAuthority: wallet.publicKey,
            systemProgram: SystemProgram.programId,
            rent: SYSVAR_RENT_PUBKEY,
          },
          {
            createMetadataAccountArgsV3: {
              data: {
                name: String(tokenData.name ?? '').slice(0, 32),
                symbol: String(tokenData.symbol ?? '').slice(0, 10),
                uri,
                sellerFeeBasisPoints,
                creators,
                collection: null,
                uses: null,
              },
              isMutable: Boolean(tokenData.updateAuthority),
              collectionDetails: null,
            },
          }
        )
      );
    }

    // Revoke authorities (optional)
    if (!tokenData.mintAuthority) {
      tx.add(createSetAuthorityInstruction(mintPubkey, wallet.publicKey, AuthorityType.MintTokens, null, [], TOKEN_PROGRAM_ID));
    }
    if (!tokenData.freezeAuthority) {
      tx.add(createSetAuthorityInstruction(mintPubkey, wallet.publicKey, AuthorityType.FreezeAccount, null, [], TOKEN_PROGRAM_ID));
    }

    await sendTx(connection, wallet, tx, [mintKeypair]);

    // Save token info to backend
    await axios.post(`${API_URL}/api/tokens`, {
      mint: mintPubkey.toBase58(),
      owner: wallet.publicKey.toBase58(),
      ...tokenData,
      network,
      decimals,
    });

    return { mint: mintPubkey.toBase58(), decimals };
  } catch (error) {
    console.error('Error creating token:', error);
    throw error;
  }
}

export async function uploadMetadata(metadata) {
  try {
    const formData = new FormData();
    // Image is optional; backend supports JSON-only metadata.
    if (metadata?.image instanceof File) {
      formData.append('image', metadata.image);
    }
    formData.append('name', metadata.name);
    formData.append('symbol', metadata.symbol);
    formData.append('description', metadata.description || '');
    formData.append('externalUrl', metadata.externalUrl || '');
    formData.append('attributes', JSON.stringify(metadata.attributes || []));

    const response = await axios.post(`${API_URL}/api/metadata/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data.uri;
  } catch (error) {
    console.error('Error uploading metadata:', error);
    throw error;
  }
}

export async function mintTokens({ connection, wallet, mint, amount, decimals }) {
  requireWallet(wallet);
  const mintPubkey = new PublicKey(mint);
  const ata = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey, false, TOKEN_PROGRAM_ID);

  const tx = new Transaction();
  const info = await connection.getAccountInfo(ata);
  if (!info) {
    tx.add(createAssociatedTokenAccountInstruction(wallet.publicKey, ata, wallet.publicKey, mintPubkey, TOKEN_PROGRAM_ID));
  }
  const base = toBaseUnits(String(amount), decimals);
  tx.add(createMintToInstruction(mintPubkey, ata, wallet.publicKey, base, [], TOKEN_PROGRAM_ID));
  await sendTx(connection, wallet, tx);
  return true;
}

export async function burnTokens({ connection, wallet, mint, amount, decimals }) {
  requireWallet(wallet);
  const mintPubkey = new PublicKey(mint);
  const ata = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey, false, TOKEN_PROGRAM_ID);
  const base = toBaseUnits(String(amount), decimals);
  const tx = new Transaction().add(createBurnInstruction(ata, mintPubkey, wallet.publicKey, base, [], TOKEN_PROGRAM_ID));
  await sendTx(connection, wallet, tx);
  return true;
}

export async function transferTokens({ connection, wallet, mint, recipient, amount, decimals }) {
  requireWallet(wallet);
  const mintPubkey = new PublicKey(mint);
  const recipientPubkey = new PublicKey(recipient);
  const fromAta = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey, false, TOKEN_PROGRAM_ID);
  const toAta = await getAssociatedTokenAddress(mintPubkey, recipientPubkey, false, TOKEN_PROGRAM_ID);

  const tx = new Transaction();
  const toInfo = await connection.getAccountInfo(toAta);
  if (!toInfo) {
    tx.add(createAssociatedTokenAccountInstruction(wallet.publicKey, toAta, recipientPubkey, mintPubkey, TOKEN_PROGRAM_ID));
  }

  const base = toBaseUnits(String(amount), decimals);
  tx.add(createTransferInstruction(fromAta, toAta, wallet.publicKey, base, [], TOKEN_PROGRAM_ID));
  await sendTx(connection, wallet, tx);
  return true;
}

export async function freezeAccount({ connection, wallet, mint, account }) {
  requireWallet(wallet);
  const mintPubkey = new PublicKey(mint);
  const accountPubkey = new PublicKey(account);
  const ata = await getAssociatedTokenAddress(mintPubkey, accountPubkey, false, TOKEN_PROGRAM_ID);
  const tx = new Transaction().add(createFreezeAccountInstruction(ata, mintPubkey, wallet.publicKey, [], TOKEN_PROGRAM_ID));
  await sendTx(connection, wallet, tx);
  return true;
}

export async function thawAccount({ connection, wallet, mint, account }) {
  requireWallet(wallet);
  const mintPubkey = new PublicKey(mint);
  const accountPubkey = new PublicKey(account);
  const ata = await getAssociatedTokenAddress(mintPubkey, accountPubkey, false, TOKEN_PROGRAM_ID);
  const tx = new Transaction().add(createThawAccountInstruction(ata, mintPubkey, wallet.publicKey, [], TOKEN_PROGRAM_ID));
  await sendTx(connection, wallet, tx);
  return true;
}

export async function revokeAuthority({ connection, wallet, mint, authorityType }) {
  requireWallet(wallet);
  const mintPubkey = new PublicKey(mint);

  const key = String(authorityType).toLowerCase();
  if (key !== 'mint' && key !== 'freeze') {
    throw new Error('Only mint or freeze authority can be revoked on-chain for SPL mints');
  }

  const splType = key === 'freeze' ? AuthorityType.FreezeAccount : AuthorityType.MintTokens;
  const tx = new Transaction().add(
    createSetAuthorityInstruction(mintPubkey, wallet.publicKey, splType, null, [], TOKEN_PROGRAM_ID)
  );
  await sendTx(connection, wallet, tx);
  return true;
}

// The following "whitelist/blacklist/distribute/collect" functions are app-specific
// and typically require a custom on-chain program. Keep API calls intact.

export async function setWhitelist({ connection, wallet, mint, addresses }) {
  requireWallet(wallet);
  const response = await axios.post(`${API_URL}/api/access/whitelist`, {
    mint,
    owner: wallet.publicKey.toBase58(),
    addresses,
  });
  return response.data;
}

export async function setBlacklist({ connection, wallet, mint, addresses }) {
  requireWallet(wallet);
  const response = await axios.post(`${API_URL}/api/access/blacklist`, {
    mint,
    owner: wallet.publicKey.toBase58(),
    addresses,
  });
  return response.data;
}

export async function distributeTokens({ connection, wallet, mint, distribution, decimals }) {
  requireWallet(wallet);
  // Each recipient still needs ATA creation, so do in a single tx (best-effort)
  const mintPubkey = new PublicKey(mint);
  const fromAta = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey, false, TOKEN_PROGRAM_ID);
  const tx = new Transaction();

  for (const item of distribution || []) {
    const recipientPubkey = new PublicKey(item.address);
    const toAta = await getAssociatedTokenAddress(mintPubkey, recipientPubkey, false, TOKEN_PROGRAM_ID);
    const toInfo = await connection.getAccountInfo(toAta);
    if (!toInfo) {
      tx.add(createAssociatedTokenAccountInstruction(wallet.publicKey, toAta, recipientPubkey, mintPubkey, TOKEN_PROGRAM_ID));
    }
    const base = toBaseUnits(String(item.amount), decimals);
    tx.add(createTransferInstruction(fromAta, toAta, wallet.publicKey, base, [], TOKEN_PROGRAM_ID));
  }

  await sendTx(connection, wallet, tx);
  return true;
}

export async function collectTokens() {
  throw new Error('Collect requires each source wallet to sign. This action cannot be performed from a single connected wallet.');
}
