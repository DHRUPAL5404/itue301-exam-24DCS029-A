import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { loginUser, registerUser } from '../services/api';

const LoginPage = () => {
  const { token, role, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (token) {
      navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    }
  }, [token, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await loginUser({ email, password });
        if (!res.ok) {
          setError(res.data?.message || 'Login failed. Please check your credentials.');
          return;
        }
        login(res.data.token, res.data.customer);
        navigate(res.data.customer.role === 'agent' ? '/agent' : '/my-parcels', {
          replace: true,
        });
      } else {
        const res = await registerUser({ name, email, phone, password });
        if (!res.ok) {
          setError(res.data?.message || 'Registration failed. Please check your details.');
          return;
        }
        setSuccessMsg('Account created successfully. You can now log in.');
        setMode('login');
        setPassword('');
      }
    } catch {
      setError('Network error while connecting to SwiftParcel server.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  return (
    <section className="auth-layout">
      <div className="auth-hero">
        <span className="hero-eyebrow">SwiftParcel Logistics Platform</span>
        <h1>Fast, Transparent Courier Booking &amp; Live Tracking</h1>
        <p>
          Book standard or express shipments from operational hubs, estimate charges instantly,
          and track every delivery stage in real time.
        </p>
        <div className="hero-highlights">
          <div className="highlight-item">
            <strong>Dynamic Pricing</strong>
            <span>Instant rupee calculation for Standard and Express tiers</span>
          </div>
          <div className="highlight-item">
            <strong>Role-Based Access</strong>
            <span>Dedicated Customer Booking Portal and Agent Operations Desk</span>
          </div>
        </div>
      </div>

      <div className="card auth-card">
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => switchMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        <h2 className="card-title">
          {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create a Customer Account'}
        </h2>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone number"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
              required
              minLength={mode === 'register' ? 6 : undefined}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Customer Account'}
          </button>
        </form>
      </div>
    </section>
  );
};

export default LoginPage;
