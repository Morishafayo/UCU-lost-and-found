import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/axios";
import Alert from "../components/Alert";

export default function MyReports() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadItems = async () => {
      try {
        const res = await api.get("/items/mine");
        setItems(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load your reports.");
      } finally {
        setLoading(false);
      }
    };
    loadItems();
  }, []);

  return (
    <main className="container">
      <h1>My reports</h1>

      {location.state?.submitted && (
        <Alert type="success">Your report was submitted.</Alert>
      )}
      {error && <Alert type="error">{error}</Alert>}

      {loading && <p role="status">Loading your reports...</p>}

      {!loading && !error && items.length === 0 && (
        <p>You have not reported any items yet.</p>
      )}

      <div className="grid">
        {items.map((i) => (
          <article key={i.id} className="card">
            <h3>{i.title}</h3>
            <p>
              {i.type} · {i.category}
            </p>
            <p>{i.location}</p>
            <p>{i.description}</p>
          </article>
        ))}
      </div>
    </main>
  );
}