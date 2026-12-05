import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../api/Axios';
import { useAuth } from '../context/AuthContext';
import Field from '../Components/Field';
import Notice from '../Components/Notice';
import { CATEGORIES, LOCATIONS } from '../constants';
import { errorMessage, photoUrl } from '../utils';

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Today's date as YYYY-MM-DD in the user's own time zone
function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split('T')[0];
}

// Returns an object of field errors ({} means the form is valid)
function validate(form, photo) {
  const errors = {};

  if (form.title.trim().length < 3) errors.title = 'Enter an item name of at least 3 characters.';
  if (!form.category) errors.category = 'Choose a category.';
  if (!form.location) errors.location = 'Choose a campus location.';
  if (!form.item_date) errors.item_date = 'Choose the date.';
  if (form.description.trim().length < 10)
    errors.description = 'Describe the item in at least 10 characters, for example its colour and size.';
  if (form.type === 'found' && !form.private_details.trim())
    errors.private_details = 'Add identifying details that only the real owner would know.';
  if (photo && !PHOTO_TYPES.includes(photo.type)) errors.photo = 'Choose a JPG, PNG or WebP image.';
  else if (photo && photo.size > MAX_PHOTO_SIZE) errors.photo = 'Choose a photo that is 2 MB or smaller.';

  return errors;
}

// One page for both creating a report (/report) and editing one (/report/:id/edit)
export default function ReportItem() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();

  const [form, setForm] = useState({
    type: params.get('type') === 'found' ? 'found' : 'lost',
    title: '',
    category: '',
    location: '',
    item_date: '',
    description: '',
    private_details: '',
  });
  const [photo, setPhoto] = useState(null);
  const [currentPhoto, setCurrentPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [locked, setLocked] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  // Edit mode: load the existing report
  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;

    api
      .get(`/items/${id}`)
      .then(({ data }) => {
        if (cancelled) return;
        if (Number(data.user_id) !== Number(user.id)) {
          setLocked('You can only edit your own reports.');
        } else if (data.status === 'returned') {
          setLocked('A returned item can no longer be edited.');
        }
        setForm({
          type: data.type,
          title: data.title,
          category: data.category,
          location: data.location,
          item_date: String(data.item_date).slice(0, 10),
          description: data.description,
          private_details: data.private_details || '',
        });
        setCurrentPhoto(data.photo);
      })
      .catch((err) => !cancelled && setLocked(errorMessage(err, 'Could not load this report.')))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id, isEdit, user.id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // 1. Check on the frontend first
    const found = validate(form, photo);
    setErrors(found);
    if (Object.keys(found).length) {
      setMessage('Please fix the highlighted fields.');
      return;
    }

    // 2. Send as FormData so the photo can be included
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (photo) data.append('photo', photo);

    setSaving(true);
    try {
      if (isEdit) await api.put(`/items/${id}`, data);
      else await api.post('/items', data);

      navigate('/my-reports', {
        state: { saved: isEdit ? 'Your report was updated.' : 'Your report was submitted.' },
      });
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      setMessage(errorMessage(err, 'Could not save the report. Try again.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p role="status">Loading report...</p>;

  if (locked) {
    return (
      <section>
        <h1>Edit report</h1>
        <Notice>{locked}</Notice>
        <Link to="/my-reports">Back to my reports</Link>
      </section>
    );
  }

  const isFound = form.type === 'found';

  return (
    <section>
      <h1>{isEdit ? 'Edit report' : 'Report an item'}</h1>
      <Notice>{message}</Notice>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          id="type"
          label="Was the item lost or found?"
          hint={isEdit ? 'The type cannot be changed after the report is created.' : undefined}
        >
          <select name="type" value={form.type} onChange={handleChange} disabled={isEdit}>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </Field>

        <Field id="title" label="Item name" error={errors.title}>
          <input name="title" type="text" value={form.title} onChange={handleChange} />
        </Field>

        <Field id="category" label="Category" error={errors.category}>
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field id="location" label="Campus location" error={errors.location}>
          <select name="location" value={form.location} onChange={handleChange}>
            <option value="">Choose a location</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Field>

        <Field id="item_date" label="Date" error={errors.item_date}>
          <input name="item_date" type="date" max={today()} value={form.item_date} onChange={handleChange} />
        </Field>

        <Field
          id="description"
          label="Public description"
          hint="Everyone can see this. Do not include contact details or identifying marks."
          error={errors.description}
        >
          <textarea name="description" rows={4} value={form.description} onChange={handleChange} />
        </Field>

        {isFound && (
          <Field
            id="private_details"
            label="Private identifying details"
            hint="Only you and the administrator can see this. Do not repeat it in the description or the photo."
            error={errors.private_details}
          >
            <textarea name="private_details" rows={3} value={form.private_details} onChange={handleChange} />
          </Field>
        )}

        <Field
          id="photo"
          label="Photo (optional)"
          hint="JPG, PNG or WebP, up to 2 MB. Do not show identifying marks in the photo."
          error={errors.photo}
        >
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files[0] || null)} />
        </Field>

        {currentPhoto && (
          <p>
            <img className="thumb" src={photoUrl(currentPhoto)} alt="Current photo of the item" />
            <br />
            <span className="form-hint">Choose a new photo above to replace this one.</span>
          </p>
        )}

        <div className="button-row">
          <button className="button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Submit report'}
          </button>
          {isEdit && <Link className="button button-secondary" to="/my-reports">Cancel</Link>}
        </div>
      </form>
    </section>
  );
}