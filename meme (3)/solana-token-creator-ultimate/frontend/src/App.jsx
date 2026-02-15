import React, { useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  TorusWalletAdapter,
  LedgerWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import { Toaster } from 'react-hot-toast';
import './styles/WalletAdapter.css';

import { NetworkProvider } from './contexts/NetworkContext';
import Dashboard from './pages/Dashboard';
import TokenCreator from './pages/TokenCreator';
import TokenManager from './pages/TokenManager';
import './styles/App.css';

function App() {
  const network = WalletAdapterNetwork.Devnet;
  
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);

  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
      new TorusWalletAdapter(),
      new LedgerWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect={false}>
        <WalletModalProvider>
          <NetworkProvider>
            <Router>
              <div className="app">
                <Toaster position="top-right" />
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/create" element={<TokenCreator />} />
                  <Route path="/manage" element={<TokenManager />} />
                </Routes>
              </div>
            </Router>
          </NetworkProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;
