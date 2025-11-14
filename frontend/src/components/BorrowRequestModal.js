import React, { useEffect, useState } from 'react';

const BorrowRequestModal = ({ isOpen, book, type, onSubmit, onClose, relatedRequestId }) => {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setNote('');
    }
  }, [isOpen]);

  if (!isOpen || !book) return null;

  const title = type === 'BORROW' ? 'Borrow Request' : 'Return Request';

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      bookId: book.id,
      requestType: type,
      quantity: type === 'BORROW' ? (Number(quantity) || 1) : book.quantity || 1,
      note,
      relatedRequestId
    });
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Book</label>
            <div>{book.title}</div>
          </div>
          {type === 'BORROW' && (
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          )}
          <div className="form-group">
            <label>Note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BorrowRequestModal;
