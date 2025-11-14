import React, { useContext, useEffect, useMemo, useState } from 'react';
import bookService from '../services/bookService';
import borrowRequestService from '../services/borrowRequestService';
import BorrowRequestModal from '../components/BorrowRequestModal';
import BookCard from '../components/BookCard';
import BookModal from '../components/BookModal';
import AuthContext from '../context/AuthContext';

const BookManagementPage = () => {
  const { user, token } = useContext(AuthContext);
  const isLibrarian = user && user.role === 'LIBRARIAN';
  const isUser = user && user.role === 'USER';
  const canManage = isLibrarian;

  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestType, setRequestType] = useState('BORROW');
  const [requestBook, setRequestBook] = useState(null);
  const [success, setSuccess] = useState('');

  const filteredBooks = useMemo(() => {
    if (!searchTerm.trim()) {
      return books;
    }
    return books.filter((book) => {
      const keyword = searchTerm.toLowerCase();
      return (
        book.title?.toLowerCase().includes(keyword) ||
        book.author?.toLowerCase().includes(keyword) ||
        book.isbn?.toLowerCase().includes(keyword) ||
        book.publisher?.toLowerCase().includes(keyword)
      );
    });
  }, [books, searchTerm]);

  const loadBooks = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await bookService.getAllBooks();
      setBooks(data || []);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load books.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleAddBook = () => {
    setEditingBook(null);
    setIsModalOpen(true);
  };

  const handleEditBook = (book) => {
    setEditingBook(book);
    setIsModalOpen(true);
  };

  const handleSaveBook = async (bookData) => {
    try {
      setError('');
      if (editingBook) {
        await bookService.updateBook(editingBook.id, bookData, token);
      } else {
        await bookService.createBook(bookData, token);
      }
      setIsModalOpen(false);
      setEditingBook(null);
      await loadBooks();
    } catch (err) {
      const message = err.response?.data?.message || `Failed to ${editingBook ? 'update' : 'create'} book.`;
      setError(message);
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return;
    }
    try {
      setError('');
      await bookService.deleteBook(id, token);
      await loadBooks();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete book.';
      setError(message);
    }
  };

  const handleOpenRequest = (book, type) => {
    setRequestBook(book);
    setRequestType(type);
    setRequestModalOpen(true);
  };

  const handleSubmitRequest = async (payload) => {
    try {
      setError('');
      setSuccess('');
      await borrowRequestService.createRequest(payload, token);
      setRequestModalOpen(false);
      setRequestBook(null);
      setSuccess('Request submitted successfully. Waiting for librarian approval.');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit request.';
      setError(message);
    }
  };

  return (
    <div className="page-container">
      <div className="header">
        <div className="container">
          <h1>{canManage ? '📚 Book Management' : '📚 Book Finder'}</h1>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        {!canManage && isUser && (
          <div className="info">You are signed in as a reader. Submit borrow or return requests from here.</div>
        )}

        <div className="actions-bar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search books (title, author, ISBN, publisher)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {canManage && (
            <button className="btn btn-primary" onClick={handleAddBook}>
              ➕ Add Book
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="empty-state">
            <h3>{searchTerm ? 'No matching books found' : 'No books available'}</h3>
            <p>{searchTerm ? 'Try searching with different keywords.' : canManage ? 'Click "Add Book" to create one.' : 'Please wait for a librarian to add books.'}</p>
          </div>
        ) : (
          <div className="books-grid">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                canManage={canManage}
                onEdit={handleEditBook}
                onDelete={handleDeleteBook}
                onBorrow={isUser ? (b) => handleOpenRequest(b, 'BORROW') : undefined}
              />
            ))}
          </div>
        )}

        {canManage && (
          <BookModal
            isOpen={isModalOpen}
            book={editingBook}
            onSave={handleSaveBook}
            onClose={() => {
              setIsModalOpen(false);
              setEditingBook(null);
            }}
          />
        )}

        {isUser && (
          <BorrowRequestModal
            isOpen={requestModalOpen}
            book={requestBook}
            type={requestType}
            onSubmit={handleSubmitRequest}
            onClose={() => {
              setRequestModalOpen(false);
              setRequestBook(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default BookManagementPage;
