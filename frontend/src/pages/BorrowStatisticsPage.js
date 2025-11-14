import React, { useContext, useEffect, useMemo, useState } from 'react';
import AuthContext from '../context/AuthContext';
import bookService from '../services/bookService';

const BorrowStatisticsPage = () => {
  const { token } = useContext(AuthContext);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await bookService.getTopBorrowed(token);
      setBooks(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load borrowing statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadStats();
    }
  }, [token]);

  const totalBorrowed = useMemo(() => {
    return books.reduce((acc, book) => acc + (book.totalBorrowed || 0), 0);
  }, [books]);

  return (
    <div className="page-container">
      <div className="header">
        <div className="container">
          <h1>📊 Borrowing Statistics</h1>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        {loading ? (
          <div className="loading">Loading...</div>
        ) : books.length === 0 ? (
          <div className="empty-state">
            <h3>No data yet</h3>
            <p>Borrowing activity will appear here once available.</p>
          </div>
        ) : (
          <div className="requests-table">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Book</th>
                  <th>Author</th>
                  <th>ISBN</th>
                  <th>Stock</th>
                  <th>Total Borrows</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book, index) => (
                  <tr key={book.id}>
                    <td>{index + 1}</td>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.isbn}</td>
                    <td>{book.inventory ?? 0}</td>
                    <td>{book.totalBorrowed ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="stats-summary">
              Total borrows: {totalBorrowed}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BorrowStatisticsPage;
