import React, { useEffect } from "react";
import { useFreighter } from "./hooks/useFreighter";
import { useStellar } from "./hooks/useStellar";
import Header from "./components/Header";
import WalletCard from "./components/WalletCard";
import SendTransaction from "./components/SendTransaction";

export default function App() {
  const {
    publicKey,
    isFreighterInstalled,
    isWalletConnected,
    connecting,
    error: walletError,
    connectWallet,
    disconnectWallet,
  } = useFreighter();

  const {
    balance,
    balanceLoading,
    txLoading,
    txResult,
    fetchBalance,
    sendXLM,
    clearTxResult,
  } = useStellar();

  // Auto-fetch balance when wallet connects
  useEffect(() => {
    if (isWalletConnected && publicKey) {
      fetchBalance(publicKey);
    }
  }, [isWalletConnected, publicKey, fetchBalance]);

  const handleSend = async (destination, amount) => {
    await sendXLM(publicKey, destination, amount);
    // Refresh balance after transaction
    setTimeout(() => fetchBalance(publicKey), 2000);
  };

  return (
    <div className="app-container">
      <Header
        publicKey={publicKey}
        isWalletConnected={isWalletConnected}
        connecting={connecting}
        isFreighterInstalled={isFreighterInstalled}
        onConnect={connectWallet}
        onDisconnect={disconnectWallet}
      />

      <main className="app-main">
        {/* Wallet error banner */}
        {walletError && (
          <div className="banner banner-error" style={{ marginBottom: 24 }}>
            <span className="banner-icon">⚠️</span>
            <div className="banner-content">
              <p className="banner-title">Connection Error</p>
              <p className="banner-body">{walletError}</p>
            </div>
          </div>
        )}

        {!isWalletConnected ? (
          /* ── Landing / Not Connected ── */
          <div className="landing-section">
            <div className="landing-hero">
              <div className="hero-glow"></div>
              <div className="hero-icon">
                <svg width="64" height="64" viewBox="0 0 100 100" fill="none">
                  <circle cx="50" cy="50" r="48" stroke="url(#hg1)" strokeWidth="3"/>
                  <path d="M25 50 L75 50 M50 25 L75 50 L50 75" stroke="url(#hg2)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                  <defs>
                    <linearGradient id="hg1" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#8b5cf6"/>
                      <stop offset="1" stopColor="#06b6d4"/>
                    </linearGradient>
                    <linearGradient id="hg2" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#8b5cf6"/>
                      <stop offset="1" stopColor="#06b6d4"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <h2 className="hero-title">
                Stellar <span className="gradient-text">XLM</span> Wallet
              </h2>
              <p className="hero-subtitle">
                Connect your Freighter wallet to manage your XLM on the Stellar Testnet — fetch balances and send transactions instantly.
              </p>

              {!isFreighterInstalled ? (
                <div className="hero-cta-group">
                  <a
                    href="https://www.freighter.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-lg"
                  >
                    🔌 Install Freighter Extension
                  </a>
                  <p className="hero-hint">Freighter is a free browser extension for Stellar</p>
                </div>
              ) : (
                <button
                  className="btn btn-primary btn-lg"
                  onClick={connectWallet}
                  disabled={connecting}
                  id="connect-wallet-btn"
                >
                  {connecting ? (
                    <><span className="spinner"></span> Connecting…</>
                  ) : (
                    <>🔗 Connect Freighter Wallet</>
                  )}
                </button>
              )}

              <div className="hero-features">
                {[
                  { icon: "🔒", label: "Non-custodial" },
                  { icon: "⚡", label: "Instant tx" },
                  { icon: "🧪", label: "Testnet" },
                ].map((f) => (
                  <div key={f.label} className="hero-feature">
                    <span>{f.icon}</span>
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ── Connected Dashboard ── */
          <div className="dashboard-grid">
            <WalletCard
              publicKey={publicKey}
              balance={balance}
              balanceLoading={balanceLoading}
              onRefresh={() => fetchBalance(publicKey)}
            />
            <SendTransaction
              balance={balance}
              txLoading={txLoading}
              txResult={txResult}
              onSend={handleSend}
              onClearResult={clearTxResult}
            />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Built on <strong>Stellar Testnet</strong> · Powered by <strong>Freighter</strong> &amp; <strong>stellar-sdk</strong></p>
      </footer>
    </div>
  );
}
