import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';
import { UserPlus } from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [successful, setSuccessful] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');
    setSuccessful(false);
    setLoading(true);

    try {
      const response = await authService.register(username, email, password);
      setMessage(response.data.message || 'Registration successful!');
      setSuccessful(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      const resMessage =
        (err.response && err.response.data && err.response.data.message) ||
        err.message ||
        err.toString();
      setMessage(resMessage);
      setSuccessful(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-container auth-box animate-fade-in">
        <div className="auth-header">
          <h1>Create an Account</h1>
          <p>Join our platform today.</p>
        </div>

        {message && (
          <div className={`alert ${successful ? 'alert-success' : 'alert-danger'}`} role="alert">
            {message}
            {successful && <div style={{marginTop: '0.5rem', fontSize: '0.8rem'}}>Redirecting to login...</div>}
          </div>
        )}

        {!successful && (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                className="form-control"
                id="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                className="form-control"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                className="form-control"
                id="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
              />
            </div>

            <div className="form-group" style={{ marginTop: '2rem' }}>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? (
                  <>Processing...</>
                ) : (
                  <>
                    <UserPlus size={20} style={{ marginRight: '8px' }} />
                    Sign Up
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <p className="text-center mt-4">
          <span className="text-muted">Already have an account?</span>{' '}
          <Link to="/login" className="text-primary">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
