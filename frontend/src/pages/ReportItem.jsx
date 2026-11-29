import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { CATEGORIES, LOCATIONS } from "../constants";

export default function ReportItem() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    type: params.get("type") === "found" ? "found" : "lost",
    title: "",
    category: "",
    location: "",
    date: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/items", form);
      navigate("/my-reports", { state: { submitted: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit the report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <h1>Report an item</h1>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <label>
          Type
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </label>

        <FormField
          label="Item name"
          name="title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <label>
          Category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          Location
          <select
            name="location"
            value={form.location}
            onChange={handleChange}
            required
          >
            <option value="">Select location</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>

        <FormField
          label="Date"
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <label>
          Description
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </main>
  );
}