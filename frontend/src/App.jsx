import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ReportItem from './pages/ReportItem';
import MyReports from './pages/MyReports';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';

const Page = ({ title }) => <main className="container"><h1>{title}</h1></main>;

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <div id="main">
        <Routes>
          {/* PUBLIC - Landing Page */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items/:id" element={<Page title="Item details" />} />

          {/* USER - Must be logged in */}
          <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/report" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
          <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />
          <Route path="/my-claims" element={<ProtectedRoute><Page title="My claims" /></ProtectedRoute>} />

          {/* ADMIN ONLY */}
          <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/claims" element={<ProtectedRoute adminOnly={true}><Page title="Admin claims" /></ProtectedRoute>} />

        </Routes>
      </div>
    </>
  );
}