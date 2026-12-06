import { Outlet } from 'react-router-dom';
import TopNav from './TopNav';
import BackButton from './BackButton';

export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <TopNav />
      <main id="main" className="page">
        <BackButton />
        <Outlet />
      </main>
    </>
  );
}