import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  Keypair,
} from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  createInitializeMintInstruction,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getAssociatedTokenAddress,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
} from '@solana/spl-token';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Create a new SPL token
 */
export async function createToken({ connection, wallet, tokenData }) {
  if (!wallet?.publicKey || !wallet?.signTransaction) {
    throw new Error('Wallet not connected');
  }

  const { name, symbol, decimals, supply } = tokenData;
  
  // Generate new keypair for the mint
  const mintKeypair = Keypair.generate();
  
  // Get rent exemption amount
  const lamports = await getMinimumBalanceForRentExemptMint(connection);
  
  // Create transaction
  const transaction = new Transaction();
  
  // Add instruction to create account
  transaction.add(
    SystemProgram.createAccount({
      fromPubkey: wallet.publicKey,
      newAccountPubkey: mintKeypair.publicKey,
      space: MINT_SIZE,
      lamports,
      programId: TOKEN_PROGRAM_ID,
    })
  );
  
  // Add instruction to initialize mint
  transaction.add(
    createInitializeMintInstruction(
      mintKeypair.publicKey,
      decimals,
      wallet.publicKey,
      wallet.publicKey,
      TOKEN_PROGRAM_ID
    )
  );
  
  // Get associated token account address
  const associatedTokenAddress = await getAssociatedTokenAddress(
    mintKeypair.publicKey,
    wallet.publicKey
  );
  
  // Add instruction to create associated token account
  transaction.add(
    createAssociatedTokenAccountInstruction(
      wallet.publicKey,
      associatedTokenAddress,
      wallet.publicKey,
      mintKeypair.publicKey
    )
  );
  
  // If supply is specified, mint tokens
  if (supply && parseFloat(supply) > 0) {
    const amount = BigInt(parseFloat(supply) * Math.pow(10, decimals));
    transaction.add(
      createMintToInstruction(
        mintKeypair.publicKey,
        associatedTokenAddress,
        wallet.publicKey,
        amount
      )
    );
  }
  
  // Get recent blockhash
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  // Partially sign with mint keypair
  transaction.partialSign(mintKeypair);
  
  // Sign with wallet
  const signed = await wallet.signTransaction(transaction);
  
  // Send transaction
  const signature = await connection.sendRawTransaction(signed.serialize());
  
  // Confirm transaction
  await connection.confirmTransaction(signature, 'confirmed');
  
  // Save to backend
  try {
    await axios.post(`${API_URL}/api/tokens`, {
      mint: mintKeypair.publicKey.toString(),
      owner: wallet.publicKey.toString(),
      name,
      symbol,
      decimals,
      supply,
    });
  } catch (error) {
    console.warn('Failed to save to backend:', error);
  }
  
  return {
    mint: mintKeypair.publicKey.toString(),
    signature,
  };
}

/**
 * Upload metadata to backend
 */
export async function uploadMetadata(metadata) {
  const formData = new FormData();
  
  if (metadata.image) {
    formData.append('image', metadata.image);
  }
  
  formData.append('name', metadata.name);
  formData.append('symbol', metadata.symbol);
  formData.append('description', metadata.description || '');
  
  const response = await axios.post(`${API_URL}/api/metadata/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data.uri;
}

/**
 * Get user's tokens
 */
export async function getUserTokens(publicKey, network) {
  try {
    const response = await axios.get(`${API_URL}/api/tokens/user/${publicKey}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching tokens:', error);
    return [];
  }
}

/**
 * Mint additional tokens
 */
export async function mintTokens({ connection, wallet, mint, amount, decimals }) {
  if (!wallet?.publicKey || !wallet?.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  const mintPubkey = new PublicKey(mint);
  const tokenAccount = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey);
  
  const mintAmount = BigInt(parseFloat(amount) * Math.pow(10, decimals));
  
  const transaction = new Transaction().add(
    createMintToInstruction(
      mintPubkey,
      tokenAccount,
      wallet.publicKey,
      mintAmount
    )
  );
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  const signed = await wallet.signTransaction(transaction);
  const signature = await connection.sendRawTransaction(signed.serialize());
  await connection.confirmTransaction(signature, 'confirmed');
  
  return signature;
}

/**
 * Burn tokens
 */
export async function burnTokens({ connection, wallet, mint, amount, decimals }) {
  if (!wallet?.publicKey || !wallet?.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  // Import burn instruction dynamically
  const { createBurnInstruction } = await import('@solana/spl-token');
  
  const mintPubkey = new PublicKey(mint);
  const tokenAccount = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey);
  
  const burnAmount = BigInt(parseFloat(amount) * Math.pow(10, decimals));
  
  const transaction = new Transaction().add(
    createBurnInstruction(
      tokenAccount,
      mintPubkey,
      wallet.publicKey,
      burnAmount
    )
  );
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  const signed = await wallet.signTransaction(transaction);
  const signature = await connection.sendRawTransaction(signed.serialize());
  await connection.confirmTransaction(signature, 'confirmed');
  
  return signature;
}

/**
 * Transfer tokens
 */
export async function transferTokens({ connection, wallet, mint, recipient, amount, decimals }) {
  if (!wallet?.publicKey || !wallet?.signTransaction) {
    throw new Error('Wallet not connected');
  }
  
  const { createTransferInstruction } = await import('@solana/spl-token');
  
  const mintPubkey = new PublicKey(mint);
  const recipientPubkey = new PublicKey(recipient);
  
  const sourceAccount = await getAssociatedTokenAddress(mintPubkey, wallet.publicKey);
  const destinationAccount = await getAssociatedTokenAddress(mintPubkey, recipientPubkey);
  
  const transferAmount = BigInt(parseFloat(amount) * Math.pow(10, decimals));
  
  const transaction = new Transaction();
  
  // Check if destination account exists, if not create it
  const accountInfo = await connection.getAccountInfo(destinationAccount);
  if (!accountInfo) {
    transaction.add(
      createAssociatedTokenAccountInstruction(
        wallet.publicKey,
        destinationAccount,
        recipientPubkey,
        mintPubkey
      )
    );
  }
  
  transaction.add(
    createTransferInstruction(
      sourceAccount,
      destinationAccount,
      wallet.publicKey,
      transferAmount
    )
  );
  
  const { blockhash } = await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;
  
  const signed = await wallet.signTransaction(transaction);
  const signature = await connection.sendRawTransaction(signed.serialize());
  await connection.confirmTransaction(signature, 'confirmed');
  
  return signature;
}

export default {
  createToken,
  uploadMetadata,
  getUserTokens,
  mintTokens,
  burnTokens,
  transferTokens,
};
