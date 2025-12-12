import { useState, useEffect } from 'react';
import './PatientDetail.css';
import { apiService } from '../services/apiService';

/**
 * PatientDetail Component
 *
 * Displays detailed information about a selected patient, including:
 * - Basic patient demographics
 * - Linked medical records
 *
 * Responsibilities:
 * - Fetch patient details and medical records from the backend API
 * - Handle loading and error states
 * - Format and categorize record fields for display
 *
 * Props:
 * - patientId (string): ID of the patient to display
 * - onBack (function): callback to return to the patient list
 */
const PatientDetail = ({ patientId, onBack }) => {
  // Patient info object
  const [patient, setPatient] = useState(null);

  // Array of patient medical records
  const [records, setRecords] = useState([]);

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetches patient details and records whenever patientId changes.
   */
  useEffect(() => {
    if (!patientId) return;

    const fetchPatientData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch patient details and records in parallel
        const [patientData, recordsData] = await Promise.all([
          apiService.getPatient(patientId),
          apiService.getPatientRecords(patientId)
        ]);

        setPatient(patientData || null);
        setRecords(recordsData?.records || []);
      } catch (err) {
        setError(
          err?.response?.data?.error || err.message || 'Failed to fetch records'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [patientId]);

  // Loading UI
  if (loading) {
    return (
      <div className="patient-detail-container">
        <div className="loading">Loading patient details...</div>
      </div>
    );
  }

  // Error or missing patient
  if (error || !patient) {
    return (
      <div className="patient-detail-container">
        <div className="error">
          Error loading patient: {error || 'Patient not found'}
        </div>
        <button onClick={onBack} className="back-btn">
          Back to List
        </button>
      </div>
    );
  }

  /**
   * Returns the appropriate CSS class for record type badges.
   */
  const getRecordTypeClass = (type = '') => {
    const t = type.toLowerCase();
    if (t.includes('lab')) return 'lab';
    if (t === 'treatment') return 'treatment';
    return 'diagnostic';
  };

  /**
   * Returns the CSS class for record verification status.
   */
  const getStatusClass = (status = '') => {
    return status?.toLowerCase() === 'verified' ? 'verified' : 'pending';
  };

  /**
   * Safely formats record dates for UI display.
   */
  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return isNaN(d.getTime()) ? 'N/A' : d.toLocaleString();
  };

  return (
    <div className="patient-detail-container">
      <div className="patient-detail-header">
        <button onClick={onBack} className="back-btn">
          ← Back to List
        </button>
      </div>

      <div className="patient-detail-content">
        {/* ---------------- Patient Info Section ---------------- */}
        <div className="patient-info-section">
          <h2>Patient Information</h2>

          <div className="patient-info-grid">
            <div className="info-item">
              <span className="info-label">Name</span>
              <span className="info-value">{patient.name || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{patient.email || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Date of Birth</span>
              <span className="info-value">{patient.dateOfBirth || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Gender</span>
              <span className="info-value">{patient.gender || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{patient.phone || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Address</span>
              <span className="info-value">{patient.address || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Wallet Address</span>
              <span className="info-value wallet">
                {patient.walletAddress || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* ---------------- Medical Records Section ---------------- */}
        <div className="patient-records-section">
          <h2>Medical Records ({records.length})</h2>

          {records.length === 0 ? (
            <div className="placeholder">
              <p>No medical records found for this patient.</p>
            </div>
          ) : (
            <div className="records-list">
              {records.map((record) => (
                <div
                  key={record.id || record.blockchainHash}
                  className="record-card"
                >
                  <div className="record-header">
                    <div>
                      <div className="record-title">
                        {record.title || 'Untitled Record'}
                      </div>
                      <div
                        className={`record-type ${getRecordTypeClass(
                          record.type
                        )}`}
                      >
                        {record.type || 'Record'}
                      </div>
                    </div>

                    <div
                      className={`record-status ${getStatusClass(
                        record.status
                      )}`}
                    >
                      {record.status || 'unknown'}
                    </div>
                  </div>

                  <div className="record-description">
                    {record.description || 'No description available.'}
                  </div>

                  <div className="record-meta">
                    <div className="record-meta-item">
                      <span>Date:</span>
                      {formatDate(record.date)}
                    </div>

                    <div className="record-meta-item">
                      <span>Doctor:</span>
                      {record.doctor || 'N/A'}
                    </div>

                    <div className="record-meta-item">
                      <span>Hospital:</span>
                      {record.hospital || 'N/A'}
                    </div>

                    {record.blockchainHash && (
                      <div className="record-meta-item">
                        <span>Blockchain Hash:</span>
                        <code>{record.blockchainHash}</code>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;
