import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db;

export async function initDatabase() {
  db = await open({
    filename: path.join(__dirname, '../../data/tokens.db'),
    driver: sqlite3.Database
  });

  // Create tokens table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mint TEXT UNIQUE NOT NULL,
      owner TEXT NOT NULL,
      name TEXT NOT NULL,
      symbol TEXT NOT NULL,
      decimals INTEGER NOT NULL,
      supply TEXT,
      description TEXT,
      image_url TEXT,
      metadata_uri TEXT,
      network TEXT NOT NULL,
      has_mint_authority BOOLEAN DEFAULT 1,
      has_freeze_authority BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create whitelist table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS whitelists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mint TEXT NOT NULL,
      address TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(mint, address)
    )
  `);

  // Create blacklist table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS blacklists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mint TEXT NOT NULL,
      address TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(mint, address)
    )
  `);

  // Create transactions table for history
  await db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mint TEXT NOT NULL,
      type TEXT NOT NULL,
      from_address TEXT,
      to_address TEXT,
      amount TEXT,
      signature TEXT,
      network TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Database initialized');
  return db;
}

export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// Token operations
export async function saveToken(tokenData) {
  const database = getDatabase();
  const result = await database.run(
    `INSERT OR REPLACE INTO tokens 
    (mint, owner, name, symbol, decimals, supply, description, image_url, metadata_uri, network, has_mint_authority, has_freeze_authority)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tokenData.mint,
      tokenData.owner,
      tokenData.name,
      tokenData.symbol,
      tokenData.decimals,
      tokenData.supply || '0',
      tokenData.description || '',
      tokenData.imageUrl || '',
      tokenData.metadataUri || '',
      tokenData.network,
      tokenData.hasMintAuthority ? 1 : 0,
      tokenData.hasFreezeAuthority ? 1 : 0
    ]
  );
  return result;
}

export async function getTokensByOwner(owner, network) {
  const database = getDatabase();
  return await database.all(
    'SELECT * FROM tokens WHERE owner = ? AND network = ? ORDER BY created_at DESC',
    [owner, network]
  );
}

export async function getTokenByMint(mint, network) {
  const database = getDatabase();
  return await database.get(
    'SELECT * FROM tokens WHERE mint = ? AND network = ?',
    [mint, network]
  );
}

export async function updateTokenSupply(mint, network, newSupply) {
  const database = getDatabase();
  return await database.run(
    'UPDATE tokens SET supply = ?, updated_at = CURRENT_TIMESTAMP WHERE mint = ? AND network = ?',
    [newSupply, mint, network]
  );
}

export async function saveTransaction(txData) {
  const database = getDatabase();
  return await database.run(
    `INSERT INTO transactions (mint, type, from_address, to_address, amount, signature, network)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      txData.mint,
      txData.type,
      txData.fromAddress || null,
      txData.toAddress || null,
      txData.amount || null,
      txData.signature,
      txData.network
    ]
  );
}

export async function getTransactionHistory(mint, network) {
  const database = getDatabase();
  return await database.all(
    'SELECT * FROM transactions WHERE mint = ? AND network = ? ORDER BY created_at DESC LIMIT 100',
    [mint, network]
  );
}

// Whitelist/Blacklist operations
export async function addToWhitelist(mint, addresses) {
  const database = getDatabase();
  const stmt = await database.prepare(
    'INSERT OR IGNORE INTO whitelists (mint, address) VALUES (?, ?)'
  );
  
  for (const address of addresses) {
    await stmt.run(mint, address);
  }
  
  await stmt.finalize();
}

export async function addToBlacklist(mint, addresses) {
  const database = getDatabase();
  const stmt = await database.prepare(
    'INSERT OR IGNORE INTO blacklists (mint, address) VALUES (?, ?)'
  );
  
  for (const address of addresses) {
    await stmt.run(mint, address);
  }
  
  await stmt.finalize();
}

export async function getWhitelist(mint) {
  const database = getDatabase();
  return await database.all('SELECT address FROM whitelists WHERE mint = ?', [mint]);
}

export async function getBlacklist(mint) {
  const database = getDatabase();
  return await database.all('SELECT address FROM blacklists WHERE mint = ?', [mint]);
}
