import React, { createContext, useContext, useState } from 'react';
import { clusterApiUrl } from '@solana/web3.js';

const NetworkContext = createContext();

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within NetworkProvider');
  }
  return context;
};

export const NetworkProvider = ({ children }) => {
  const [network, setNetwork] = useState('devnet'); // 'devnet' or 'mainnet-beta'
  
  const endpoint = network === 'mainnet-beta' 
    ? clusterApiUrl('mainnet-beta')
    : clusterApiUrl('devnet');

  const rpcEndpoint = network === 'mainnet-beta'
    ? import.meta.env.VITE_MAINNET_RPC || 'https://api.mainnet-beta.solana.com'
    : import.meta.env.VITE_DEVNET_RPC || 'https://api.devnet.solana.com';

  const toggleNetwork = () => {
    setNetwork(prev => prev === 'devnet' ? 'mainnet-beta' : 'devnet');
  };

  const value = {
    network,
    endpoint,
    rpcEndpoint,
    setNetwork,
    toggleNetwork,
    isMainnet: network === 'mainnet-beta',
  };

  return (
    <NetworkContext.Provider value={value}>
      {children}
    </NetworkContext.Provider>
  );
};
