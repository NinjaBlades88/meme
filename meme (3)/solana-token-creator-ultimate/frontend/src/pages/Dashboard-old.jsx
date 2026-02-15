import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useNetwork } from '../contexts/NetworkContext';
import { getUserTokens, getWalletOverview } from '../utils/solana';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const { network, toggleNetwork, isMainnet } = useNetwork();
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [walletTokens, setWalletTokens] = useState([]);
  const [solBalance, setSolBalance] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (publicKey) {
      loadUserTokens();
      loadWallet();
    }
  }, [publicKey, network]);

  const loadUserTokens = async () => {
    setLoading(true);
    try {
      const userTokens = await getUserTokens(publicKey, network);
      setTokens(userTokens);
    } catch (error) {
      console.error('Error loading tokens:', error);
    }
    setLoading(false);
  };

  const loadWallet = async () => {
    try {
      const overview = await getWalletOverview({ connection, walletPublicKey: publicKey });
      setSolBalance(overview.sol);
      setWalletTokens(overview.tokens);
    } catch (error) {
      console.error('Error loading wallet overview:', error);
    }
  };


  const features = [
    {
      title: 'Create Token',
      description: 'Create SPL tokens with custom metadata',
      icon: '🪙',
      route: '/create',
      color: '#6366f1'
    },
    {
      title: 'Manage Tokens',
      description: 'Mint, burn, freeze, and manage your tokens',
      icon: '⚙️',
      route: '/manage',
      color: '#8b5cf6'
    },
    {
      title: 'Liquidity',
      description: 'Add/remove liquidity and manage pools',
      icon: '💧',
      route: '/liquidity',
      color: '#ec4899'
    }
  ];

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-content">
          <motion.div 
            className="logo"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="logo-icon">◈</span>
            <span className="logo-text">Solana Token Studio</span>
          </motion.div>
          
          <div className="nav-actions">
            <motion.button 
              className={`network-toggle ${isMainnet ? 'mainnet' : 'devnet'}`}
              onClick={toggleNetwork}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="network-indicator"></span>
              {isMainnet ? 'Mainnet' : 'Devnet'}
            </motion.button>
            <WalletMultiButton />
          </div>
        </div>
      </nav>

      <div className="dashboard-content">
        <motion.div 
          className="hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="hero-title">
            Token Creation
            <span className="title-highlight">Simplified</span>
          </h1>
          <p className="hero-subtitle">
            Create, manage, and distribute SPL tokens with enterprise-grade tools
          </p>
        </motion.div>

        {publicKey ? (
          <>
            <motion.div 
              className="wallet-info"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="info-card">
                <span className="info-label">Connected Wallet</span>
                <span className="info-value">{publicKey.toBase58().slice(0, 8)}...{publicKey.toBase58().slice(-8)}</span>
              </div>
              <div className="info-card">
                <span className="info-label">Network</span>
                <span className="info-value">{isMainnet ? 'Mainnet Beta' : 'Devnet'}</span>
              </div>
              <div className="info-card">
                <span className="info-label">SOL Balance</span>
                <span className="info-value">{solBalance === null ? '—' : solBalance.toFixed(4)} SOL</span>
              </div>
              <div className="info-card">
                <span className="info-label">Wallet Tokens</span>
                <span className="info-value">{walletTokens.length}</span>
              </div>
            </motion.div>

            <motion.div 
              className="features-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="feature-card"
                  style={{ '--accent-color': feature.color }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  whileHover={{ y: -8, transition: { duration: 0.2 } }}
                  onClick={() => navigate(feature.route)}
                >
                  <div className="feature-icon">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                  <div className="feature-arrow">→</div>
                </motion.div>
              ))}
            </motion.div>

            {walletTokens.length > 0 && (
              <motion.div 
                className="tokens-section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <h2 className="section-title">Created Tokens</h2>
                <div className="tokens-grid">
                  {walletTokens.slice(0, 8).map((token, index) => (
                    <motion.div
                      key={token.mint}
                      className="token-card"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.05 * index }}
                    >
                      <div className="token-header">
                        {token.image && (
                          <img src={token.image} alt={token.name} className="token-image" />
                        )}
                        <div className="token-info">
                          <h4 className="token-name">{token.name || token.symbol || token.mint.slice(0,8) + '…'}</h4>
                          <p className="token-symbol">{token.symbol || token.mint.slice(0,4) + '…' + token.mint.slice(-4)}</p>
                        </div>
                      </div>
                      <div className="token-balance">
                        <span className="balance-label">Balance</span>
                        <span className="balance-value">{token.balance ?? 0}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>


            {walletTokens.length > 0 && (
              <motion.div
                className="tokens-section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <h2 className="section-title">All Wallet Tokens</h2>
                <div className="tokens-grid">
                  {walletTokens.slice(0, 12).map((t, index) => (
                    <motion.div
                      key={t.mint}
                      className="token-card"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.03 * index }}
                    >
                      <div className="token-header">
                        <div className="token-info">
                          <h4 className="token-name">{t.mint.slice(0, 8)}...{t.mint.slice(-8)}</h4>
                          <p className="token-symbol">Decimals: {t.decimals}</p>
                        </div>
                      </div>
                      <div className="token-balance">
                        <span className="balance-label">Balance</span>
                        <span className="balance-value">{t.balance}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            )}
          </>
        ) : (
          <motion.div 
            className="connect-prompt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="prompt-icon">🔐</div>
            <h2>Connect Your Wallet</h2>
            <p>Connect your Solana wallet to start creating and managing tokens</p>
          </motion.div>
        )}
      </div>

      <footer className="dashboard-footer">
        <p>Built on Solana • Powered by SPL Token Program</p>
      </footer>
    </div>
  );
};

export default Dashboard;
