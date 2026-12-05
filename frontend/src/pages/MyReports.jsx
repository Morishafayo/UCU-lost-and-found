import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/Axios';
import ItemCard from '../Components/ItemCard';
import Notice from '../Components/Notice';
import { errorMessage } from '../utils';

export default function MyReports() {
  const location = useLocation();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    api
      .get('/items/mine')
      .then(({ data }) => !cancelled && setItems(data))
      .catch((err) => !cancelled && setError(errorMessage(err, 'Could not load your reports.')))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <h1>My reports</h1>

      {location.state?.saved && <Notice type="success">{location.state.saved}</Notice>}
      <Notice>{error}</Notice>

      {loading && <p role="status">Loading your reports...</p>}

      {!loading && !error && items.length === 0 && (
        <p>
          You have not reported anything yet. <Link to="/report">Report an item</Link>
        </p>
      )}

      <ul className="card-grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item}>
            {item.private_details && (
              <p className="private-box">
                <strong>Private details</strong> (only you and the administrator can see this):{' '}
                {item.private_details}
              </p>
            )}
            {item.status === 'open' ? (
              <Link className="button button-secondary" to={`/report/${item.id}/edit`}>
                Edit report
              </Link>
            ) : (
              <p className="form-hint">This item was returned, so the report is closed.</p>
            )}
          </ItemCard>
        ))}
      </ul>
    </section>
  );
}