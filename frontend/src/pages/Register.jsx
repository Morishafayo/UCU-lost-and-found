import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/Axios';
import Field from '../Components/Field';
import Notice from '../Components/Notice';
import { errorMessage } from '../utils';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const toggleButton = (
    <button
      type="button"
      className="toggle-btn"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
    >
      {showPassword ? '🙈' : '👁️'}
    </button>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const found = {};
    if (form.name.trim().length < 2) found.name = 'Enter your full name.';
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      found.email = 'Enter a valid email address, for example name@ucu.ac.ug.';
    }
    if (form.password.length < 6) {
      found.password = 'Use a password of at least 6 characters.';
    }
    if (form.confirm !== form.password) {
      found.confirm = 'The two passwords must match.';
    }

    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await api.post('/auth/register', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setMessage(errorMessage(err, 'Could not create your account.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h1>Create an account</h1>
      <Notice>{message}</Notice>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Full name" error={errors.name}>
          <input
            name="name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
          />
        </Field>

        <Field id="email" label="Email" error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
          />
        </Field>

        <Field
          id="password"
          label="Password"
          hint="At least 6 characters."
          error={errors.password}
        >
          <div className="password-field">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
            />
            {toggleButton}
          </div>
        </Field>

        <Field id="confirm" label="Confirm password" error={errors.confirm}>
          <div className="password-field">
            <input
              name="confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.confirm}
              onChange={handleChange}
            />
            {toggleButton}
          </div>
        </Field>

        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}