import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="p-10 text-center text-stone-600">Loading...</p>;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, message: "Please log in to continue." }}
      />
    );
  }

  if (
    user.role !== "admin" &&
    !user.avatar_path &&
    location.pathname !== "/profile"
  ) {
    return (
      <Navigate
        to="/profile"
        replace
        state={{
          message:
            "Profile picture is required for traveler and guide accounts. Please upload one to continue.",
        }}
      />
    );
  }

  return <Outlet />;
}
