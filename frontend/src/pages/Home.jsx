import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils';
import heroImg from '../assets/UCU.jpeg';

export default function Home() {
  const { user } = useAuth();

  return (
    <section className="home">
    

   

      <img
        src={heroImg}
        alt="Lost and found items on campus"
        className="UCU.jpeg"
      />
         <p className="home-intro">
        Lost something on campus<span className="emoji"> 🛒</span> or found something that belongs to someone
        else?<span className="emoji"> 💡</span> Report it and help it get back to its owner.
      </p>

      {user ? (
        <Link className="button" to={homeFor(user)}>
          Go to your dashboard
        </Link>
      ) : (
        <div className="button-row">
          <Link className="button" to="/login">
            Log in
          </Link>
          <Link className="button button-secondary" to="/register">
            Create an account
          </Link>
        </div>
      )}
    </section>
  );
}