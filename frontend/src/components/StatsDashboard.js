import { useState, useEffect } from 'react';
import './StatsDashboard.css';
import { apiService } from '../services/apiService';

/**
 * StatsDashboard Component
 *
 * Responsibilities:
 * - Fetch and display platform-wide statistics
 * - Present aggregated backend data in a visual dashboard
 *
 * Data Source:
 * - GET /api/stats
 *
 * Notes:
 * - This is a read-only, platform-level view
 * - No wallet or Web3 interaction is required
 * - Backend already aggregates all statistics
 */
const StatsDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch platform statistics from the backend.
   * The backend returns pre-aggregated metrics
   * (patients, records, consents, transactions).
   */
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiService.getStats();
        setStats(response);
      } catch (err) {
        setError(err.message || 'Failed to load statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="stats-dashboard-container">
        <div className="loading">Loading statistics...</div>
      </div>
    );
  }

  // Error or empty state
  if (error || !stats) {
    return (
      <div className="stats-dashboard-container">
        <div className="error">
          Error loading statistics: {error || 'No data available'}
        </div>
      </div>
    );
  }
  const {
    totalPatients,
    totalRecords,
    totalConsents,
    activeConsents,
    pendingConsents,
    totalTransactions
  } = stats;

  return (
    <div className="stats-grid">
      <div className="stat-card primary">
        <div className="stat-label">Total Patients</div>
        <div className="stat-value">{totalPatients}</div>
        <div className="stat-description">
          Registered patients on the platform
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Medical Records</div>
        <div className="stat-value">{totalRecords}</div>
        <div className="stat-description">Records stored and tracked</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Total Consents</div>
        <div className="stat-value">{totalConsents}</div>
        <div className="stat-description">All recorded consent agreements</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Active Consents</div>
        <div className="stat-value">{activeConsents}</div>
        <div className="stat-description">Currently active permissions</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Pending Consents</div>
        <div className="stat-value">{pendingConsents}</div>
        <div className="stat-description">Awaiting activation or approval</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Transactions</div>
        <div className="stat-value">{totalTransactions}</div>
        <div className="stat-description">
          Blockchain-related actions recorded
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
