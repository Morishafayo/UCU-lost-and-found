import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import Alert from "../components/Alert";

export default function ReportItems() {
  return <h1>Report Items</h1>;
}
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message || "Login failed");
      login(data.user, data.token);
      navigate("/my-reports");
      navigate('/dashboard');
    } catch {
      setError("Cannot reach the server. Is the backend running on port 5000?");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "40px auto", padding: 16 }}>
      <h2>Login</h2>
      <Alert message={error} />
      <form onSubmit={handleSubmit}>
        <FormField label="Email" type="email" name="email" value={form.email} onChange={handleChange} />
        <FormField label="Password" type="password" name="password" value={form.password} onChange={handleChange} />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}