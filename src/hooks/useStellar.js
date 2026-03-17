import { useState, useCallback } from "react";
import { Horizon, TransactionBuilder, Networks, Operation, Asset, Memo } from "stellar-sdk";
import { signTransaction } from "@stellar/freighter-api";
import { HORIZON_URL, NETWORK_PASSPHRASE, STELLAR_EXPERT_TX } from "../config";

const server = new Horizon.Server(HORIZON_URL);

export function useStellar() {
  const [balance, setBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [txResult, setTxResult] = useState(null); // { success, hash, error, explorerUrl }

  const fetchBalance = useCallback(async (publicKey) => {
    if (!publicKey) return;
    setBalanceLoading(true);
    try {
      const account = await server.loadAccount(publicKey);
      const xlmBalance = account.balances.find(
        (b) => b.asset_type === "native"
      );
      setBalance(xlmBalance ? parseFloat(xlmBalance.balance).toFixed(4) : "0.0000");
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setBalance("0.0000");
      } else {
        setBalance(null);
      }
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  const sendXLM = useCallback(async (sourcePublicKey, destination, amount) => {
    setTxLoading(true);
    setTxResult(null);
    try {
      // Load source account
      const sourceAccount = await server.loadAccount(sourcePublicKey);

      // Build transaction
      const transaction = new TransactionBuilder(sourceAccount, {
        fee: "100000", // 0.01 XLM base fee (in stroops)
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          Operation.payment({
            destination,
            asset: Asset.native(),
            amount: amount.toString(),
          })
        )
        .addMemo(Memo.text("Stellar Wallet App"))
        .setTimeout(180)
        .build();

      // Sign with Freighter
      const xdr = transaction.toXDR();
      const signResult = await signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
      });

      if (signResult.error) {
        throw new Error(signResult.error);
      }

      // Get signed XDR
      const signedXdr = signResult.signedTxXdr || signResult;

      // Submit transaction
      const { TransactionBuilder: TB } = await import("stellar-sdk");
      const signedTransaction = TB.fromXDR(signedXdr, Networks.TESTNET);
      const response = await server.submitTransaction(signedTransaction);

      setTxResult({
        success: true,
        hash: response.hash,
        explorerUrl: STELLAR_EXPERT_TX + response.hash,
      });

      return { success: true, hash: response.hash };
    } catch (err) {
      let errorMessage = err.message || "Transaction failed";
      // Parse Stellar extras for better error messages
      if (err.response && err.response.data && err.response.data.extras) {
        const codes = err.response.data.extras.result_codes;
        if (codes) {
          errorMessage = JSON.stringify(codes);
        }
      }
      setTxResult({ success: false, error: errorMessage });
      return { success: false, error: errorMessage };
    } finally {
      setTxLoading(false);
    }
  }, []);

  const clearTxResult = useCallback(() => {
    setTxResult(null);
  }, []);

  return {
    balance,
    balanceLoading,
    txLoading,
    txResult,
    fetchBalance,
    sendXLM,
    clearTxResult,
  };
}
