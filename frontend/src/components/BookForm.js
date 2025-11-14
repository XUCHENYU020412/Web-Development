import React, { useState, useEffect } from 'react';

const BOOK_STATUS_OPTIONS = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'BORROWED', label: 'Borrowed' }
];

const BookForm = ({ book, onSubmit, onCancel }) => {
  const [formValues, setFormValues] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    publishDate: '',
    status: 'AVAILABLE',
    inventory: 1,
    totalBorrowed: 0
  });

  useEffect(() => {
    if (book) {
      setFormValues({
        ...book,
        status: book.status || 'AVAILABLE',
        publishDate: book.publishDate ? book.publishDate.slice(0, 10) : '',
        inventory: book.inventory ?? 1,
        totalBorrowed: book.totalBorrowed ?? 0
      });
    }
  }, [book]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formValues,
      inventory: Number(formValues.inventory) || 0,
      totalBorrowed: book ? formValues.totalBorrowed : 0
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="title">Title <span style={{ color: 'red' }}>*</span></label>
        <input
          type="text"
          id="title"
          name="title"
          value={formValues.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="author">Author <span style={{ color: 'red' }}>*</span></label>
        <input
          type="text"
          id="author"
          name="author"
          value={formValues.author}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="isbn">ISBN</label>
        <input
          type="text"
          id="isbn"
          name="isbn"
          value={formValues.isbn}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="publisher">Publisher</label>
        <input
          type="text"
          id="publisher"
          name="publisher"
          value={formValues.publisher}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="publishDate">Published Date</label>
        <input
          type="date"
          id="publishDate"
          name="publishDate"
          value={formValues.publishDate}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="status">Status</label>
        <select
          id="status"
          name="status"
          value={formValues.status}
          onChange={handleChange}
        >
          <option value="AVAILABLE">Available</option>
          <option value="BORROWED">Borrowed</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="inventory">Inventory</label>
        <input
          type="number"
          id="inventory"
          name="inventory"
          min="0"
          value={formValues.inventory}
          onChange={handleChange}
        />
      </div>

      {book && (
        <div className="form-group">
          <label>Total Borrows</label>
          <div>{formValues.totalBorrowed ?? 0}</div>
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {book ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

export default BookForm;


