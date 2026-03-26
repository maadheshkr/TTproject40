import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      const resMessage =
        (err.response && err.response.data && err.response.data.message) ||
        err.message ||
        err.toString();
      setError('Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-container auth-box animate-fade-in">
        <div className="auth-header">
          <h1>Welcome Back</h1>
          <p>Sign in to continue your secure session.</p>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              className="form-control"
              id="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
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
              placeholder="Enter your password"
            />
          </div>

          <div className="form-group" style={{ marginTop: '2rem' }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? (
                <>Loading...</>
              ) : (
                <>
                  <LogIn size={20} style={{ marginRight: '8px' }} />
                  Sign In
                </>
              )}
            </button>
          </div>
        </form>

        <p className="text-center mt-4">
          <span className="text-muted">Don't have an account?</span>{' '}
          <Link to="/register" className="text-primary">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
