import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  name: '',
  email: '',
  password: '',
  skillLevel: 'Beginner',
  terms: false,
};

export default function Register() {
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
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          skillLevel: form.skillLevel,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create account.');
      }

      setAuth(data);
      setMessage('Account created successfully.');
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
          <span className="badge badge-warning">Join the club</span>
          <h1>Create your account</h1>
          <p>Reserve courts, track upcoming sessions, and keep your player profile close.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field-group">
            <span>Full name</span>
            <input
              className="input-control"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Alex Rivera"
              autoComplete="name"
              required
            />
          </label>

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <label className="field-group">
            <span>Skill level</span>
            <select
              className="input-control"
              name="skillLevel"
              value={form.skillLevel}
              onChange={handleChange}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>Competitive</option>
            </select>
          </label>

          <label className="check-row">
            <input
              type="checkbox"
              name="terms"
              checked={form.terms}
              onChange={handleChange}
              required
            />
            <span>I agree to receive booking updates and court reminders.</span>
          </label>

          <button className="btn btn-primary auth-submit" type="submit">
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>

          {error && <p className="auth-message auth-error">{error}</p>}
          {message && <p className="auth-message">{message}</p>}
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </section>
  );
}
