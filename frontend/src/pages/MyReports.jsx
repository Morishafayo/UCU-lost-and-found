import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import Alert from '../components/Alert';

export default function MyReports() {
  return <h1>Report Items</h1>;
}
export default function MyReports() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/items/mine')
      .then((r) => setItems(r.data))
      .catch(() => setError('Could not load your reports. Try again.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container">
      <h1>My reports</h1>
      {location.state?.submitted && <Alert type="success">Report submitted successfully.</Alert>}
      <Alert>{error}</Alert>
      {loading && <p role="status">Loading your reports...</p>}
      {!loading && !error && items.length === 0 && <p role="status">You have not reported anything yet.</p>}
      <div className="grid">{items.map((i) => <ItemCard key={i.id} item={i} />)}</div>
    </main>
  );
}