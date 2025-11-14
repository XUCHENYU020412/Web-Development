import React from 'react';

const UserCard = ({ user, onEdit, onDelete }) => {
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      <div className="user-info"><strong>Email: </strong>{user.email}</div>
      <div className="user-info"><strong>Role: </strong>{roleLabel(user.role)}</div>
      <div className="user-info"><strong>Created: </strong>{formatDate(user.createdAt)}</div>
      <div className="user-info"><strong>Updated: </strong>{formatDate(user.updatedAt)}</div>
      {!isAdmin && (
        <div className="user-actions">
          <button className="btn btn-secondary" onClick={() => onEdit(user)}>Edit</button>
          <button className="btn btn-danger" onClick={() => onDelete(user.id)}>Delete</button>
        </div>
      )}
      {isAdmin && <div className="user-tip">System administrators cannot be modified here.</div>}
    </div>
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

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return date.toLocaleString('zh-CN');
};

export default UserCard;

