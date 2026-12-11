import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.user) setUser(data.user);
      } catch {
        // Backend not started yet or not logged in
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    }
    loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore network errors on logout
    }
    setUser(null);
  }

  return (
    <Routes>
      <Route element={<Layout user={user} onLogout={handleLogout} />}>
        <Route path="/" element={<Home user={user} />} />
        <Route
          path="/login"
          element={<Login user={user} onAuthSuccess={setUser} />}
        />
        <Route path="/register" element={<Register user={user} />} />
        <Route
          path="/dashboard"
          element={
            <Dashboard
              user={user}
              authLoading={authLoading}
              onUserLoaded={setUser}
              onLogout={handleLogout}
            />
          }
        />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
