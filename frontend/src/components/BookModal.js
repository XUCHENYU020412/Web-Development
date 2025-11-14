import React from 'react';
import BookForm from './BookForm';

const BookModal = ({ isOpen, book, onSave, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{book ? 'Edit Book' : 'Add Book'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <BookForm
          book={book}
          onSubmit={onSave}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};

export default BookModal;


