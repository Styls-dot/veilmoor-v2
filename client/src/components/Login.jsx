import React, { useState } from 'react';

export default function Login({ onLogin, onSwitchToRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin(username, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <h1 className="game-title">VEILMOOR</h1>
          <p className="game-subtitle">The Shrouded Kingdom</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <h2>Enter the Realm</h2>
          {error && <div className="auth-error">{error}</div>}
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Your adventurer name"
              autoComplete="username"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Secret passphrase"
              autoComplete="current-password"
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Entering...' : 'Login'}
          </button>
          <p className="auth-switch">
            New to Veilmoor?{' '}
            <button type="button" className="btn-link" onClick={onSwitchToRegister}>
              Create account
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
