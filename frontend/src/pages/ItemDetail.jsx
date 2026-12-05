import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/Axios';
import { useAuth } from '../context/AuthContext';
import Badge from '../Components/Badge';
import Field from '../Components/Field';
import Notice from '../Components/Notice';
import { errorMessage, formatDate, photoUrl } from '../utils';

const MIN_EVIDENCE = 20;

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [evidence, setEvidence] = useState('');
  const [evidenceError, setEvidenceError] = useState('');
  const [claimMessage, setClaimMessage] = useState('');
  const [claimSent, setClaimSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api
      .get(`/items/${id}`)
      .then(({ data }) => !cancelled && setItem(data))
      .catch((err) => !cancelled && setError(errorMessage(err, 'Could not load this item.')))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id]);

  const submitClaim = async (e) => {
    e.preventDefault();
    setClaimMessage('');

    if (evidence.trim().length < MIN_EVIDENCE) {
      setEvidenceError(
        `Explain why this item is yours in at least ${MIN_EVIDENCE} characters. Mention details only the owner would know.`
      );
      return;
    }
    setEvidenceError('');

    setSubmitting(true);
    try {
      await api.post('/claims', { item_id: item.id, evidence: evidence.trim() });
      setClaimSent(true);
      setEvidence('');
    } catch (err) {
      setClaimMessage(errorMessage(err, 'Could not send your claim.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p role="status">Loading item...</p>;

  if (error) {
    return (
      <section>
        <Notice>{error}</Notice>
        <Link to="/items">Back to browse</Link>
      </section>
    );
  }

  const isOwner = Number(item.user_id) === Number(user.id);
  const isStudent = user.role === 'student';

  return (
    <section>
      <p><Link to="/items">&larr; Back to browse</Link></p>

      <h1>{item.title}</h1>
      <div className="badge-row">
        <Badge value={item.type} />
        <Badge value={item.status} />
      </div>

      {item.photo && (
        <p><img className="detail-photo" src={photoUrl(item.photo)} alt={`Photo of ${item.title}`} /></p>
      )}

      <dl className="details">
        <dt>Category</dt><dd>{item.category}</dd>
        <dt>Campus location</dt><dd>{item.location}</dd>
        <dt>Date</dt><dd>{formatDate(item.item_date)}</dd>
        <dt>Description</dt><dd>{item.description}</dd>
      </dl>

      {item.private_details && (
        <div className="private-box">
          <h2>Private details</h2>
          <p>Only you and the administrator can see this.</p>
          <p>{item.private_details}</p>
        </div>
      )}

      {isOwner && (
        <p>
          You reported this item.{' '}
          {item.status === 'open' && <Link to={`/report/${item.id}/edit`}>Edit report</Link>}
        </p>
      )}

      {item.type === 'lost' && !isOwner && isStudent && (
        <p>
          Did you find this? <Link to="/report?type=found">Report it as a found item</Link>.
        </p>
      )}

      {/* Claim section: found items only, never your own, never after it is returned */}
      {item.type === 'found' && isStudent && !isOwner && (
        <div className="claim-section">
          <h2>Is this your item?</h2>

          {item.status === 'returned' ? (
            <p>This item has been returned to its owner, so it can no longer be claimed.</p>
          ) : claimSent ? (
            <Notice type="success">
              Your claim was sent. The administrator will review it. Follow it under{' '}
              <Link to="/my-claims">My claims</Link>.
            </Notice>
          ) : (
            <form className="form" onSubmit={submitClaim} noValidate>
              <Notice>{claimMessage}</Notice>
              <Field
                id="evidence"
                label="Why do you believe it is yours?"
                hint="Only you and the administrator can read this. Describe details that only the owner would know."
                error={evidenceError}
              >
                <textarea rows={4} value={evidence} onChange={(e) => setEvidence(e.target.value)} />
              </Field>
              <button className="button" type="submit" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send claim'}
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}