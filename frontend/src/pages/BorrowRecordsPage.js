import React, { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import borrowRequestService from '../services/borrowRequestService';
import bookService from '../services/bookService';
import BorrowRequestModal from '../components/BorrowRequestModal';

const renderStatus = (cycleStatus, extended) => {
  switch (cycleStatus) {
    case 'PENDING_BORROW':
      return 'Borrow request submitted';
    case 'BORROWED':
      return 'Borrowed';
    case 'PENDING_EXTEND':
      return 'Extension request submitted';
    case 'EXTENDED':
      return extended ? 'Extended' : 'Extended';
    case 'PENDING_RETURN':
      return 'Return request submitted';
    case 'RETURNED':
      return 'Returned';
    case 'REJECTED':
      return 'Rejected';
    default:
      return cycleStatus || '-';
  }
};

const BorrowRecordsPage = () => {
  const { token } = useContext(AuthContext);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalBook, setModalBook] = useState(null);

  const loadRecords = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError('');
      const data = await borrowRequestService.getBorrowRecords(token);
      setRecords(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load borrow records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleBorrowAgain = async (record) => {
    try {
      const book = await bookService.getBookById(record.bookId);
      setModalBook(book);
      setModalOpen(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch book details.');
    }
  };

  const handleSubmitBorrow = async (payload) => {
    try {
      setError('');
      setSuccess('');
      await borrowRequestService.createRequest(payload, token);
      setModalOpen(false);
      setModalBook(null);
      setSuccess('Borrow request submitted. Waiting for approval.');
      await loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit borrow request.');
    }
  };

  const handleReturn = async (record) => {
    if (!window.confirm(`Submit a return request for “${record.bookTitle}”?`)) {
      return;
    }
    try {
      setError('');
      setSuccess('');
      await borrowRequestService.createRequest(
        {
          requestType: 'RETURN',
          relatedRequestId: record.id,
          bookId: record.bookId
        },
        token
      );
      setSuccess('Return request submitted. Waiting for approval.');
      await loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit return request.');
    }
  };

  const handleExtend = async (record) => {
    if (!window.confirm(`Submit an extension request for “${record.bookTitle}”?`)) {
      return;
    }
    try {
      setError('');
      setSuccess('');
      await borrowRequestService.createRequest(
        {
          requestType: 'EXTEND',
          relatedRequestId: record.id,
          bookId: record.bookId
        },
        token
      );
      setSuccess('Extension request submitted. Waiting for approval.');
      await loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit extension request.');
    }
  };

  const renderActions = (record) => {
    const cycleStatus = record.cycleStatus || record.status;
    if (cycleStatus === 'PENDING_BORROW' || cycleStatus === 'PENDING_RETURN' || cycleStatus === 'PENDING_EXTEND') {
      return 'In review';
    }
    if (cycleStatus === 'BORROWED') {
      return (
        <div className="table-actions">
          <button className="btn btn-secondary" onClick={() => handleReturn(record)}>
            Request Return
          </button>
          {!record.extended && (
            <button className="btn btn-primary" onClick={() => handleExtend(record)}>
              Request Extension
            </button>
          )}
        </div>
      );
    }
    if (cycleStatus === 'EXTENDED') {
      return (
        <div className="table-actions">
          <button className="btn btn-secondary" onClick={() => handleReturn(record)}>
            Request Return
          </button>
        </div>
      );
    }
    if (cycleStatus === 'RETURNED' || cycleStatus === 'REJECTED') {
      return (
        <button className="btn btn-primary" onClick={() => handleBorrowAgain(record)}>
          Borrow Again
        </button>
      );
    }
    return '-';
  };

  return (
    <div className="page-container">
      <div className="header">
        <div className="container">
          <h1>📚 Borrowing History</h1>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        {loading ? (
          <div className="loading">Loading...</div>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <h3>No borrowing history yet</h3>
            <p>Borrow a book to start building your history.</p>
          </div>
        ) : (
          <div className="requests-table">
            <table>
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Status</th>
                  <th>Borrowed At</th>
                  <th>Due Date</th>
                  <th>Note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.bookTitle}</td>
                    <td>{renderStatus(record.cycleStatus || record.status, record.extended)}</td>
                    <td>{formatDateTime(record.createdAt)}</td>
                    <td>{record.dueDate ? formatDate(record.dueDate) : '-'}</td>
                    <td>{record.note || '-'}</td>
                    <td>{renderActions(record)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && modalBook && (
        <BorrowRequestModal
          isOpen={modalOpen}
          book={modalBook}
          type="BORROW"
          onSubmit={(payload) => handleSubmitBorrow({ ...payload })}
          onClose={() => {
            setModalOpen(false);
            setModalBook(null);
          }}
        />
      )}
    </div>
  );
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

export default BorrowRecordsPage;
