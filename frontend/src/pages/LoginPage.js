import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import AuthContext from '../context/AuthContext';

const roleOptions = [
  { value: 'ADMIN', label: 'System Administrator' },
  { value: 'LIBRARIAN', label: 'Librarian' },
  { value: 'USER', label: 'Reader' }
];

const LoginPage = () => {
  const navigate = useNavigate();
  const { setAuthInfo } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'USER'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authService.login(formData);
      const payload = { user: response.user, token: response.token };
      localStorage.setItem('authInfo', JSON.stringify(payload));
      setAuthInfo(payload);
      const targetPath = response.user.role === 'ADMIN' ? '/users' : '/books';
      navigate(targetPath);
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again later.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Sign In</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Role</label>
            <div className="role-options">
              {roleOptions.map((role) => (
                <label key={role.value} className="role-option">
                  <input
                    type="radio"
                    name="role"
                    value={role.value}
                    checked={formData.role === role.value}
                    onChange={handleChange}
                  />
                  {role.label}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <span>Don’t have an account?</span>
          <Link to="/register">Register as a reader</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
