import React, { useState, useEffect } from 'react';
import './TransactionHistory.css';
import { apiService } from '../services/apiService';

/**
 * TransactionHistory Component
 *
 * Responsibilities:
 * - Fetch and display blockchain-related transactions
 * - Optionally filter transactions by connected wallet address
 * - Display transaction metadata (hash, type, amount, status, timestamp)
 *
 * Notes:
 * - Transactions are provided by the backend (mocked blockchain data)
 * - No direct blockchain calls are made from the frontend
 */
const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch transactions from backend.
   * If a wallet is connected, filter transactions by wallet address.
   */
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiService.getTransactions(account || null);
        setTransactions(response.transactions || []);
      } catch (err) {
        setError(err.message || 'Failed to load transactions');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [account]);

  /**
   * Format wallet address for display
   */
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  /**
   * Format ISO timestamp into readable date/time
   */
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading">Loading transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="transaction-history-container">
      {/* Header */}
      <div className="transaction-header">
        <h2>Transaction History</h2>

        {account && (
          <div className="wallet-filter">
            Filtering for: {formatAddress(account)}
          </div>
        )}
      </div>

      {/* Transactions List */}
      <div className="transactions-list">
        {transactions.length === 0 && (
          <div className="placeholder">No transactions found.</div>
        )}

        {transactions.map((tx) => (
          <div key={tx.id} className="transaction-card">
            <div className="transaction-header-info">
              <div className={`transaction-type ${tx.type}`}>
                {/* null checks added - regex to account for all underscores. */}
                {(tx.type || '').replace(/_/g, ' ').toUpperCase()}
              </div>

              <div className={`transaction-status ${tx.status}`}>
                {(tx.status || '').toUpperCase()}
              </div>
            </div>

            <div className="transaction-details">
              <div className="transaction-detail-item">
                <div className="transaction-detail-label">From</div>
                <div className="transaction-detail-value address">
                  {tx.from}
                </div>
              </div>

              <div className="transaction-detail-item">
                <div className="transaction-detail-label">To</div>
                <div className="transaction-detail-value address">{tx.to}</div>
              </div>

              <div className="transaction-detail-item">
                <div className="transaction-detail-label">Amount</div>
                <div className="transaction-detail-value transaction-amount">
                  {tx.amount} {tx.currency}
                </div>
              </div>

              <div className="transaction-detail-item">
                <div className="transaction-detail-label">Timestamp</div>
                <div className="transaction-detail-value transaction-timestamp">
                  {formatDate(tx.timestamp)}
                </div>
              </div>

              <div className="transaction-detail-item">
                <div className="transaction-detail-label">Tx Hash</div>
                <div className="transaction-detail-value hash">
                  <a
                    href={`https://etherscan.io/tx/${tx.blockchainTxHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tx.blockchainTxHash.slice(0, 14)}…
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionHistory;
