import { Link } from 'react-router-dom';
import Badge from './Badge';
import { formatDate, photoUrl } from '../utils';

// One report as a card. Anything passed as children shows at the bottom.
export default function ItemCard({ item, children }) {
  return (
    <li className="card">
      {item.photo && (
        <img className="card-photo" src={photoUrl(item.photo)} alt={`Photo of ${item.title}`} />
      )}
      <div className="card-body">
        <div className="badge-row">
          <Badge value={item.type} />
          <Badge value={item.status} />
        </div>
        <h2 className="card-title">
          <Link to={`/items/${item.id}`}>{item.title}</Link>
        </h2>
        <p className="card-meta">
          {item.category} · {item.location} · {formatDate(item.item_date)}
        </p>
        <p className="card-description">{item.description}</p>
        {children}
      </div>
    </li>
  );
}