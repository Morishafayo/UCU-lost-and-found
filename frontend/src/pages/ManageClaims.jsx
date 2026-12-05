import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/Axios';
import Badge from '../Components/Badge';
import Field from '../Components/Field';
import Notice from '../Components/Notice';
import { errorMessage, formatDate } from '../utils';

const TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: '', label: 'All' },
];

// One claim with its review controls
function ClaimCard({ claim, onChanged }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action, doneText) => {
    setBusy(true);
    setError('');
    try {
      await action();
      onChanged(doneText);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const decide = (decision) => {
    if (!reason.trim()) {
      setError('Write a reason before you approve or reject this claim.');
      return;
    }
    run(
      () => api.patch(`/admin/claims/${claim.id}/decision`, { decision, reason: reason.trim() }),
      `The claim was ${decision}.`
    );
  };

  const confirmReturn = () => {
    if (!window.confirm('Confirm that the claimant has collected this item?')) return;
    run(() => api.patch(`/admin/claims/${claim.id}/return`), 'The item was marked as returned.');
  };

  const canReturn = claim.status === 'approved' && claim.item_status !== 'returned';

  return (
    <li className="card">
      <div className="card-body">
        <div className="badge-row">
          <Badge value={claim.status} />
          <Badge value={claim.item_status} />
        </div>

        <h2 className="card-title">
          <Link to={`/items/${claim.item_id}`}>{claim.title}</Link>
        </h2>
        <p className="card-meta">
          Claimed by {claim.claimant_name} ({claim.claimant_email}) on {formatDate(claim.created_at)}
        </p>

        <p><strong>Claimant's explanation:</strong> {claim.evidence}</p>
        {claim.private_details && (
          <p className="private-box">
            <strong>Reporter's private details (compare with the explanation):</strong>{' '}
            {claim.private_details}
          </p>
        )}

        {claim.admin_reason && <p><strong>Decision reason:</strong> {claim.admin_reason}</p>}

        <Notice>{error}</Notice>

        {claim.status === 'pending' && claim.item_status !== 'returned' && (
          <>
            <Field id={`reason-${claim.id}`} label="Reason for your decision">
              <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="button-row">
              <button type="button" className="button" disabled={busy} onClick={() => decide('approved')}>
                Approve
              </button>
              <button type="button" className="button button-danger" disabled={busy} onClick={() => decide('rejected')}>
                Reject
              </button>
            </div>
          </>
        )}

        {canReturn && (
          <button type="button" className="button" disabled={busy} onClick={confirmReturn}>
            Confirm collected (mark returned)
          </button>
        )}
      </div>
    </li>
  );
}

export default function ManageClaims() {
  const [claims, setClaims] = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/claims');
      setClaims(data);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Could not load claims.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChanged = (text) => {
    setNotice(text);
    load();
  };

  const visible = tab ? claims.filter((c) => c.status === tab) : claims;

  return (
    <section>
      <h1>Claims</h1>

      <div className="tabs" role="group" aria-label="Filter claims by status">
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            className={`tab${tab === t.value ? ' tab-active' : ''}`}
            aria-pressed={tab === t.value}
            onClick={() => setTab(t.value)}
          >
            {t.label} ({t.value ? claims.filter((c) => c.status === t.value).length : claims.length})
          </button>
        ))}
      </div>

      <Notice type="success">{notice}</Notice>
      <Notice>{error}</Notice>
      {loading && <p role="status">Loading claims...</p>}
      {!loading && !error && visible.length === 0 && <p>No claims in this list.</p>}

      <ul className="card-grid">
        {visible.map((claim) => (
          <ClaimCard key={claim.id} claim={claim} onChanged={handleChanged} />
        ))}
      </ul>
    </section>
  );
}