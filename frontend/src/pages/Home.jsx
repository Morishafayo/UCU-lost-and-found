import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils';

export default function Home() {
  const { user } = useAuth();

  return (
    <section>
      <h1>UCU Campus Lost and Found</h1>
      <p>
        Lost something on campus, or found something that belongs to someone else? Report it here
        and help it get back to its owner.
      </p>

      {user ? (
        <Link className="button" to={homeFor(user)}>Go to your dashboard</Link>
      ) : (
        <div className="button-row">
          <Link className="button" to="/login">Log in</Link>
          <Link className="button button-secondary" to="/register">Create an account</Link>
        </div>
      )}
    </section>
  );
}