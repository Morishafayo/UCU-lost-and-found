import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./Components/Layout";
import ProtectedRoute from "./Components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ReportItem from "./pages/ReportItem";
import MyReports from "./pages/MyReports";

import ManageClaims from "./pages/ManageClaims";
import AllItems from "./pages/AllItems";
import PendingClaims from "./pages/PendingClaims";

export default function App() {
  return (
    <Routes>
      {/* Public pages without the navbar layout */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Pages that share the Layout (Layout must render <Outlet />) */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        {/* Any logged-in user */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <ReportItem />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reports"
          element={
            <ProtectedRoute>
              <MyReports />
            </ProtectedRoute>
          }
        />

        {/* Admin only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/claims"
          element={
            <ProtectedRoute role="admin">
              <ManageClaims />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/items"
          element={
            <ProtectedRoute role="admin">
              <AllItems />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/pending-claims"
          element={
            <ProtectedRoute role="admin">
              <PendingClaims />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Unknown URLs go home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}