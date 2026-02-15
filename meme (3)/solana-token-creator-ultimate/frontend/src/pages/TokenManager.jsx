import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  getUserTokens, 
  getWalletOverview,
  discoverCreatedTokensByWallet,
  mintTokens, 
  burnTokens,
  freezeAccount,
  thawAccount,
  revokeAuthority,
  transferTokens,
  setWhitelist,
  setBlacklist,
  distributeTokens,
  collectTokens
} from '../utils/solana';
import { useNetwork } from '../contexts/NetworkContext';
import '../styles/TokenManager.css';

const TokenManager = () => {
  const wallet = useWallet();
  const { publicKey } = wallet;
  const { connection } = useConnection();
  const { network } = useNetwork();
  const navigate = useNavigate();

  const [tokens, setTokens] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('mint');
  
  // Form states
  const [mintAmount, setMintAmount] = useState('');
  const [burnAmount, setBurnAmount] = useState('');
  const [transferRecipient, setTransferRecipient] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [freezeAddress, setFreezeAddress] = useState('');
  const [whitelistAddresses, setWhitelistAddresses] = useState('');
  const [blacklistAddresses, setBlacklistAddresses] = useState('');
  const [distributionList, setDistributionList] = useState([{ address: '', amount: '' }]);

  useEffect(() => {
    if (publicKey) {
      loadTokens();
    }
  }, [publicKey, network]);

  const loadTokens = async () => {
    setLoading(true);
    try {
      // Run fast calls in parallel, skip slow discovery on devnet
      const [userTokens, walletOverview] = await Promise.all([
        getUserTokens(publicKey, network),
        getWalletOverview({ connection, walletPublicKey: publicKey }),
      ]);

      // Skip slow on-chain discovery for now (causes hanging)
      // You can enable it later if needed, but it's slow on public RPCs
      const createdByWallet = [];

      // Merge: prefer backend metadata (has decimals, uri, etc), otherwise use wallet balances/discovery.
      const byMint = new Map();
      for (const t of walletOverview.tokens) {
        byMint.set(t.mint, { ...t });
      }
      for (const t of createdByWallet) {
        const existing = byMint.get(t.mint) || { mint: t.mint };
        byMint.set(t.mint, { ...existing, ...t });
      }
      for (const t of userTokens) {
        const existing = byMint.get(t.mint) || { mint: t.mint };
        byMint.set(t.mint, { ...existing, ...t });
      }

      const merged = Array.from(byMint.values());
      setTokens(merged);
      if (merged.length > 0 && !selectedToken) {
        setSelectedToken(merged[0]);
      }
    } catch (error) {
      console.error('Error loading tokens:', error);
      toast.error('Failed to load tokens');
    }
    setLoading(false);
  };

  const handleMint = async () => {
    if (!selectedToken || !mintAmount) {
      toast.error('Please enter an amount to mint');
      return;
    }
    if (selectedToken.decimals === undefined || selectedToken.decimals === null) {
      toast.error('Decimals unknown for this token. Hold the token in your wallet or add it via the app so decimals can be detected.');
      return;
    }

    const loadingToast = toast.loading('Minting tokens...');
    try {
      await mintTokens({
        connection,
        wallet,
        mint: selectedToken.mint,
        amount: parseFloat(mintAmount),
        decimals: selectedToken.decimals,
      });
      toast.success('Tokens minted successfully!', { id: loadingToast });
      setMintAmount('');
      loadTokens();
    } catch (error) {
      toast.error(`Minting failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleBurn = async () => {
    if (!selectedToken || !burnAmount) {
      toast.error('Please enter an amount to burn');
      return;
    }
    if (selectedToken.decimals === undefined || selectedToken.decimals === null) {
      toast.error('Decimals unknown for this token. Hold the token in your wallet or add it via the app so decimals can be detected.');
      return;
    }

    const loadingToast = toast.loading('Burning tokens...');
    try {
      await burnTokens({
        connection,
        wallet,
        mint: selectedToken.mint,
        amount: parseFloat(burnAmount),
        decimals: selectedToken.decimals,
      });
      toast.success('Tokens burned successfully!', { id: loadingToast });
      setBurnAmount('');
      loadTokens();
    } catch (error) {
      toast.error(`Burning failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleTransfer = async () => {
    if (!selectedToken || !transferRecipient || !transferAmount) {
      toast.error('Please fill all transfer fields');
      return;
    }
    if (selectedToken.decimals === undefined || selectedToken.decimals === null) {
      toast.error('Decimals unknown for this token. Hold the token in your wallet or add it via the app so decimals can be detected.');
      return;
    }

    const loadingToast = toast.loading('Transferring tokens...');
    try {
      await transferTokens({
        connection,
        wallet,
        mint: selectedToken.mint,
        recipient: transferRecipient,
        amount: parseFloat(transferAmount),
        decimals: selectedToken.decimals,
      });
      toast.success('Tokens transferred successfully!', { id: loadingToast });
      setTransferRecipient('');
      setTransferAmount('');
      loadTokens();
    } catch (error) {
      toast.error(`Transfer failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleFreeze = async () => {
    if (!selectedToken || !freezeAddress) {
      toast.error('Please enter an address to freeze');
      return;
    }

    const loadingToast = toast.loading('Freezing account...');
    try {
      await freezeAccount({
        connection,
        wallet,
        mint: selectedToken.mint,
        account: freezeAddress,
      });
      toast.success('Account frozen successfully!', { id: loadingToast });
      setFreezeAddress('');
    } catch (error) {
      toast.error(`Freeze failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleThaw = async () => {
    if (!selectedToken || !freezeAddress) {
      toast.error('Please enter an address to thaw');
      return;
    }

    const loadingToast = toast.loading('Thawing account...');
    try {
      await thawAccount({
        connection,
        wallet,
        mint: selectedToken.mint,
        account: freezeAddress,
      });
      toast.success('Account thawed successfully!', { id: loadingToast });
      setFreezeAddress('');
    } catch (error) {
      toast.error(`Thaw failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleRevokeAuthority = async (authorityType) => {
    if (!selectedToken) return;

    const loadingToast = toast.loading(`Revoking ${authorityType} authority...`);
    try {
      await revokeAuthority({
        connection,
        wallet,
        mint: selectedToken.mint,
        authorityType,
      });
      toast.success(`${authorityType} authority revoked!`, { id: loadingToast });
      loadTokens();
    } catch (error) {
      toast.error(`Revoke failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleWhitelist = async () => {
    if (!selectedToken || !whitelistAddresses) {
      toast.error('Please enter addresses to whitelist');
      return;
    }

    const addresses = whitelistAddresses.split('\n').filter(a => a.trim());
    const loadingToast = toast.loading('Adding to whitelist...');
    try {
      await setWhitelist({
        connection,
        wallet,
        mint: selectedToken.mint,
        addresses,
      });
      toast.success('Whitelist updated!', { id: loadingToast });
      setWhitelistAddresses('');
    } catch (error) {
      toast.error(`Whitelist failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleBlacklist = async () => {
    if (!selectedToken || !blacklistAddresses) {
      toast.error('Please enter addresses to blacklist');
      return;
    }

    const addresses = blacklistAddresses.split('\n').filter(a => a.trim());
    const loadingToast = toast.loading('Adding to blacklist...');
    try {
      await setBlacklist({
        connection,
        wallet,
        mint: selectedToken.mint,
        addresses,
      });
      toast.success('Blacklist updated!', { id: loadingToast });
      setBlacklistAddresses('');
    } catch (error) {
      toast.error(`Blacklist failed: ${error.message}`, { id: loadingToast });
    }
  };

  const handleDistribute = async () => {
    const validEntries = distributionList.filter(d => d.address && d.amount);
    if (!selectedToken || validEntries.length === 0) {
      toast.error('Please add valid distribution entries');
      return;
    }

    const loadingToast = toast.loading('Distributing tokens...');
    try {
      await distributeTokens({
        connection,
        wallet,
        mint: selectedToken.mint,
        distribution: validEntries,
        decimals: selectedToken.decimals,
      });
      toast.success('Tokens distributed successfully!', { id: loadingToast });
      setDistributionList([{ address: '', amount: '' }]);
    } catch (error) {
      toast.error(`Distribution failed: ${error.message}`, { id: loadingToast });
    }
  };

  const addDistributionRow = () => {
    setDistributionList([...distributionList, { address: '', amount: '' }]);
  };

  const removeDistributionRow = (index) => {
    setDistributionList(distributionList.filter((_, i) => i !== index));
  };

  const updateDistributionRow = (index, field, value) => {
    const updated = [...distributionList];
    updated[index][field] = value;
    setDistributionList(updated);
  };

  const tabs = [
    { id: 'mint', label: 'Mint', icon: '➕' },
    { id: 'burn', label: 'Burn', icon: '🔥' },
    { id: 'transfer', label: 'Transfer', icon: '→' },
    { id: 'freeze', label: 'Freeze/Thaw', icon: '❄️' },
    { id: 'distribute', label: 'Distribute', icon: '📤' },
    { id: 'access', label: 'Access Control', icon: '🔐' },
    { id: 'authority', label: 'Authorities', icon: '⚡' },
  ];

  return (
    <div className="token-manager">
      <nav className="page-nav">
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Dashboard
        </button>
      </nav>

      <div className="manager-container">
        <motion.h1 
          className="page-title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Token Management
        </motion.h1>

        <div className="manager-layout">
          <motion.aside 
            className="token-sidebar"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="sidebar-title">Your Tokens</h2>
            {loading ? (
              <div className="loading">Loading tokens...</div>
            ) : tokens.length === 0 ? (
              <div className="empty-state">
                <p>No tokens found</p>
                <button onClick={() => navigate('/create')} className="btn-primary">
                  Create Token
                </button>
              </div>
            ) : (
              <div className="token-list">
                {tokens.map((token) => (
                  <motion.div
                    key={token.mint}
                    className={`token-item ${selectedToken?.mint === token.mint ? 'active' : ''}`}
                    onClick={() => setSelectedToken(token)}
                    whileHover={{ x: 4 }}
                  >
                    {token.image && (
                      <img src={token.image} alt={token.name} className="token-thumb" />
                    )}
                    <div className="token-details">
                      <div className="token-name">{token.name || 'Unknown'}</div>
                      <div className="token-symbol">{token.symbol || 'N/A'}</div>
                      <div className="token-balance">Balance: {token.balance || 0}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.aside>

          <motion.main 
            className="manager-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {selectedToken ? (
              <>
                <div className="token-header">
                  <div className="token-info-card">
                    {selectedToken.image && (
                      <img src={selectedToken.image} alt={selectedToken.name} />
                    )}
                    <div>
                      <h2>{selectedToken.name}</h2>
                      <p className="token-mint">
                        Mint: {selectedToken.mint.slice(0, 8)}...{selectedToken.mint.slice(-8)}
                      </p>
                    </div>
                  </div>
                  <div className="token-stats">
                    <div className="stat">
                      <span className="stat-label">Balance</span>
                      <span className="stat-value">{selectedToken.balance || 0}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Decimals</span>
                      <span className="stat-value">{selectedToken.decimals}</span>
                    </div>
                  </div>
                </div>

                <div className="tabs">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      <span className="tab-icon">{tab.icon}</span>
                      {tab.label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    className="tab-content"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {activeTab === 'mint' && (
                      <div className="action-panel">
                        <h3>Mint New Tokens</h3>
                        <p className="panel-description">Create new tokens and add them to your supply</p>
                        <div className="form-group">
                          <label>Amount to Mint</label>
                          <input
                            type="number"
                            value={mintAmount}
                            onChange={(e) => setMintAmount(e.target.value)}
                            placeholder="Enter amount"
                          />
                        </div>
                        <button className="btn-primary" onClick={handleMint}>
                          Mint Tokens
                        </button>
                      </div>
                    )}

                    {activeTab === 'burn' && (
                      <div className="action-panel">
                        <h3>Burn Tokens</h3>
                        <p className="panel-description">Permanently destroy tokens from circulation</p>
                        <div className="form-group">
                          <label>Amount to Burn</label>
                          <input
                            type="number"
                            value={burnAmount}
                            onChange={(e) => setBurnAmount(e.target.value)}
                            placeholder="Enter amount"
                          />
                        </div>
                        <button className="btn-danger" onClick={handleBurn}>
                          Burn Tokens
                        </button>
                      </div>
                    )}

                    {activeTab === 'transfer' && (
                      <div className="action-panel">
                        <h3>Transfer Tokens</h3>
                        <p className="panel-description">Send tokens to another wallet</p>
                        <div className="form-group">
                          <label>Recipient Address</label>
                          <input
                            type="text"
                            value={transferRecipient}
                            onChange={(e) => setTransferRecipient(e.target.value)}
                            placeholder="Recipient wallet address"
                          />
                        </div>
                        <div className="form-group">
                          <label>Amount</label>
                          <input
                            type="number"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            placeholder="Amount to transfer"
                          />
                        </div>
                        <button className="btn-primary" onClick={handleTransfer}>
                          Transfer Tokens
                        </button>
                      </div>
                    )}

                    {activeTab === 'freeze' && (
                      <div className="action-panel">
                        <h3>Freeze/Thaw Accounts</h3>
                        <p className="panel-description">Temporarily lock or unlock token accounts</p>
                        <div className="form-group">
                          <label>Account Address</label>
                          <input
                            type="text"
                            value={freezeAddress}
                            onChange={(e) => setFreezeAddress(e.target.value)}
                            placeholder="Account to freeze/thaw"
                          />
                        </div>
                        <div className="button-group">
                          <button className="btn-primary" onClick={handleFreeze}>
                            ❄️ Freeze Account
                          </button>
                          <button className="btn-secondary" onClick={handleThaw}>
                            🔥 Thaw Account
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTab === 'distribute' && (
                      <div className="action-panel">
                        <h3>Distribute Tokens</h3>
                        <p className="panel-description">Send tokens to multiple addresses at once</p>
                        {distributionList.map((dist, index) => (
                          <div key={index} className="distribution-row">
                            <input
                              type="text"
                              placeholder="Recipient address"
                              value={dist.address}
                              onChange={(e) => updateDistributionRow(index, 'address', e.target.value)}
                            />
                            <input
                              type="number"
                              placeholder="Amount"
                              value={dist.amount}
                              onChange={(e) => updateDistributionRow(index, 'amount', e.target.value)}
                            />
                            {distributionList.length > 1 && (
                              <button 
                                className="btn-remove"
                                onClick={() => removeDistributionRow(index)}
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        ))}
                        <button className="btn-secondary" onClick={addDistributionRow}>
                          + Add Recipient
                        </button>
                        <button className="btn-primary" onClick={handleDistribute}>
                          Distribute Tokens
                        </button>
                      </div>
                    )}

                    {activeTab === 'access' && (
                      <div className="action-panel">
                        <h3>Access Control</h3>
                        <p className="panel-description">Manage whitelist and blacklist</p>
                        
                        <div className="access-section">
                          <h4>Whitelist</h4>
                          <div className="form-group">
                            <label>Addresses (one per line)</label>
                            <textarea
                              value={whitelistAddresses}
                              onChange={(e) => setWhitelistAddresses(e.target.value)}
                              placeholder="Enter wallet addresses..."
                              rows="4"
                            />
                          </div>
                          <button className="btn-primary" onClick={handleWhitelist}>
                            Update Whitelist
                          </button>
                        </div>

                        <div className="access-section">
                          <h4>Blacklist</h4>
                          <div className="form-group">
                            <label>Addresses (one per line)</label>
                            <textarea
                              value={blacklistAddresses}
                              onChange={(e) => setBlacklistAddresses(e.target.value)}
                              placeholder="Enter wallet addresses..."
                              rows="4"
                            />
                          </div>
                          <button className="btn-danger" onClick={handleBlacklist}>
                            Update Blacklist
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTab === 'authority' && (
                      <div className="action-panel">
                        <h3>Manage Authorities</h3>
                        <p className="panel-description">Revoke mint, freeze, or update authorities (permanent)</p>
                        
                        <div className="authority-list">
                          <div className="authority-item">
                            <div>
                              <h4>Mint Authority</h4>
                              <p>Ability to create new tokens</p>
                            </div>
                            <button 
                              className="btn-danger"
                              onClick={() => handleRevokeAuthority('mint')}
                            >
                              Revoke
                            </button>
                          </div>

                          <div className="authority-item">
                            <div>
                              <h4>Freeze Authority</h4>
                              <p>Ability to freeze token accounts</p>
                            </div>
                            <button 
                              className="btn-danger"
                              onClick={() => handleRevokeAuthority('freeze')}
                            >
                              Revoke
                            </button>
                          </div>

                          <div className="authority-item">
                            <div>
                              <h4>Update Authority</h4>
                              <p>Ability to update token metadata</p>
                            </div>
                            <button 
                              className="btn-danger"
                              onClick={() => handleRevokeAuthority('update')}
                            >
                              Revoke
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            ) : (
              <div className="empty-state">
                <p>Select a token to manage</p>
              </div>
            )}
          </motion.main>
        </div>
      </div>
    </div>
  );
};

export default TokenManager;
