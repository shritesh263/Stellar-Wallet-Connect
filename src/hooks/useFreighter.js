import { useState, useEffect, useCallback } from "react";
import {
  isConnected,
  requestAccess,
  getPublicKey,
} from "@stellar/freighter-api";

export function useFreighter() {
  const [publicKey, setPublicKey] = useState(null);
  const [isFreighterInstalled, setIsFreighterInstalled] = useState(false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);

  // Check if Freighter extension is available on mount
  useEffect(() => {
    const checkFreighter = async () => {
      try {
        const result = await isConnected();
        setIsFreighterInstalled(result.isConnected !== undefined ? true : !!result);
      } catch {
        setIsFreighterInstalled(false);
      }
    };
    checkFreighter();
  }, []);

  const connectWallet = useCallback(async () => {
    setError(null);
    setConnecting(true);
    try {
      const accessResult = await requestAccess();
      if (accessResult.error) {
        throw new Error(accessResult.error);
      }
      const keyResult = await getPublicKey();
      if (keyResult.error) {
        throw new Error(keyResult.error);
      }
      const key = keyResult.publicKey || keyResult;
      setPublicKey(key);
      setIsWalletConnected(true);
    } catch (err) {
      setError(err.message || "Failed to connect wallet");
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setPublicKey(null);
    setIsWalletConnected(false);
    setError(null);
  }, []);

  return {
    publicKey,
    isFreighterInstalled,
    isWalletConnected,
    connecting,
    error,
    connectWallet,
    disconnectWallet,
  };
}
