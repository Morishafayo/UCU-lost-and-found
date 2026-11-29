export default function FormField({ label, type = 'text', name, value, onChange, required }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={name} style={{ display: 'block', marginBottom: 4 }}>
        {label}
      </label>
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={type === 'password' ? 'new-password' : 'off'}
        style={{ width: '100%', padding: 10, boxSizing: 'border-box' }}
      />
    </div>
  );
}