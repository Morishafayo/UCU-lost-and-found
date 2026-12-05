import { useEffect, useState } from 'react';
import api from '../api/Axios';
import Field from '../Components/Field';
import ItemCard from '../Components/ItemCard';
import Notice from '../Components/Notice';
import { CATEGORIES, LOCATIONS } from '../constants';
import { errorMessage } from '../utils';

const NO_FILTERS = { q: '', type: '', category: '', location: '', date: '', status: '' };

export default function BrowseItems() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search again 300 ms after the person stops changing the filters
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));

      api
        .get('/items', { params })
        .then(({ data }) => {
          if (cancelled) return;
          setItems(data);
          setError('');
        })
        .catch((err) => !cancelled && setError(errorMessage(err, 'Could not load items.')))
        .finally(() => !cancelled && setLoading(false));
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <section>
      <h1>Browse items</h1>

      <form className="filters" role="search" aria-label="Search items" onSubmit={(e) => e.preventDefault()}>
        <Field id="q" label="Keyword">
          <input name="q" type="search" placeholder="For example: blue bag" value={filters.q} onChange={handleChange} />
        </Field>

        <Field id="type" label="Lost or found">
          <select name="type" value={filters.type} onChange={handleChange}>
            <option value="">All</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </Field>

        <Field id="category" label="Category">
          <select name="category" value={filters.category} onChange={handleChange}>
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field id="location" label="Campus location">
          <select name="location" value={filters.location} onChange={handleChange}>
            <option value="">All</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Field>

        <Field id="date" label="Date">
          <input name="date" type="date" value={filters.date} onChange={handleChange} />
        </Field>

        <Field id="status" label="Status">
          <select name="status" value={filters.status} onChange={handleChange}>
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="returned">Returned</option>
          </select>
        </Field>

        <button type="button" className="button button-secondary" onClick={() => setFilters(NO_FILTERS)}>
          Clear filters
        </button>
      </form>

      <Notice>{error}</Notice>
      {loading && <p role="status">Searching...</p>}

      {!loading && !error && (
        <p role="status">
          {items.length === 0
            ? 'No items match your search. Try fewer filters.'
            : `${items.length} item${items.length === 1 ? '' : 's'} found`}
        </p>
      )}

      <ul className="card-grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </ul>
    </section>
  );
}