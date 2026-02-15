import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { initDatabase } from './database/db.js';
import tokenRoutes from './routes/tokens.js';
import liquidityRoutes from './routes/liquidity.js';
import metadataRoutes from './routes/metadata.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Ensure required directories exist
const uploadsDir = path.join(__dirname, '../uploads');
const dataDir = path.join(__dirname, '../data');

[uploadsDir, dataDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Initialize database
await initDatabase();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Routes
app.use('/api/tokens', tokenRoutes);
app.use('/api/liquidity', liquidityRoutes);
app.use('/api/metadata', metadataRoutes);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    database: 'connected',
    ipfs: process.env.PINATA_API_KEY ? 'pinata' : (process.env.NFT_STORAGE_API_KEY ? 'nft.storage' : 'local'),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Uploads directory: ${uploadsDir}`);
  console.log(`💾 Database directory: ${dataDir}`);
  console.log(`🌐 IPFS: ${process.env.PINATA_API_KEY ? 'Pinata' : (process.env.NFT_STORAGE_API_KEY ? 'NFT.Storage' : 'Local storage')}`);
});
