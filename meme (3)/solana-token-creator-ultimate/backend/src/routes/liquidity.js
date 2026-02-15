import express from 'express';
const router = express.Router();

const pools = new Map();
const locks = new Map();

router.get('/pools/:address', (req, res) => {
  const { address } = req.params;
  const { network } = req.query;
  
  const userPools = Array.from(pools.values()).filter(
    pool => (pool.creator === address || pool.participants?.includes(address)) && pool.network === network
  );
  
  res.json(userPools);
});

router.post('/create', (req, res) => {
  const { tokenA, tokenB, creator, network } = req.body;
  const poolAddress = `pool-${Date.now()}`;
  
  const pool = {
    address: poolAddress,
    tokenA: { address: tokenA, symbol: 'TKNA' },
    tokenB: { address: tokenB, symbol: 'TKNB' },
    creator,
    network,
    tvl: 0,
    createdAt: new Date().toISOString(),
  };
  
  pools.set(poolAddress, pool);
  res.json(pool);
});

router.post('/add', (req, res) => {
  const { poolAddress, amountA, amountB, user } = req.body;
  const pool = pools.get(poolAddress);
  
  if (!pool) {
    return res.status(404).json({ error: 'Pool not found' });
  }
  
  pool.tvl = (pool.tvl || 0) + parseFloat(amountA) + parseFloat(amountB);
  if (!pool.participants) pool.participants = [];
  if (!pool.participants.includes(user)) pool.participants.push(user);
  
  pools.set(poolAddress, pool);
  res.json({ success: true, pool });
});

router.post('/remove', (req, res) => {
  const { poolAddress, percentage, user } = req.body;
  const pool = pools.get(poolAddress);
  
  if (!pool) {
    return res.status(404).json({ error: 'Pool not found' });
  }
  
  const lock = locks.get(`${poolAddress}-${user}`);
  if (lock && new Date(lock.unlockDate) > new Date()) {
    return res.status(403).json({ error: 'Liquidity is locked' });
  }
  
  res.json({ success: true });
});

router.post('/lock', (req, res) => {
  const { poolAddress, user, unlockDate, durationDays } = req.body;
  
  locks.set(`${poolAddress}-${user}`, {
    unlockDate,
    durationDays,
    lockedAt: new Date().toISOString(),
  });
  
  const pool = pools.get(poolAddress);
  if (pool) {
    pool.locked = true;
    pool.unlockDate = unlockDate;
    pools.set(poolAddress, pool);
  }
  
  res.json({ success: true, unlockDate });
});

router.post('/unlock', (req, res) => {
  const { poolAddress, user } = req.body;
  
  locks.delete(`${poolAddress}-${user}`);
  
  const pool = pools.get(poolAddress);
  if (pool) {
    pool.locked = false;
    delete pool.unlockDate;
    pools.set(poolAddress, pool);
  }
  
  res.json({ success: true });
});

export default router;
