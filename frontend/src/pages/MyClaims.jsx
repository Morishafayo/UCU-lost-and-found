import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/Axios';
import Badge from '../Components/Badge';
import Notice from '../Components/Notice';
import { errorMessage, formatDate } from '../utils';

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    api
      .get('/claims/mine')
      .then(({ data }) => !cancelled && setClaims(data))
      .catch((err) => !cancelled && setError(errorMessage(err, 'Could not load your claims.')))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <h1>My claims</h1>
      <Notice>{error}</Notice>
      {loading && <p role="status">Loading your claims...</p>}

      {!loading && !error && claims.length === 0 && (
        <p>
          You have not claimed any items. <Link to="/items">Browse found items</Link>
        </p>
      )}

      <ul className="card-grid">
        {claims.map((claim) => (
          <li key={claim.id} className="card">
            <div className="card-body">
              <div className="badge-row">
                <Badge value={claim.status} />
                <Badge value={claim.item_status} />
              </div>
              <h2 className="card-title">
                <Link to={`/items/${claim.item_id}`}>{claim.title}</Link>
              </h2>
              <p className="card-meta">Sent on {formatDate(claim.created_at)}</p>

              <p><strong>Your explanation:</strong> {claim.evidence}</p>

              {claim.status === 'pending' && <p>Waiting for the administrator to review your claim.</p>}
              {claim.admin_reason && (
                <p className="private-box">
                  <strong>Administrator's response:</strong> {claim.admin_reason}
                </p>
              )}
              {claim.status === 'approved' && claim.item_status === 'open' && (
                <p>Your claim was approved. Go and collect the item, then the administrator will confirm it.</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}