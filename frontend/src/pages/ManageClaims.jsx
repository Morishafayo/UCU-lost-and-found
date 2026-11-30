import { useEffect, useState } from "react";
import { API_URL } from "../constants";

export default function ManageClaims({ onlyPending = false }) {
  const [claims, setClaims] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const loadClaims = async () => {
    try {
      const res = await fetch(`${API_URL}/claims`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Could not load claims");
      setClaims(data);
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/claims/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Update failed");
      loadClaims();
    } catch {
      setError("Cannot reach the server.");
    }
  };

  const shown = onlyPending
    ? claims.filter((c) => (c.status || "pending") === "pending")
    : claims;

  return (
    <div style={{ padding: 16 }}>
      <h2>{onlyPending ? "Pending Claims Review" : "Manage Claims"}</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : shown.length === 0 ? (
        <p>No claims to show.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Item</th>
              <th>Claimed by</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.item_title || c.item_name || c.item_id}</td>
                <td>{c.claimant_name || c.user_name || c.user_id}</td>
                <td>{c.status || "pending"}</td>
                <td>
                  <button onClick={() => updateStatus(c.id, "approved")}>Approve</button>{" "}
                  <button onClick={() => updateStatus(c.id, "rejected")}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}