import React, { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import borrowRequestService from '../services/borrowRequestService';

const statusOptions = [
  { value: 'ALL', label: 'All Pending' },
  { value: 'PENDING_BORROW', label: 'Borrow Pending' },
  { value: 'PENDING_RETURN', label: 'Return Pending' },
  { value: 'PENDING_EXTEND', label: 'Extension Pending' },
  { value: 'ALL_RECORDS', label: 'All Records' }
];

const BorrowApprovalPage = () => {
  const { token } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = async (status = statusFilter) => {
    try {
      setLoading(true);
      setError('');
      const queryStatus = status === 'ALL' || status === 'ALL_RECORDS' ? undefined : status;
      const data = await borrowRequestService.getAllRequests(token, queryStatus);
      let result;
      if (status === 'ALL_RECORDS') {
        result = data || [];
      } else {
        const actionable = (data || []).filter((req) => req.actionable);
        result = status === 'ALL' ? actionable : actionable.filter((req) => req.status === status);
      }
      setRequests(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadRequests(statusFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, statusFilter]);

  const handleDecision = async (id, approve) => {
    try {
      setError('');
      if (approve) {
        await borrowRequestService.approveRequest(id, token);
      } else {
        await borrowRequestService.rejectRequest(id, token);
      }
      await loadRequests(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process request.');
    }
  };

  return (
    <div className="page-container">
      <div className="header">
        <div className="container">
          <h1>📋 Borrow & Return Approvals</h1>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        <div className="actions-bar">
          <div className="search-box">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <h3>No requests yet</h3>
            <p>Reader submissions will appear here.</p>
          </div>
        ) : (
          <div className="requests-table">
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Book</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Note</th>
                  <th>Submitted At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.userName}</td>
                    <td>{request.bookTitle}</td>
                    <td>{renderType(request.requestType)}</td>
                    <td>{request.quantity}</td>
                    <td>{renderStatus(request)}</td>
                    <td>{request.dueDate ? formatDate(request.dueDate) : '-'}</td>
                    <td>{request.note || '-'}</td>
                    <td>{formatDateTime(request.createdAt)}</td>
                    <td>
                      {request.actionable ? (
                        <div className="table-actions">
                          <button className="btn btn-success" onClick={() => handleDecision(request.id, true)}>
                            Approve
                          </button>
                          <button className="btn btn-danger" onClick={() => handleDecision(request.id, false)}>
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span>{renderOperationText(request)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const renderStatus = (request) => {
  const status = request.cycleStatus || request.status;
  switch (status) {
    case 'RETURNED':
      return 'Returned';
    case 'EXTENDED':
      return 'Extended';
    case 'PENDING_BORROW':
      return 'Borrow Approval Pending';
    case 'BORROWED':
      return 'Borrowed';
    case 'PENDING_RETURN':
      return 'Return Approval Pending';
    case 'PENDING_EXTEND':
      return 'Extension Approval Pending';
    case 'REJECTED':
      return 'Rejected';
    default:
      return status;
  }
};

const renderOperationText = (request) => {
  const { requestType, processedByName, status } = request;
  const cycle = request.cycleStatus || status;
  const labelMap = {
    BORROW: 'borrow',
    RETURN: 'return',
    EXTEND: 'extension'
  };
  const actionLabel = labelMap[requestType] || 'request';

  if (status === 'BORROWED' || status === 'EXTENDED' || status === 'RETURNED') {
    return `Approved ${actionLabel}${processedByName ? ` (${processedByName})` : ''}`;
  }
  if (status === 'REJECTED') {
    return `Rejected ${actionLabel}${processedByName ? ` (${processedByName})` : ''}`;
  }
  if (request.actionable || cycle === 'PENDING_RETURN' || cycle === 'PENDING_EXTEND' || cycle === 'PENDING_BORROW') {
    return `${actionLabel.charAt(0).toUpperCase() + actionLabel.slice(1)} in review`;
  }
  return `${actionLabel.charAt(0).toUpperCase() + actionLabel.slice(1)} in review`;
};

const renderType = (type) => {
  switch (type) {
    case 'BORROW':
      return 'Borrow';
    case 'RETURN':
      return 'Return';
    case 'EXTEND':
      return 'Extension';
    default:
      return type;
  }
};

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-US');
};

const formatDateTime = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString('en-US');
};

export default BorrowApprovalPage;
