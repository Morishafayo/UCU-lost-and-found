import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import { CATEGORIES, LOCATIONS } from "../constants";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const today = () => new Date().toISOString().split("T")[0];

// Checks the form and returns an object of field errors ({} means valid)
function validate(form, photo) {
  const errors = {};

  if (form.title.trim().length < 3)
    errors.title = "Enter an item name of at least 3 characters.";
  if (!form.category) errors.category = "Choose a category.";
  if (!form.location) errors.location = "Choose a campus location.";
  if (!form.item_date) errors.item_date = "Choose the date.";
  if (form.description.trim().length < 10)
    errors.description = "Describe the item in at least 10 characters, for example its colour and size.";
  if (form.type === "found" && !form.private_details.trim())
    errors.private_details = "Add identifying details that only the real owner would know.";
  if (photo && !PHOTO_TYPES.includes(photo.type))
    errors.photo = "Choose a JPG, PNG or WebP image.";
  else if (photo && photo.size > MAX_PHOTO_SIZE)
    errors.photo = "Choose a photo that is 2 MB or smaller.";

  return errors;
}

// One labelled form field with its error message underneath
function Field({ id, label, hint, error, children }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="form-hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && (
        <p className="form-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ReportItem() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    type: params.get("type") === "found" ? "found" : "lost",
    title: "",
    category: "",
    location: "",
    item_date: "",
    description: "",
    private_details: "",
  });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    // 1. Check on the frontend first
    const found = validate(form, photo);
    setErrors(found);
    if (Object.keys(found).length) {
      setMessage("Please fix the highlighted fields.");
      return;
    }

    // 2. Send as FormData so the photo can be included
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (photo) data.append("photo", photo);

    setLoading(true);
    try {
      await api.post("/items", data);
      navigate("/my-reports"); // change if your MyReports route is different
    } catch (err) {
      const response = err.response;
      if (!response) {
        setMessage("Cannot reach the server. Check your connection and try again.");
      } else {
        setErrors(response.data?.errors || {});
        setMessage(response.data?.message || "Could not save the report. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const isFound = form.type === "found";

  return (
    <main className="page">
      <h1>Report an item</h1>

      {message && (
        <p className="form-alert" role="alert">
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Field id="type" label="Was the item lost or found?">
          <select id="type" name="type" value={form.type} onChange={handleChange}>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </Field>

        <Field id="title" label="Item name" error={errors.title}>
          <input
            id="title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
        </Field>

        <Field id="category" label="Category" error={errors.category}>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            aria-invalid={!!errors.category}
          >
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field id="location" label="Campus location" error={errors.location}>
          <select
            id="location"
            name="location"
            value={form.location}
            onChange={handleChange}
            aria-invalid={!!errors.location}
          >
            <option value="">Choose a location</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Field>

        <Field id="item_date" label="Date" error={errors.item_date}>
          <input
            id="item_date"
            name="item_date"
            type="date"
            max={today()}
            value={form.item_date}
            onChange={handleChange}
            aria-invalid={!!errors.item_date}
          />
        </Field>

        <Field
          id="description"
          label="Public description"
          hint="Everyone can see this. Do not include contact details or identifying marks."
          error={errors.description}
        >
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            aria-invalid={!!errors.description}
            aria-describedby="description-hint"
          />
        </Field>

        {isFound && (
          <Field
            id="private_details"
            label="Private identifying details"
            hint="Only you and the administrator can see this. Do not repeat it in the description or the photo."
            error={errors.private_details}
          >
            <textarea
              id="private_details"
              name="private_details"
              rows={3}
              value={form.private_details}
              onChange={handleChange}
              aria-invalid={!!errors.private_details}
              aria-describedby="private_details-hint"
            />
          </Field>
        )}

        <Field
          id="photo"
          label="Photo (optional)"
          hint="JPG, PNG or WebP, up to 2 MB."
          error={errors.photo}
        >
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setPhoto(e.target.files[0] || null)}
            aria-invalid={!!errors.photo}
          />
        </Field>

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </main>
  );
}