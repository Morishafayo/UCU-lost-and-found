import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/Axios';
import { useAuth } from '../context/AuthContext';
import Notice from '../Components/Notice';
import { errorMessage } from '../utils';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([api.get('/admin/items'), api.get('/admin/claims')])
      .then(([items, claims]) => {
        if (cancelled) return;
        setStats({
          openItems: items.data.filter((i) => i.status === 'open').length,
          returnedItems: items.data.filter((i) => i.status === 'returned').length,
          pendingClaims: claims.data.filter((c) => c.status === 'pending').length,
          approvedClaims: claims.data.filter((c) => c.status === 'approved').length,
        });
      })
      .catch((err) => !cancelled && setError(errorMessage(err, 'Could not load the summary.')));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <h1>Administrator{user?.name ? `: ${user.name}` : ''}</h1>
      <Notice>{error}</Notice>
      {!stats && !error && <p role="status">Loading summary...</p>}

      {stats && (
        <ul className="dashboard-list">
          <li className="dashboard-card">
            <Link to="/admin/claims">
              <strong>{stats.pendingClaims} pending claim{stats.pendingClaims === 1 ? '' : 's'}</strong>
              <span>Review ownership claims and record decisions.</span>
            </Link>
          </li>
          <li className="dashboard-card">
            <Link to="/admin/claims">
              <strong>{stats.approvedClaims} approved, waiting for collection</strong>
              <span>Confirm when the owner has collected the item.</span>
            </Link>
          </li>
          <li className="dashboard-card">
            <Link to="/admin/items">
              <strong>{stats.openItems} open report{stats.openItems === 1 ? '' : 's'}</strong>
              <span>{stats.returnedItems} item{stats.returnedItems === 1 ? '' : 's'} already returned.</span>
            </Link>
          </li>
        </ul>
      )}
    </section>
  );
}