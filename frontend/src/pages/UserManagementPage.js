import React, { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import userService from '../services/userService';
import UserCard from '../components/UserCard';
import UserModal from '../components/UserModal';

const UserManagementPage = () => {
  const { user: currentUser, token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [filterRole, setFilterRole] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const manageableRoles = roles.filter((role) => role === 'LIBRARIAN' || role === 'USER');

  const loadRoles = async () => {
    try {
      const fetchedRoles = await userService.getRoles(token);
      setRoles(fetchedRoles || []);
    } catch (err) {
      console.error('Failed to load role list', err);
    }
  };

  const loadUsers = async (role = filterRole) => {
    try {
      setLoading(true);
      setError('');
      const data = await userService.getUsers(role, token);
      setUsers(data || []);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load users.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadRoles();
    }
  }, [token]);

  useEffect(() => {
    if (currentUser && token) {
      loadUsers(filterRole);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterRole, currentUser, token]);

  const handleOpenModal = (user) => {
    setEditingUser(user || null);
    setIsModalOpen(true);
  };

  const handleSaveUser = async (formData) => {
    try {
      setError('');
      if (editingUser) {
        await userService.updateUser(editingUser.id, formData, token);
      } else {
        await userService.createUser(formData, token);
      }
      setIsModalOpen(false);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      const message = err.response?.data?.message || `Failed to ${editingUser ? 'update' : 'create'} user.`;
      setError(message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }
    try {
      setError('');
      await userService.deleteUser(id, token);
      await loadUsers();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete user.';
      setError(message);
    }
  };

  return (
    <div className="page-container">
      <div className="header">
        <div className="container">
          <h1>👤 User Management</h1>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        <div className="actions-bar">
          <div className="search-box">
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
              <option value="ALL">All Roles</option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {renderRole(role)}
                </option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => handleOpenModal(null)}>
            ➕ New User
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <h3>No users found</h3>
            <p>Click “New User” to create librarians or readers.</p>
          </div>
        ) : (
          <div className="users-grid">
            {users.map((userItem) => (
              <UserCard
                key={userItem.id}
                user={userItem}
                onEdit={handleOpenModal}
                onDelete={handleDeleteUser}
              />
            ))}
          </div>
        )}

        <UserModal
          isOpen={isModalOpen}
          user={editingUser}
          roles={manageableRoles}
          onSave={handleSaveUser}
          onClose={() => {
            setIsModalOpen(false);
            setEditingUser(null);
          }}
        />
      </div>
    </div>
  );
};

const renderRole = (role) => {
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

export default UserManagementPage;
