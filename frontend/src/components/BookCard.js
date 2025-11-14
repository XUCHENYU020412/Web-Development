import React from 'react';

const BookCard = ({ book, onEdit, onDelete, canManage = false, onBorrow, onReturn }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return dateString;
    }
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="book-card">
      <h3>{book.title}</h3>
      <div className="book-info">
        <strong>Author:</strong> {book.author}
      </div>
      {book.isbn && (
        <div className="book-info">
          <strong>ISBN:</strong> {book.isbn}
        </div>
      )}
      {book.publisher && (
        <div className="book-info">
          <strong>Publisher:</strong> {book.publisher}
        </div>
      )}
      {book.publishDate && (
        <div className="book-info">
          <strong>Published:</strong> {formatDate(book.publishDate)}
        </div>
      )}
      <div className="book-info">
        <strong>Stock:</strong> {book.inventory ?? 0}
      </div>
      <div className="book-info">
        <strong>Total Borrowed:</strong> {book.totalBorrowed ?? 0}
      </div>
      {canManage && (
        <div className="book-actions">
          <button className="btn btn-secondary" onClick={() => onEdit(book)}>
            Edit
          </button>
          <button className="btn btn-danger" onClick={() => onDelete(book.id)}>
            Delete
          </button>
        </div>
      )}
      {!canManage && (onBorrow || onReturn) && (
        <div className="book-actions">
          {onBorrow && (
            <button className="btn btn-primary" onClick={() => onBorrow(book)}>
              Request Borrow
            </button>
          )}
          {onReturn && (
            <button className="btn btn-secondary" onClick={() => onReturn(book)}>
              Request Return
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default BookCard;

