import { useState, useEffect } from 'react';
import './PatientList.css';
import { apiService } from '../services/apiService';
import { PAGE_LIMIT } from '../constants';

const PatientList = ({ onSelectPatient }) => {
  // Local UI state
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search + pagination state
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  /**
   * Fetch paginated patients from the API.
   * This function is reused by multiple effects, so abstracting it keeps UI logic clean.
   */
  const fetchPatients = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiService.getPatients(
        Number(currentPage),
        PAGE_LIMIT,
        debouncedSearchTerm
      );

      setPatients(data.patients || []);
      setPagination(data.pagination || null);
    } catch (err) {
      // Standardized error fallback
      setError(
        err?.response?.data?.error || err.message || 'Failed to fetch patients'
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Trigger data load when:
   * - page changes
   * - debounced search term changes
   *
   * Using debouncedSearchTerm avoids excessive network calls while typing.
   */
  useEffect(() => {
    fetchPatients();
  }, [currentPage, debouncedSearchTerm]);

  /**
   * Debounce the search term.
   * User typing triggers this effect; the fetch only occurs after 500ms of inactivity.
   */
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  /**
   * Update controlled search input.
   * Reset to first page to avoid invalid page-index states.
   */
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Convenient destructuring of pagination metadata
  const { page, totalPages, total } = pagination || {};

  // Loading + error UI early return patterns avoid deeply nested JSX.
  if (loading) {
    return (
      <div className="patient-list-container">
        <div className="loading">Loading patients...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-list-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="patient-list-container">
      {/* Header: title + live search input */}
      <div className="patient-list-header">
        <h2>Patients</h2>
        <input
          type="text"
          placeholder="Search patients..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      {/* List of patients rendered as cards */}
      <div className="patient-list">
        {patients.length === 0 ? (
          <div className="placeholder">No patients found.</div>
        ) : (
          patients.map((patient) => (
            <div
              key={patient.id}
              className="patient-card"
              onClick={() => onSelectPatient(patient.id)}
            >
              <div className="patient-card-header">
                <div>
                  <div className="patient-name">{patient.name}</div>
                  <div className="patient-id">ID: {patient.patientId}</div>
                </div>
              </div>

              <div className="patient-info">
                <div className="patient-info-item">Email: {patient.email}</div>
                <div className="patient-info-item">
                  DOB: {patient.dateOfBirth}
                </div>
                <div className="patient-info-item">
                  Gender: {patient.gender}
                </div>
              </div>

              <div className="patient-wallet">
                Wallet: {patient.walletAddress}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination controls — only shown when applicable */}
      {pagination && totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span className="pagination-info">
            Page {page} of {totalPages} ({total} total)
          </span>

          <button
            onClick={() =>
              setCurrentPage((prev) =>
                totalPages ? Math.min(prev + 1, totalPages) : prev
              )
            }
            disabled={currentPage >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PatientList;
