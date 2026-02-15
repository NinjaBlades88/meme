import FormData from 'form-data';
import axios from 'axios';
import fs from 'fs';

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;

// Alternative: Use NFT.Storage (free, no API key needed for basic usage)
const NFT_STORAGE_API_KEY = process.env.NFT_STORAGE_API_KEY;

/**
 * Upload file to IPFS using Pinata
 */
export async function uploadToPinata(filePath, fileName) {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    throw new Error('Pinata API keys not configured. Set PINATA_API_KEY and PINATA_SECRET_KEY in .env');
  }

  const formData = new FormData();
  formData.append('file', fs.createReadStream(filePath));

  const metadata = JSON.stringify({
    name: fileName,
  });
  formData.append('pinataMetadata', metadata);

  const options = JSON.stringify({
    cidVersion: 0,
  });
  formData.append('pinataOptions', options);

  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
          'pinata_api_key': PINATA_API_KEY,
          'pinata_secret_api_key': PINATA_SECRET_KEY,
        },
      }
    );

    return {
      ipfsHash: response.data.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
    };
  } catch (error) {
    console.error('Pinata upload error:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Upload JSON metadata to IPFS
 */
export async function uploadJsonToPinata(jsonData, fileName) {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    throw new Error('Pinata API keys not configured');
  }

  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      {
        pinataContent: jsonData,
        pinataMetadata: {
          name: fileName,
        },
      },
      {
        headers: {
          'pinata_api_key': PINATA_API_KEY,
          'pinata_secret_api_key': PINATA_SECRET_KEY,
        },
      }
    );

    return {
      ipfsHash: response.data.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
    };
  } catch (error) {
    console.error('Pinata JSON upload error:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Upload to NFT.Storage (free alternative)
 */
export async function uploadToNFTStorage(filePath, fileName) {
  if (!NFT_STORAGE_API_KEY) {
    throw new Error('NFT.Storage API key not configured. Get one free at https://nft.storage');
  }

  const formData = new FormData();
  formData.append('file', fs.createReadStream(filePath));

  try {
    const response = await axios.post(
      'https://api.nft.storage/upload',
      formData,
      {
        headers: {
          'Authorization': `Bearer ${NFT_STORAGE_API_KEY}`,
          ...formData.getHeaders(),
        },
      }
    );

    return {
      ipfsHash: response.data.value.cid,
      url: `https://nftstorage.link/ipfs/${response.data.value.cid}`,
    };
  } catch (error) {
    console.error('NFT.Storage upload error:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Upload complete token metadata (image + JSON)
 */
export async function uploadTokenMetadata(imagePath, metadata, usePinata = true) {
  try {
    // Upload image first
    let imageUpload;
    if (usePinata && PINATA_API_KEY) {
      imageUpload = await uploadToPinata(imagePath, metadata.name);
    } else if (NFT_STORAGE_API_KEY) {
      imageUpload = await uploadToNFTStorage(imagePath, metadata.name);
    } else {
      throw new Error('No IPFS service configured. Set up Pinata or NFT.Storage API keys.');
    }

    // Create metadata JSON with image URL
    const metadataJson = {
      name: metadata.name,
      symbol: metadata.symbol,
      description: metadata.description || '',
      image: imageUpload.url,
      external_url: metadata.externalUrl || '',
      attributes: metadata.attributes || [],
      properties: {
        files: [
          {
            uri: imageUpload.url,
            type: 'image/png',
          },
        ],
        category: 'image',
      },
    };

    // Upload metadata JSON
    let metadataUpload;
    if (usePinata && PINATA_API_KEY) {
      metadataUpload = await uploadJsonToPinata(metadataJson, `${metadata.name}_metadata.json`);
    } else {
      // For NFT.Storage, we'd need to upload JSON separately
      // For simplicity, return the image URL for now
      return {
        imageUrl: imageUpload.url,
        metadataUri: imageUpload.url, // Simplified for NFT.Storage
      };
    }

    return {
      imageUrl: imageUpload.url,
      metadataUri: metadataUpload.url,
    };
  } catch (error) {
    console.error('Metadata upload error:', error);
    throw error;
  }
}

/**
 * Fallback: Use local storage if IPFS is not configured
 */
export function useLocalStorage(filePath, baseUrl) {
  const fileName = filePath.split('/').pop();
  return {
    imageUrl: `${baseUrl}/uploads/${fileName}`,
    metadataUri: `${baseUrl}/uploads/${fileName}`,
  };
}
