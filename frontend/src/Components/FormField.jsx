export default function FormField({ label, type = "text", name, value, onChange, required = true }) {
    return (
      <div style={{ marginBottom: 12 }}>
        <label htmlFor={name} style={{ display: "block", marginBottom: 4 }}>{label}</label>
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
        />
      </div>
    );
  }