import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../constants';

export default function UserDashboard() {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const token = localStorage.getItem('token');
        // Change this URL to match your backend
        const res = await fetch('http://localhost:5000/api/items/mine', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setMyItems(await res.json());
      } catch (err) {
        console.error('Failed to load items', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <main className="container">
      <h1>Welcome{user?.name ? `, ${user.name}` : ''}</h1>

      <nav>
        <Link to="/report">Report an item</Link>{' | '}
        <Link to="/my-reports">My reports</Link>{' | '}
        <Link to="/my-claims">My claims</Link>
      </nav>

      <h2>Your recent reports</h2>
      {loading ? (
        <p>Loading...</p>
      ) : myItems.length === 0 ? (
        <p>You haven't reported any items yet.</p>
      ) : (
        <ul>
          {myItems.slice(0, 5).map((item) => (
            <li key={item.id}>{item.title || item.name}</li>
          ))}
        </ul>
      )}
    </main>
  );
}