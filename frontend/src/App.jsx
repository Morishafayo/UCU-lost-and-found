import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ReportItem from './pages/ReportItem';
import MyReports from './pages/MyReports';

const Page = ({ title }) => <main className="container"><h1>{title}</h1></main>;

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <div id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items/:id" element={<Page title="Item details" />} />
          <Route path="/report" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
          <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />
          <Route path="/my-claims" element={<ProtectedRoute><Page title="My claims" /></ProtectedRoute>} />
          <Route path="/admin/claims" element={<ProtectedRoute adminOnly><Page title="Review claims" /></ProtectedRoute>} />
        </Routes>
      </div>
    </>
  );
}