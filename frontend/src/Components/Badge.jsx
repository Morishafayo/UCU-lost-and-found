const LABELS = {
  lost: 'Lost',
  found: 'Found',
  open: 'Open',
  returned: 'Returned',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

// Small coloured label. The words carry the meaning, not just the colour.
export default function Badge({ value }) {
  return <span className={`badge badge-${value}`}>{LABELS[value] || value}</span>;
}