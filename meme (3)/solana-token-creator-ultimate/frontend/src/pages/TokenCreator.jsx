import React, { useState, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { createToken, uploadMetadata } from '../utils/solana';
import { useNetwork } from '../contexts/NetworkContext';
import '../styles/TokenCreator.css';

const TokenCreator = () => {
  console.log('🔵 TokenCreator component mounted/rendered');
  
  const wallet = useWallet();
  const { publicKey } = wallet;
  const { connection } = useConnection();
  const { network } = useNetwork();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    decimals: 9,
    supply: '',
    description: '',
    image: null,
    imagePreview: null,
    // Extended metadata
    externalUrl: '',
    attributes: [],
    // Token settings
    freezeAuthority: true,
    mintAuthority: true,
    updateAuthority: true,
    // Advanced options
    collection: '',
    creators: [{ address: '', share: 100 }],
    royaltyPercentage: 0,
    category: 'token',
  });

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formEnabled, setFormEnabled] = useState(false); // NEW: Form disabled by default

  // Force reset state on mount to prevent any cached/persisted state issues
  React.useEffect(() => {
    console.log('🔵 useEffect: Forcing initial state reset');
    setStep(1);
    setLoading(false);
    setFormEnabled(false);
    setFormData({
      name: '',
      symbol: '',
      decimals: 9,
      supply: '',
      description: '',
      image: null,
      imagePreview: null,
      externalUrl: '',
      attributes: [],
      freezeAuthority: true,
      mintAuthority: true,
      updateAuthority: true,
      collection: '',
      creators: [{ address: '', share: 100 }],
      royaltyPercentage: 0,
      category: 'token',
    });
  }, []); // Empty dependency array = only run once on mount

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file)
      }));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg']
    },
    maxFiles: 1
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleInputChange = (field, value) => {
    // Enable form as soon as user starts interacting
    if (!formEnabled) {
      console.log('✅ Form enabled - user started interacting');
      setFormEnabled(true);
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addAttribute = () => {
    setFormData(prev => ({
      ...prev,
      attributes: [...prev.attributes, { trait_type: '', value: '' }]
    }));
  };

  const removeAttribute = (index) => {
    setFormData(prev => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index)
    }));
  };

  const updateAttribute = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      attributes: prev.attributes.map((attr, i) => 
        i === index ? { ...attr, [field]: value } : attr
      )
    }));
  };

  const addCreator = () => {
    const currentTotal = formData.creators.reduce((sum, c) => sum + parseFloat(c.share || 0), 0);
    if (currentTotal < 100) {
      setFormData(prev => ({
        ...prev,
        creators: [...prev.creators, { address: '', share: 100 - currentTotal }]
      }));
    }
  };

  const removeCreator = (index) => {
    setFormData(prev => ({
      ...prev,
      creators: prev.creators.filter((_, i) => i !== index)
    }));
  };

  const updateCreator = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      creators: prev.creators.map((creator, i) => 
        i === index ? { ...creator, [field]: value } : creator
      )
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('=== handleSubmit called ===');
    console.log('Step:', step);
    console.log('Loading:', loading);
    console.log('Form Enabled:', formEnabled);
    console.log('Form data:', formData);
    
    // CRITICAL: Form must be explicitly enabled
    if (!formEnabled) {
      console.error('🚫 BLOCKED: Form not enabled!');
      toast.error('Please start by filling out the form');
      return;
    }
    
    // CRITICAL: Only allow submission on step 3
    if (step !== 3) {
      console.warn('⚠️ Form submitted but not on step 3! Blocking.');
      return;
    }
    
    // CRITICAL: Only allow if not already loading
    if (loading) {
      console.warn('⚠️ Form submitted but already loading! Blocking.');
      return;
    }
    
    if (!publicKey) {
      toast.error('Please connect your wallet');
      return;
    }

    // Validation
    if (!formData.name || !formData.symbol) {
      toast.error('Name and symbol are required');
      return;
    }

    if (formData.decimals < 0 || formData.decimals > 9) {
      toast.error('Decimals must be between 0 and 9');
      return;
    }

    const totalCreatorShare = formData.creators.reduce((sum, c) => sum + parseFloat(c.share || 0), 0);
    if (totalCreatorShare !== 100) {
      toast.error('Creator shares must total 100%');
      return;
    }

    console.log('✅ All validations passed, proceeding with token creation');
    setLoading(true);
    const loadingToast = toast.loading('Creating your token...');

    try {
      // Always upload token metadata (JSON to IPFS). If an image is provided, it is included.
      // This ensures wallets can resolve name/symbol via on-chain Metaplex metadata.
      let metadataUri = '';
      console.log('=== Uploading metadata ===');
      toast.loading('Uploading metadata...', { id: loadingToast });
      metadataUri = await uploadMetadata({
        name: formData.name,
        symbol: formData.symbol,
        description: formData.description,
        image: formData.image,
        externalUrl: formData.externalUrl,
        attributes: formData.attributes.filter(a => a.trait_type && a.value),
      });

      // Create token
      console.log('=== Creating token on Solana ===');
      toast.loading('Creating token on Solana...', { id: loadingToast });
      const result = await createToken({
        connection,
        wallet,
        tokenData: {
          ...formData,
          metadataUri,
        },
        network,
      });

      toast.success(`Token created successfully! Mint: ${result.mint}`, { id: loadingToast });
      
      setTimeout(() => {
        navigate('/manage');
      }, 2000);
    } catch (error) {
      console.error('Error creating token:', error);
      toast.error(`Failed to create token: ${error.message}`, { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <motion.div 
      className="form-step"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <h2 className="step-title">Basic Information</h2>
      
      <div className="form-group">
        <label htmlFor="name">Token Name *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="My Awesome Token"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="symbol">Symbol *</label>
          <input
            type="text"
            id="symbol"
            name="symbol"
            value={formData.symbol}
            onChange={handleChange}
            placeholder="MAT"
            maxLength={10}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="decimals">Decimals</label>
          <input
            type="number"
            id="decimals"
            name="decimals"
            value={formData.decimals}
            onChange={handleChange}
            min="0"
            max="9"
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="supply">Initial Supply</label>
        <input
          type="number"
          id="supply"
          name="supply"
          value={formData.supply}
          onChange={handleChange}
          placeholder="1000000"
          min="0"
        />
        <span className="form-hint">Leave empty to mint later</span>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe your token..."
          rows="4"
        />
      </div>

      <div className="form-group">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          <option value="token">Token</option>
          <option value="nft">NFT</option>
          <option value="governance">Governance</option>
          <option value="utility">Utility</option>
          <option value="security">Security</option>
        </select>
      </div>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div 
      className="form-step"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <h2 className="step-title">Media & Metadata</h2>
      
      <div className="form-group">
        <label>Token Image</label>
        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
          <input {...getInputProps()} />
          {formData.imagePreview ? (
            <div className="image-preview">
              <img src={formData.imagePreview} alt="Preview" />
              <button 
                type="button" 
                className="remove-image"
                onClick={(e) => {
                  e.stopPropagation();
                  setFormData(prev => ({ ...prev, image: null, imagePreview: null }));
                }}
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="dropzone-content">
              <div className="dropzone-icon">📁</div>
              <p>Drag & drop your token image here</p>
              <span className="dropzone-hint">or click to browse</span>
            </div>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="externalUrl">External URL</label>
        <input
          type="url"
          id="externalUrl"
          name="externalUrl"
          value={formData.externalUrl}
          onChange={handleChange}
          placeholder="https://yourproject.com"
        />
      </div>

      <div className="form-group">
        <label>Attributes</label>
        {formData.attributes.map((attr, index) => (
          <div key={index} className="attribute-row">
            <input
              type="text"
              placeholder="Trait type"
              value={attr.trait_type}
              onChange={(e) => updateAttribute(index, 'trait_type', e.target.value)}
            />
            <input
              type="text"
              placeholder="Value"
              value={attr.value}
              onChange={(e) => updateAttribute(index, 'value', e.target.value)}
            />
            <button 
              type="button" 
              className="btn-remove"
              onClick={() => removeAttribute(index)}
            >
              ✕
            </button>
          </div>
        ))}
        <button type="button" className="btn-secondary" onClick={addAttribute}>
          + Add Attribute
        </button>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div 
      className="form-step"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <h2 className="step-title">Token Authorities</h2>
      
      <div className="authorities-section">
        <div className="authority-card">
          <div className="authority-header">
            <input
              type="checkbox"
              id="mintAuthority"
              name="mintAuthority"
              checked={formData.mintAuthority}
              onChange={handleChange}
            />
            <label htmlFor="mintAuthority">
              <span className="authority-title">Mint Authority</span>
              <span className="authority-desc">Ability to mint new tokens</span>
            </label>
          </div>
        </div>

        <div className="authority-card">
          <div className="authority-header">
            <input
              type="checkbox"
              id="freezeAuthority"
              name="freezeAuthority"
              checked={formData.freezeAuthority}
              onChange={handleChange}
            />
            <label htmlFor="freezeAuthority">
              <span className="authority-title">Freeze Authority</span>
              <span className="authority-desc">Ability to freeze token accounts</span>
            </label>
          </div>
        </div>

        <div className="authority-card">
          <div className="authority-header">
            <input
              type="checkbox"
              id="updateAuthority"
              name="updateAuthority"
              checked={formData.updateAuthority}
              onChange={handleChange}
            />
            <label htmlFor="updateAuthority">
              <span className="authority-title">Update Authority</span>
              <span className="authority-desc">Ability to update metadata</span>
            </label>
          </div>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="royaltyPercentage">Royalty Percentage</label>
        <input
          type="number"
          id="royaltyPercentage"
          name="royaltyPercentage"
          value={formData.royaltyPercentage}
          onChange={handleChange}
          min="0"
          max="100"
          step="0.1"
        />
        <span className="form-hint">For NFTs and secondary sales</span>
      </div>

      <div className="form-group">
        <label>Creators</label>
        {formData.creators.map((creator, index) => (
          <div key={index} className="creator-row">
            <input
              type="text"
              placeholder="Creator address"
              value={creator.address}
              onChange={(e) => updateCreator(index, 'address', e.target.value)}
            />
            <input
              type="number"
              placeholder="Share %"
              value={creator.share}
              onChange={(e) => updateCreator(index, 'share', e.target.value)}
              min="0"
              max="100"
            />
            {formData.creators.length > 1 && (
              <button 
                type="button" 
                className="btn-remove"
                onClick={() => removeCreator(index)}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn-secondary" onClick={addCreator}>
          + Add Creator
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="token-creator">
      <nav className="page-nav">
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Dashboard
        </button>
      </nav>

      <div className="creator-container">
        <motion.div 
          className="creator-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1>Create New Token</h1>
          <div className="step-indicator">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>1</div>
            <div className={`step-line ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>2</div>
            <div className={`step-line ${step >= 3 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>3</div>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="creator-form">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          <div className="form-actions">
            {step > 1 && (
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => setStep(step - 1)}
                disabled={loading}
              >
                Previous
              </button>
            )}
            {step < 3 ? (
              <button 
                type="button" 
                className="btn-primary"
                onClick={() => setStep(step + 1)}
              >
                Next
              </button>
            ) : (
              <button 
                type="submit" 
                className="btn-primary"
                disabled={loading || !publicKey || step !== 3}
                onClick={(e) => {
                  console.log('🔴 Create Token button clicked');
                  console.log('Current step:', step);
                  if (step !== 3) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.error('🚫 BLOCKED: Not on step 3');
                    return false;
                  }
                  setFormEnabled(true);
                }}
              >
                {loading ? 'Creating...' : 'Create Token'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default TokenCreator;
