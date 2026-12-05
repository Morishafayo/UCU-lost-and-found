import { useEffect, useMemo, useState } from 'react';
import api from '../api/Axios';
import Field from '../Components/Field';
import ItemCard from '../Components/ItemCard';
import Notice from '../Components/Notice';
import { errorMessage } from '../utils';

// Administrator view: every report, including private details and the reporter
export default function AllItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let cancelled = false;

    api
      .get('/admin/items')
      .then(({ data }) => !cancelled && setItems(data))
      .catch((err) => !cancelled && setError(errorMessage(err, 'Could not load items.')))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return items.filter(
      (item) =>
        (!status || item.status === status) &&
        (!text || `${item.title} ${item.description} ${item.reporter_name}`.toLowerCase().includes(text))
    );
  }, [items, search, status]);

  return (
    <section>
      <h1>All items</h1>

      <form className="filters" role="search" aria-label="Filter items" onSubmit={(e) => e.preventDefault()}>
        <Field id="search" label="Search">
          <input type="search" placeholder="Title, description or reporter" value={search} onChange={(e) => setSearch(e.target.value)} />
        </Field>
        <Field id="status" label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="returned">Returned</option>
          </select>
        </Field>
      </form>

      <Notice>{error}</Notice>
      {loading && <p role="status">Loading items...</p>}
      {!loading && !error && visible.length === 0 && <p>No items match.</p>}

      <ul className="card-grid">
        {visible.map((item) => (
          <ItemCard key={item.id} item={item}>
            <p className="card-meta">
              Reported by {item.reporter_name} ({item.reporter_email})
            </p>
            {item.private_details && (
              <p className="private-box">
                <strong>Private details:</strong> {item.private_details}
              </p>
            )}
          </ItemCard>
        ))}
      </ul>
    </section>
  );
}