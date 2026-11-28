export default function Alert({ type = "error", message }) {
    if (!message) return null;
    const color = type === "error" ? "#c0392b" : "#27ae60";
    return (
      <div style={{ padding: "10px", margin: "10px 0", color: "#fff", background: color, borderRadius: 6 }}>
        {message}
      </div>
    );
  }