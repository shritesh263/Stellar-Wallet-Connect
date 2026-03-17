import React, { useState } from "react";
import { STELLAR_EXPERT_ACCOUNT } from "../config";

function truncate(str, start = 10, end = 10) {
  if (!str) return "";
  if (str.length <= start + end + 3) return str;
  return `${str.slice(0, start)}...${str.slice(-end)}`;
}

export default function WalletCard({ publicKey, balance, balanceLoading, onRefresh }) {
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card wallet-card">
      <div className="wallet-card-header">
        <span className="section-title">Wallet</span>
        <span className="badge badge-success">
          <span className="badge-dot"></span>
          Testnet
        </span>
      </div>

      <div className="wallet-address-section">
        <p className="wallet-label">Public Key</p>
        <div className="wallet-address-row">
          <code className="wallet-address font-mono truncate">{truncate(publicKey, 14, 14)}</code>
          <div className="flex gap-2">
            <div className="tooltip-wrap">
              <button className="icon-btn" onClick={copyAddress} aria-label="Copy address">
                {copied ? "✅" : "📋"}
              </button>
              <span className="tooltip-tip">{copied ? "Copied!" : "Copy address"}</span>
            </div>
            <div className="tooltip-wrap">
              <a
                href={STELLAR_EXPERT_ACCOUNT + publicKey}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="View on explorer"
              >
                🔗
              </a>
              <span className="tooltip-tip">View on Stellar Expert</span>
            </div>
          </div>
        </div>
      </div>

      <div className="divider" style={{ margin: "16px 0" }}></div>

      <div className="balance-section">
        <div className="flex justify-between items-center">
          <span className="wallet-label">XLM Balance</span>
          <button
            className="icon-btn"
            onClick={onRefresh}
            disabled={balanceLoading}
            aria-label="Refresh balance"
          >
            <span style={{ display: 'inline-block', animation: balanceLoading ? 'spin 0.7s linear infinite' : 'none' }}>
              🔄
            </span>
          </button>
        </div>
        <div className="balance-display">
          {balanceLoading ? (
            <div className="flex items-center gap-3">
              <div className="spinner"></div>
              <span className="balance-loading-text">Fetching balance…</span>
            </div>
          ) : balance !== null ? (
            <div className="flex items-end gap-3">
              <span className="balance-amount gradient-text">{balance}</span>
              <span className="balance-currency">XLM</span>
            </div>
          ) : (
            <span className="balance-error">Could not fetch balance</span>
          )}
        </div>
        {balance !== null && !balanceLoading && (
          <p className="balance-note">≈ {(parseFloat(balance) * 0.11).toFixed(2)} USD · Prices are indicative</p>
        )}
      </div>
    </div>
  );
}
