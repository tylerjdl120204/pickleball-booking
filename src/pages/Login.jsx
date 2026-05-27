import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  email: '',
  password: '',
  remember: true,
};

export default function Login() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to log in.');
      }

      setAuth(data);
      setMessage('Logged in successfully.');
      navigate('/bookings');
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-shell page-enter">
      <div className="auth-panel glass-strong">
        <div className="auth-copy">
          <span className="badge badge-success">Welcome back</span>
          <h1>Log in to PicklePlay</h1>
          <p>Manage bookings, save favorite courts, and get back on court faster.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field-group">
            <span>Email</span>
            <input
              className="input-control"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="field-group">
            <span>Password</span>
            <input
              className="input-control"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              minLength={8}
              required
            />
          </label>

          <div className="auth-row">
            <label className="check-row">
              <input
                type="checkbox"
                name="remember"
                checked={form.remember}
                onChange={handleChange}
              />
              <span>Remember me</span>
            </label>
            <a href="#reset">Forgot password?</a>
          </div>

          <button className="btn btn-primary auth-submit" type="submit">
            {isSubmitting ? 'Logging In...' : 'Log In'}
          </button>

          {error && <p className="auth-message auth-error">{error}</p>}
          {message && <p className="auth-message">{message}</p>}
        </form>

        <p className="auth-switch">
          New to PicklePlay? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
}
