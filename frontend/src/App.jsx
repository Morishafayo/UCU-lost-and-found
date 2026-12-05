import { Routes, Route, Navigate } from 'react-router-dom';

import Layout from './Components/Layout';
import ProtectedRoute from './Components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

import Dashboard from './pages/Dashboard';
import ReportItem from './pages/ReportItem';
import MyReports from './pages/MyReports';
import BrowseItems from './pages/BrowseItems';
import ItemDetail from './pages/ItemDetail';
import MyClaims from './pages/MyClaims';

import AdminDashboard from './pages/AdminDashboard';
import AllItems from './pages/AllItems';
import ManageClaims from './pages/ManageClaims';

// Shortcuts so the route list below stays easy to read
const student = (page) => <ProtectedRoute role="student">{page}</ProtectedRoute>;
const admin = (page) => <ProtectedRoute role="admin">{page}</ProtectedRoute>;
const anyUser = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Students */}
        <Route path="/dashboard" element={student(<Dashboard />)} />
        <Route path="/report" element={student(<ReportItem />)} />
        <Route path="/report/:id/edit" element={student(<ReportItem />)} />
        <Route path="/my-reports" element={student(<MyReports />)} />
        <Route path="/my-claims" element={student(<MyClaims />)} />

        {/* Any logged-in user */}
        <Route path="/items" element={anyUser(<BrowseItems />)} />
        <Route path="/items/:id" element={anyUser(<ItemDetail />)} />

        {/* Administrator */}
        <Route path="/admin" element={admin(<AdminDashboard />)} />
        <Route path="/admin/items" element={admin(<AllItems />)} />
        <Route path="/admin/claims" element={admin(<ManageClaims />)} />

        {/* Unknown addresses go home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}