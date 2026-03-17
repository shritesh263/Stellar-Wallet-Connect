import React from "react";
import { STELLAR_EXPERT_ACCOUNT } from "../config";

function truncate(str, start = 6, end = 6) {
  if (!str) return "";
  return `${str.slice(0, start)}...${str.slice(-end)}`;
}

export default function Header({ publicKey, isWalletConnected, connecting, isFreighterInstalled, onConnect, onDisconnect }) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="header-logo">
          <svg width="28" height="28" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="48" stroke="url(#g1)" strokeWidth="4"/>
            <path d="M25 50 L75 50 M50 25 L75 50 L50 75" stroke="url(#g2)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8b5cf6"/>
                <stop offset="1" stopColor="#06b6d4"/>
              </linearGradient>
              <linearGradient id="g2" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8b5cf6"/>
                <stop offset="1" stopColor="#06b6d4"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div>
          <h1 className="header-title gradient-text">Stellar Wallet</h1>
          <p className="header-subtitle">Testnet · XLM</p>
        </div>
      </div>

      <div className="header-actions">
        {isWalletConnected && publicKey ? (
          <div className="flex items-center gap-3">
            <div className="wallet-address-pill">
              <span className="badge-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
              <a
                href={STELLAR_EXPERT_ACCOUNT + publicKey}
                target="_blank"
                rel="noopener noreferrer"
                className="wallet-address-text"
                title={publicKey}
              >
                {truncate(publicKey)}
              </a>
            </div>
            <button className="btn btn-danger btn-sm" onClick={onDisconnect}>
              Disconnect
            </button>
          </div>
        ) : !isFreighterInstalled ? (
          <a
            href="https://www.freighter.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            <span>🔌</span> Install Freighter
          </a>
        ) : (
          <button
            className="btn btn-primary btn-sm"
            onClick={onConnect}
            disabled={connecting}
          >
            {connecting ? <><span className="spinner spinner-sm"></span> Connecting…</> : <><span>🔗</span> Connect Wallet</>}
          </button>
        )}
      </div>
    </header>
  );
}
