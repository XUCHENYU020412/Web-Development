import React from 'react';
import UserForm from './UserForm';

const UserModal = ({ isOpen, user, roles, onSave, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{user ? 'Edit User' : 'Add User'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <UserForm
          user={user}
          roles={roles}
          onSave={onSave}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};

export default UserModal;

