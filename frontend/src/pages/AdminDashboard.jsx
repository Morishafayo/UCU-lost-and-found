import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalItems: 0,
    pendingItems: 0,
    totalUsers: 0,
    pendingClaims: 0,
  });
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Change these URLs to match your backend
        const token = sessionStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [itemsRes, usersRes, claimsRes] = await Promise.all([
          fetch('http://localhost:5000/api/items', { headers }),
          fetch('http://localhost:5000/api/admin/users', { headers }),
          fetch('http://localhost:5000/api/admin/claims', { headers }),
        ]);

        const items = itemsRes.ok ? await itemsRes.json() : [];
        const users = usersRes.ok ? await usersRes.json() : [];
        const claims = claimsRes.ok ? await claimsRes.json() : [];

        const itemsArray = Array.isArray(items) ? items : items.items || [];
        const usersArray = Array.isArray(users) ? users : users.users || [];
        const claimsArray = Array.isArray(claims) ? claims : claims.claims || [];

        setStats({
          totalItems: itemsArray.length,
          pendingItems: itemsArray.filter(i => i.status === 'pending').length,
          totalUsers: usersArray.length,
          pendingClaims: claimsArray.filter(c => c.status === 'pending').length,
        });

        setRecentItems(itemsArray.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <main className="container"><h1>Loading...</h1></main>;

  return (
    <main className="container">
      <h1>Admin Dashboard</h1>
      <p>Welcome back, {user?.name || 'Admin'} ({user?.email})</p>

      {/* STATS CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: '1.5rem 0' }}>
        <div className="card">
          <h3>Total Items</h3>
          <h2>{stats.totalItems}</h2>
        </div>
        <div className="card">
          <h3>Pending Approval</h3>
          <h2>{stats.pendingItems}</h2>
          <Link to="/admin/claims">Review →</Link>
        </div>
        <div className="card">
          <h3>Total Users</h3>
          <h2>{stats.totalUsers}</h2>
        </div>
        <div className="card">
          <h3>Pending Claims</h3>
          <h2>{stats.pendingClaims}</h2>
          <Link to="/admin/claims">Review →</Link>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/admin/claims" className="btn">Manage Claims</Link>
        <Link to="/" className="btn">View All Items</Link>
        <Link to="/report" className="btn">Report Item</Link>
      </div>

      {/* RECENT ITEMS */}
      <h2>Recent Items</h2>
      {recentItems.length === 0 ? (
        <p>No items reported yet.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: '8px' }}>Title</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: '8px' }}>Type</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: '8px' }}>Status</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: '8px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {recentItems.map((item) => (
              <tr key={item._id || item.id}>
                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{item.title}</td>
                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{item.type}</td>
                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{item.status}</td>
                <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>
                  <Link to={`/items/${item._id || item.id}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}