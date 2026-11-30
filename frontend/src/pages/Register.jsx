import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../constants";
import FormField from "../Components/FormField";
import Alert from "../Components/Alert";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message || "Registration failed");
      navigate("/login");
    } catch {
      setError("Cannot reach the server. Is the backend running on port 5000?");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "40px auto", padding: 16 }}>
      <h2>Register</h2>
      <Alert message={error} />
      <form onSubmit={handleSubmit}>
        <FormField label="Full name" name="name" value={form.name} onChange={handleChange} />
        <FormField label="Email" type="email" name="email" value={form.email} onChange={handleChange} />
        <FormField label="Password" type="password" name="password" value={form.password} onChange={handleChange} />
        <button type="submit">Create account</button>
      </form>
    </div>
  );
}