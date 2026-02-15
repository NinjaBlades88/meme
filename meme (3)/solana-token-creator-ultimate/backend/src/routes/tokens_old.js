import express from 'express';
const router = express.Router();

// In-memory storage (replace with database in production)
const tokens = new Map();
const whitelists = new Map();
const blacklists = new Map();

router.get('/user/:address', (req, res) => {
  const { address } = req.params;
  const { network } = req.query;
  
  const userTokens = Array.from(tokens.values()).filter(
    token => token.owner === address && token.network === network
  );
  
  res.json(userTokens);
});

router.post('/', (req, res) => {
  const tokenData = req.body;
  tokens.set(tokenData.mint, tokenData);
  res.json({ success: true, token: tokenData });
});

router.post('/:mint/whitelist', (req, res) => {
  const { mint } = req.params;
  const { addresses, owner } = req.body;
  
  const token = tokens.get(mint);
  if (!token || token.owner !== owner) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  whitelists.set(mint, addresses);
  res.json({ success: true, addresses });
});

router.post('/:mint/blacklist', (req, res) => {
  const { mint } = req.params;
  const { addresses, owner } = req.body;
  
  const token = tokens.get(mint);
  if (!token || token.owner !== owner) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  blacklists.set(mint, addresses);
  res.json({ success: true, addresses });
});

router.get('/:mint/whitelist', (req, res) => {
  const { mint } = req.params;
  res.json(whitelists.get(mint) || []);
});

router.get('/:mint/blacklist', (req, res) => {
  const { mint } = req.params;
  res.json(blacklists.get(mint) || []);
});

export default router;
