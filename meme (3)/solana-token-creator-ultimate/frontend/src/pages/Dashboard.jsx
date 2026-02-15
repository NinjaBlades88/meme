import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useNetwork } from '../contexts/NetworkContext';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const { network, setNetwork } = useNetwork();
  const navigate = useNavigate();
  
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (publicKey) {
      fetchBalance();
    }
  }, [publicKey, connection]);

  const fetchBalance = async () => {
    if (!publicKey) return;
    
    try {
      const bal = await connection.getBalance(publicKey);
      setBalance(bal / 1e9);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🪙 Solana Token Creator</h1>
          <p>Create and manage SPL tokens on Solana</p>
        </div>
        
        <div className="header-actions">
          <button
            className="network-toggle"
            onClick={() => setNetwork(network === 'devnet' ? 'mainnet' : 'devnet')}
          >
            {network === 'devnet' ? '🟢 Devnet' : '🔴 Mainnet'}
          </button>
          <WalletMultiButton />
        </div>
      </div>

      {!publicKey ? (
        <div className="welcome-section">
          <motion.div
            className="welcome-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2>Welcome to Solana Token Creator</h2>
            <p>Connect your wallet to get started</p>
            <div className="features">
              <div className="feature">
                <div className="feature-icon">🎨</div>
                <h3>Create Tokens</h3>
                <p>Launch SPL tokens with custom metadata</p>
              </div>
              <div className="feature">
                <div className="feature-icon">💰</div>
                <h3>Manage Supply</h3>
                <p>Mint, burn, and transfer tokens</p>
              </div>
              <div className="feature">
                <div className="feature-icon">📊</div>
                <h3>Track History</h3>
                <p>View all your token transactions</p>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="dashboard-content">
          <motion.div
            className="balance-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>Your Balance</h3>
            <div className="balance-amount">
              {balance.toFixed(4)} SOL
            </div>
            <p className="balance-network">on {network}</p>
          </motion.div>

          <div className="action-cards">
            <motion.div
              className="action-card"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/create')}
            >
              <div className="action-icon">🎨</div>
              <h3>Create Token</h3>
              <p>Launch a new SPL token</p>
            </motion.div>

            <motion.div
              className="action-card"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/manage')}
            >
              <div className="action-icon">💼</div>
              <h3>Manage Tokens</h3>
              <p>View and manage your tokens</p>
            </motion.div>
          </div>

          <div className="quick-stats">
            <h3>Quick Actions</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Network</div>
                <div className="stat-value">{network}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Wallet</div>
                <div className="stat-value">
                  {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
