// A message box. type: "error" (default) or "success". Shows nothing when empty.
export default function Notice({ type = 'error', children }) {
  if (!children) return null;
  return (
    <p className={`notice notice-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}