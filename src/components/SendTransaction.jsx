import React, { useState } from "react";
import { StrKey } from "stellar-sdk";

function validateStellarAddress(address) {
  try {
    return StrKey.isValidEd25519PublicKey(address);
  } catch {
    return false;
  }
}

export default function SendTransaction({ balance, txLoading, txResult, onSend, onClearResult }) {
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!destination.trim()) {
      newErrors.destination = "Recipient address is required";
    } else if (!validateStellarAddress(destination.trim())) {
      newErrors.destination = "Invalid Stellar public key";
    }
    if (!amount.trim()) {
      newErrors.amount = "Amount is required";
    } else if (isNaN(amount) || parseFloat(amount) <= 0) {
      newErrors.amount = "Amount must be a positive number";
    } else if (balance !== null && parseFloat(amount) > parseFloat(balance) - 1) {
      newErrors.amount = `Insufficient balance. Max sendable: ${Math.max(0, parseFloat(balance) - 1).toFixed(4)} XLM (1 XLM reserved)`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    onClearResult();
    await onSend(destination.trim(), amount);
    if (!txResult || txResult.success) {
      setDestination("");
      setAmount("");
      setErrors({});
    }
  };

  return (
    <div className="glass-card send-card">
      <div className="send-card-header">
        <span className="section-title">Send XLM</span>
      </div>

      <form onSubmit={handleSubmit} className="send-form" noValidate>
        <div className="input-group">
          <label className="input-label" htmlFor="destination">Recipient Address</label>
          <input
            id="destination"
            className={`input-field ${errors.destination ? "error-input" : ""}`}
            type="text"
            placeholder="G... (Stellar public key)"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              if (errors.destination) setErrors((p) => ({ ...p, destination: null }));
            }}
            disabled={txLoading}
            autoComplete="off"
            spellCheck={false}
          />
          {errors.destination && <p className="field-error">{errors.destination}</p>}
        </div>

        <div className="input-group">
          <label className="input-label" htmlFor="amount">Amount (XLM)</label>
          <div className="amount-input-wrap">
            <input
              id="amount"
              className={`input-field ${errors.amount ? "error-input" : ""}`}
              type="number"
              placeholder="0.0000"
              step="0.0001"
              min="0.0001"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) setErrors((p) => ({ ...p, amount: null }));
              }}
              disabled={txLoading}
            />
            <span className="amount-currency-badge">XLM</span>
          </div>
          {errors.amount && <p className="field-error">{errors.amount}</p>}
          {balance !== null && (
            <p className="field-hint">
              Available: <strong>{balance} XLM</strong>
              {parseFloat(balance) > 1 && (
                <button
                  type="button"
                  className="max-btn"
                  onClick={() => setAmount((parseFloat(balance) - 1).toFixed(4))}
                >
                  MAX
                </button>
              )}
            </p>
          )}
        </div>

        <button
          type="submit"
          id="send-btn"
          className="btn btn-primary btn-lg btn-full"
          disabled={txLoading}
        >
          {txLoading ? (
            <><span className="spinner"></span> Signing & Sending…</>
          ) : (
            <>✈ Send XLM</>
          )}
        </button>
      </form>

      {/* Transaction Result */}
      {txResult && (
        <div className={`banner ${txResult.success ? "banner-success" : "banner-error"}`} style={{ marginTop: 16 }}>
          <span className="banner-icon">{txResult.success ? "✅" : "❌"}</span>
          <div className="banner-content">
            <p className="banner-title">{txResult.success ? "Transaction Successful!" : "Transaction Failed"}</p>
            {txResult.success ? (
              <div className="banner-body">
                <p>Hash: <span className="font-mono">{txResult.hash}</span></p>
                <a
                  href={txResult.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="banner-link"
                >
                  View on Stellar Expert ↗
                </a>
              </div>
            ) : (
              <p className="banner-body">{txResult.error}</p>
            )}
          </div>
          <button className="banner-close" onClick={onClearResult} aria-label="Dismiss">✕</button>
        </div>
      )}
    </div>
  );
}
