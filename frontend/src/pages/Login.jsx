import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/Axios';
import { useAuth } from '../context/AuthContext';
import Field from '../Components/Field';
import Notice from '../Components/Notice';
import { errorMessage, homeFor } from '../utils';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already logged in: go straight to your own page
  if (user) return <Navigate to={homeFor(user)} replace />;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const found = {};
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      found.email = 'Enter a valid email address, for example name@ucu.ac.ug.';
    }
    if (!form.password) found.password = 'Enter your password.';

    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: form.email.trim(),
        password: form.password,
      });
      login(data);
      navigate(homeFor(data.user), { replace: true });
    } catch (err) {
      setMessage(errorMessage(err, 'Incorrect email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h1>Log in</h1>

      {location.state?.registered && (
        <Notice type="success">
          Your account was created. Log in to continue.
        </Notice>
      )}
      <Notice>{message}</Notice>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field id="email" label="Email" error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
          />
        </Field>

        <Field id="password" label="Password" error={errors.password}>
          <div className="password-field">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
            />
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
        </Field>

        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}