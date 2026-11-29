import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ReportItems from "./pages/ReportItems";
import MyReports from "./pages/MyReports";
import Login from "./pages/Login";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/report-items" element={<ReportItems />} />
        <Route path="/my-reports" element={<MyReports />} />
      </Route>
    </Routes>
  );
}