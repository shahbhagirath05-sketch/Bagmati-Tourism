import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import RoleRoute from "./routes/RoleRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import { api } from "./api/client";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Destinations = lazy(() => import("./pages/Destinations"));
const Guides = lazy(() => import("./pages/Guides"));
const TravelDocuments = lazy(() => import("./pages/TravelDocuments"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const GuideDashboard = lazy(() => import("./pages/GuideDashboard"));
const ManageDestinations = lazy(() => import("./pages/ManageDestinations"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));

export default function App() {
  useEffect(() => {
    api("/health").catch(() => {});
  }, []);

  return (
    <Suspense
      fallback={
        <p className="p-10 text-center text-slate-600">Loading Page...</p>
      }
    >
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/documents" element={<TravelDocuments />} />
            <Route element={<RoleRoute roles={["guide", "admin"]} />}>
              <Route path="/guide" element={<GuideDashboard />} />
              <Route
                path="/manage/destinations"
                element={<ManageDestinations />}
              />
            </Route>
            <Route element={<RoleRoute roles={["admin"]} />}>
              <Route path="/admin/users" element={<AdminUsers />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
