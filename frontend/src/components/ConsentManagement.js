import { useState, useEffect } from 'react';
import './ConsentManagement.css';
import { apiService } from '../services/apiService';
import { useWeb3 } from '../hooks/useWeb3';

/**
 * ConsentManagement Component
 *
 * Responsibilities:
 * - Fetch and display patient consents
 * - Create new consents using a MetaMask signature
 * - Update consent status (pending → active)
 * - Display blockchain transaction hashes when available
 *
 * Note:
 * This component does NOT create real blockchain transactions.
 * The blockchainTxHash is optional backend-provided data.
 */
const ConsentManagement = ({ account }) => {
  // Access MetaMask message signing
  const { signMessage } = useWeb3();

  // Consent data
  const [consents, setConsents] = useState([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & form state
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    purpose: ''
  });

  /**
   * Fetch consents whenever patientId or filter changes.
   * Backend supports optional query params for filtering.
   */
  useEffect(() => {
    const fetchConsents = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiService.getConsents(
          formData.patientId || null,
          filterStatus !== 'all' ? filterStatus : null
        );

        setConsents(response.consents || []);
      } catch (err) {
        setError(err.message || 'Failed to fetch consents');
      } finally {
        setLoading(false);
      }
    };

    fetchConsents();
  }, [formData.patientId, filterStatus]);

  /**
   * Create a new consent using wallet signature.
   *
   * Flow:
   * 1. Build consent message
   * 2. Ask MetaMask to sign it
   * 3. Send signature + data to backend
   * 4. Refresh consent list
   */
  const handleCreateConsent = async (e) => {
    e.preventDefault();

    if (!account) {
      alert('Please connect your wallet first.');
      return;
    }

    try {
      const message = `I consent to: ${formData.purpose} for patient: ${formData.patientId}`;
      const signature = await signMessage(message);

      await apiService.createConsent({
        patientId: formData.patientId,
        purpose: formData.purpose,
        walletAddress: account,
        signature
      });

      const refreshed = await apiService.getConsents(
        formData.patientId,
        filterStatus !== 'all' ? filterStatus : null
      );
      setConsents(refreshed.consents || []);

      // Reset form
      setFormData({ patientId: '', purpose: '' });
      setShowCreateForm(false);
    } catch (err) {
      alert('Failed to create consent: ' + err.message);
    }
  };

  /**
   * Update consent status (pending → active).
   * This simulates blockchain confirmation without modifying backend logic.
   */
  const handleUpdateStatus = async (consentId, newStatus) => {
    try {
      await apiService.updateConsent(consentId, { status: newStatus });

      const refreshed = await apiService.getConsents(formData.patientId);
      setConsents(refreshed.consents || []);
    } catch (err) {
      alert('Failed to update consent: ' + err.message);
    }
  };

  /**
   * Format ISO date string for UI display
   */
  const formatDate = (isoString) =>
    new Date(isoString).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

  // Loading state
  if (loading) {
    return (
      <div className="consent-management-container">
        <div className="loading">Loading consents...</div>
      </div>
    );
  }

  return (
    <div className="consent-management-container">
      {/* Header */}
      <div className="consent-header">
        <h2>Consent Management</h2>

        <button
          className="create-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={!account}
        >
          {showCreateForm ? 'Cancel' : 'Create New Consent'}
        </button>
      </div>

      {/* Wallet warning */}
      {!account && (
        <div className="warning">
          Please connect your MetaMask wallet to manage consents
        </div>
      )}

      {/* Create consent form */}
      {showCreateForm && account && (
        <div className="create-consent-form">
          <h3>Create New Consent</h3>

          <form onSubmit={handleCreateConsent}>
            <div className="form-group">
              <label>Patient ID</label>
              <input
                type="text"
                value={formData.patientId}
                onChange={(e) =>
                  setFormData({ ...formData, patientId: e.target.value })
                }
                required
                placeholder="e.g., patient-001"
              />
            </div>

            <div className="form-group">
              <label>Purpose</label>
              <select
                value={formData.purpose}
                onChange={(e) =>
                  setFormData({ ...formData, purpose: e.target.value })
                }
                required
              >
                <option value="">Select purpose...</option>
                <option value="Research Study Participation">
                  Research Study Participation
                </option>
                <option value="Data Sharing with Research Institution">
                  Data Sharing with Research Institution
                </option>
                <option value="Third-Party Analytics Access">
                  Third-Party Analytics Access
                </option>
                <option value="Insurance Provider Access">
                  Insurance Provider Access
                </option>
              </select>
            </div>

            <button type="submit" className="submit-btn">
              Sign & Create Consent
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="consent-filters">
        {['all', 'active', 'pending'].map((status) => (
          <button
            key={status}
            className={filterStatus === status ? 'active' : ''}
            onClick={() => setFilterStatus(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Error display */}
      {error && (
        <div className="warning" style={{ marginBottom: '1rem' }}>
          Error loading consents: {error}
        </div>
      )}

      {/* Consent list */}
      <div className="consents-list">
        {consents.length === 0 && (
          <p className="placeholder">No consents found for this patient.</p>
        )}

        {consents.map((consent) => (
          <div key={consent.id} className="consent-card">
            <div className="consent-header-info">
              <div className="consent-purpose">{consent.purpose}</div>
              <div className={`consent-status ${consent.status}`}>
                {consent.status.toUpperCase()}
              </div>
            </div>

            <div className="consent-details">
              <div>
                <strong>Patient:</strong> {consent.patientId}
              </div>

              <div>
                <strong>Created:</strong> {formatDate(consent.createdAt)}
              </div>

              <div>
                <strong>Blockchain Tx:</strong>{' '}
                {consent.blockchainTxHash ? (
                  <a
                    href={`https://etherscan.io/tx/${consent.blockchainTxHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {consent.blockchainTxHash.slice(0, 12)}…
                  </a>
                ) : (
                  <span className="consent-tx-hash">No blockchain hash</span>
                )}
              </div>
            </div>

            {/* Pending → Activate */}
            {consent.status === 'pending' && (
              <div className="consent-actions">
                <button
                  className="action-btn primary"
                  onClick={() => handleUpdateStatus(consent.id, 'active')}
                >
                  Activate Consent
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConsentManagement;
