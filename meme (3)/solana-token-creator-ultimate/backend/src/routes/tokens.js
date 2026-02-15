import express from 'express';
import {
  saveToken,
  getTokensByOwner,
  getTokenByMint,
  updateTokenSupply,
  saveTransaction,
  getTransactionHistory,
  addToWhitelist,
  addToBlacklist,
  getWhitelist,
  getBlacklist
} from '../database/db.js';

const router = express.Router();

// Get tokens by user address
router.get('/user/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { network } = req.query;
    
    const userTokens = await getTokensByOwner(address, network || 'devnet');
    res.json(userTokens);
  } catch (error) {
    console.error('Error fetching user tokens:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get specific token
router.get('/:mint', async (req, res) => {
  try {
    const { mint } = req.params;
    const { network } = req.query;
    
    const token = await getTokenByMint(mint, network || 'devnet');
    if (!token) {
      return res.status(404).json({ error: 'Token not found' });
    }
    
    res.json(token);
  } catch (error) {
    console.error('Error fetching token:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save token
router.post('/', async (req, res) => {
  try {
    const tokenData = req.body;
    await saveToken(tokenData);
    res.json({ success: true, token: tokenData });
  } catch (error) {
    console.error('Error saving token:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update token supply
router.put('/:mint/supply', async (req, res) => {
  try {
    const { mint } = req.params;
    const { supply, network } = req.body;
    
    await updateTokenSupply(mint, network || 'devnet', supply);
    res.json({ success: true, mint, supply });
  } catch (error) {
    console.error('Error updating supply:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add addresses to whitelist
router.post('/:mint/whitelist', async (req, res) => {
  try {
    const { mint } = req.params;
    const { addresses, owner, network } = req.body;
    
    // Verify ownership
    const token = await getTokenByMint(mint, network || 'devnet');
    if (!token || token.owner !== owner) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    await addToWhitelist(mint, addresses);
    res.json({ success: true, addresses });
  } catch (error) {
    console.error('Error adding to whitelist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add addresses to blacklist
router.post('/:mint/blacklist', async (req, res) => {
  try {
    const { mint } = req.params;
    const { addresses, owner, network } = req.body;
    
    // Verify ownership
    const token = await getTokenByMint(mint, network || 'devnet');
    if (!token || token.owner !== owner) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    await addToBlacklist(mint, addresses);
    res.json({ success: true, addresses });
  } catch (error) {
    console.error('Error adding to blacklist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get whitelist
router.get('/:mint/whitelist', async (req, res) => {
  try {
    const { mint } = req.params;
    const addresses = await getWhitelist(mint);
    res.json(addresses.map(row => row.address));
  } catch (error) {
    console.error('Error fetching whitelist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get blacklist
router.get('/:mint/blacklist', async (req, res) => {
  try {
    const { mint } = req.params;
    const addresses = await getBlacklist(mint);
    res.json(addresses.map(row => row.address));
  } catch (error) {
    console.error('Error fetching blacklist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save transaction
router.post('/:mint/transactions', async (req, res) => {
  try {
    const { mint } = req.params;
    const txData = { mint, ...req.body };
    
    await saveTransaction(txData);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving transaction:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get transaction history
router.get('/:mint/transactions', async (req, res) => {
  try {
    const { mint } = req.params;
    const { network } = req.query;
    
    const transactions = await getTransactionHistory(mint, network || 'devnet');
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
