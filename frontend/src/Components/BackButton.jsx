import { useLocation, useNavigate } from 'react-router-dom';

export default function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  // No back button on the home page
  if (location.pathname === '/') return null;

  const goBack = () => {
    // 'default' means this is the first page they opened, so there is nothing to go back to
    if (location.key === 'default') navigate('/');
    else navigate(-1);
  };

  return (
    <button type="button" className="back-btn" onClick={goBack}>
      ← Back
    </button>
  );
}