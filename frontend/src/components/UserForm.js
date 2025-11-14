import React, { useEffect, useState } from 'react';

const UserForm = ({ user, onSave, onCancel, roles }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: roles && roles.length > 0 ? roles[0] : 'LIBRARIAN'
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        role: user.role || (roles && roles[0]) || 'LIBRARIAN'
      });
    }
  }, [user, roles]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="name">Name <span style={{ color: 'red' }}>*</span></label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email <span style={{ color: 'red' }}>*</span></label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={!!user && user.role === 'ADMIN'}
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password {user ? '(leave blank to keep current)' : <span style={{ color: 'red' }}>*</span>}</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder={user ? 'Leave blank to keep current password' : ''}
          required={!user}
        />
      </div>

      <div className="form-group">
        <label htmlFor="role">Role <span style={{ color: 'red' }}>*</span></label>
        <select
          id="role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          required
          disabled={!!user && user.role === 'ADMIN'}
        >
          {(roles || ['LIBRARIAN', 'USER']).map((roleOption) => (
            <option key={roleOption} value={roleOption}>
              {roleLabel(roleOption)}
            </option>
          ))}
        </select>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {user ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

const roleLabel = (role) => {
  switch (role) {
    case 'ADMIN':
      return 'System Administrator';
    case 'LIBRARIAN':
      return 'Librarian';
    case 'USER':
      return 'Reader';
    default:
      return role;
  }
};

export default UserForm;

