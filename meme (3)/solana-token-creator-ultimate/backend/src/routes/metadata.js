import express from 'express';
import multer from 'multer';
import path from 'path';
import sharp from 'sharp';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { uploadTokenMetadata, uploadJsonToPinata, useLocalStorage } from '../services/ipfs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|svg|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    const metadata = {
      name: req.body.name,
      symbol: req.body.symbol,
      description: req.body.description || '',
      externalUrl: req.body.externalUrl || '',
      attributes: JSON.parse(req.body.attributes || '[]'),
    };

    let result;
    
    // Try to upload to IPFS (Pinata or NFT.Storage)
    const useIpfs = req.body.useIpfs !== 'false'; // Default to true
    
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // If an image was provided, upload full (image + JSON). Otherwise, upload JSON only.
    if (useIpfs) {
      try {
        if (req.file) {
          result = await uploadTokenMetadata(req.file.path, metadata, true);
          console.log('✅ Uploaded image + metadata to IPFS:', result);
        } else {
          const metadataJson = {
            name: metadata.name,
            symbol: metadata.symbol,
            description: metadata.description || '',
            image: '',
            external_url: metadata.externalUrl || '',
            attributes: metadata.attributes || [],
            properties: {
              files: [],
              category: 'token',
            },
          };

          const uploaded = await uploadJsonToPinata(metadataJson, `${metadata.name || 'token'}_metadata.json`);
          result = { imageUrl: '', metadataUri: uploaded.url };
          console.log('✅ Uploaded metadata JSON to IPFS:', result);
        }
      } catch (ipfsError) {
        console.warn('⚠️  IPFS upload failed, using local storage:', ipfsError.message);
        // Fallback to local storage (save JSON locally)
        const metadataFilename = `metadata-${Date.now()}.json`;
        const metadataPath = path.join(__dirname, '../../uploads', metadataFilename);
        await fs.promises.writeFile(metadataPath, JSON.stringify({ ...metadata, image: '' }, null, 2));
        result = {
          imageUrl: '',
          metadataUri: `${baseUrl}/uploads/${metadataFilename}`,
        };
      }
    } else {
      // Use local storage
      if (req.file) {
        result = useLocalStorage(req.file.path, baseUrl);
      } else {
        const metadataFilename = `metadata-${Date.now()}.json`;
        const metadataPath = path.join(__dirname, '../../uploads', metadataFilename);
        await fs.promises.writeFile(metadataPath, JSON.stringify({ ...metadata, image: '' }, null, 2));
        result = { imageUrl: '', metadataUri: `${baseUrl}/uploads/${metadataFilename}` };
      }
    }

    // Also save metadata JSON locally as backup
    const metadataWithImage = { ...metadata, image: result.imageUrl };
    
    const metadataFilename = `metadata-${Date.now()}.json`;
    const metadataPath = path.join(__dirname, '../../uploads', metadataFilename);
    await fs.promises.writeFile(metadataPath, JSON.stringify(metadataWithImage, null, 2));
    
    res.json({ 
      uri: result.metadataUri,
      imageUrl: result.imageUrl,
      metadata: metadataWithImage,
      storage: useIpfs ? 'ipfs' : 'local'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
