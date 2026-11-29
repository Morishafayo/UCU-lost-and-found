import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import FormField from '../components/FormField';
import Alert from '../components/Alert';
import { CATEGORIES, LOCATIONS } from '../constants';

export default function ReportItems() {
  return <h1>Report Items</h1>;
}
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    type: params.get('type') === 'found' ? 'found' : 'lost',
    title: '', category: '', description: '', item_date: '', location: '', private_details: '',
  });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Title is required. Enter at least 3 characters.';
    if (!form.category) e.category = 'Choose a category.';
    if (form.description.trim().length < 10) e.description = 'Describe the item in at least 10 characters.';
    if (!form.item_date) e.item_date = 'Enter the date.';
    if (!form.location) e.location = 'Choose a campus location.';
    if (form.type === 'found' && !form.private_details.trim())
      e.private_details = 'Add identifying details that only the owner would know.';
    if (photo && photo.size > 2 * 1024 * 1024) e.photo = 'Photo is too large. Choose one under 2 MB.';
    return e;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setMessage('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (photo) data.append('photo', photo);
    setLoading(true);
    try {
      await api.post('/items', data);
      navigate('/my-reports', { state: { submitted: true } });
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      setMessage(err.response?.data?.message || 'Could not submit. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container narrow">
      <h1>Report an item</h1>
      <Alert>{message}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <fieldset className="field">
          <legend>Was the item lost or found?</legend>
          <label><input type="radio" name="type" value="lost" checked={form.type === 'lost'} onChange={onChange} /> I lost it</label>
          <label><input type="radio" name="type" value="found" checked={form.type === 'found'} onChange={onChange} /> I found it</label>
        </fieldset>

        <FormField id="title" name="title" label="Item title" value={form.title} onChange={onChange} error={errors.title} />

        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" name="category" value={form.category} onChange={onChange} aria-invalid={!!errors.category}>
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.category && <p className="error-text" role="alert">{errors.category}</p>}
        </div>

        <div className="field">
          <label htmlFor="description">Public description</label>
          <textarea id="description" name="description" rows="4" value={form.description} onChange={onChange}
            aria-invalid={!!errors.description} aria-describedby="desc-help" />
          <p id="desc-help" className="hint">Everyone can see this. Do not include details only the owner would know.</p>
          {errors.description && <p className="error-text" role="alert">{errors.description}</p>}
        </div>

        <FormField id="item_date" name="item_date" type="date" label="Date lost or found" value={form.item_date} onChange={onChange} error={errors.item_date} />

        <div className="field">
          <label htmlFor="location">Campus location</label>
          <select id="location" name="location" value={form.location} onChange={onChange} aria-invalid={!!errors.location}>
            <option value="">Choose a location</option>
            {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
          </select>
          {errors.location && <p className="error-text" role="alert">{errors.location}</p>}
        </div>

        {form.type === 'found' && (
          <div className="field">
            <label htmlFor="private_details">Private identifying details</label>
            <textarea id="private_details" name="private_details" rows="3" value={form.private_details} onChange={onChange}
              aria-invalid={!!errors.private_details} aria-describedby="priv-help" />
            <p id="priv-help" className="hint">Only you and the administrator can see this. Keep these details out of the public description and the photo.</p>
            {errors.private_details && <p className="error-text" role="alert">{errors.private_details}</p>}
          </div>
        )}

        <div className="field">
          <label htmlFor="photo">Photo (optional, JPG/PNG/WebP, max 2 MB)</label>
          <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files[0] || null)} />
          {errors.photo && <p className="error-text" role="alert">{errors.photo}</p>}
        </div>
        {user ? (
  <p>
    <Link to={user.role === 'admin' ? '/admin' : '/dashboard'}>Go to my Dashboard</Link>
  </p>
) : (
  <p>
    <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
  </p>
)}
        <button type="submit" className="btn" disabled={loading}>{loading ? 'Submitting...' : 'Submit report'}</button>
      </form>
    </main>
  );
}