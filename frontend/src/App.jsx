
import { useState, useEffect, useCallback } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import CareerProfile from "./pages/CareerProfile";
import Resume from "./pages/Resume";
import JobSearch from "./pages/JobSearch";
import Dashboard from "./Dashboard";

function AppRoutes() {

  const [token, setToken] = useState(null);

  const navigate = useNavigate();

  const handleLogin = (jwtToken) => {
    setToken(jwtToken);
    navigate("/dashboard", { replace: true });
  };

  const handleLogout = useCallback(() => {
    setToken(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {

    if (!token) return;

    let timer;

    try {

      const payload = token
        .split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const decoded = JSON.parse(atob(payload));

      const remainingTime =
        decoded.exp * 1000 - Date.now();

      if (
        !Number.isFinite(remainingTime) ||
        remainingTime <= 0
      ) {
        handleLogout();
        return;
      }

      timer = setTimeout(() => {
        handleLogout();
      }, remainingTime);

    } catch {
      handleLogout();
    }

    return () => clearTimeout(timer);

  }, [token, handleLogout]);

  return (

    <Routes>

      <Route
        path="/"
        element={
          <Navigate
            to={token ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login
              onLogin={handleLogin}
              onRegister={() => navigate("/register")}
            />
          )
        }
      />

      <Route
        path="/register"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Register
              onLogin={() => navigate("/login")}
            />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          token ? (
            <Dashboard
              token={token}
              onLogout={handleLogout}
              onProfile={() =>
                navigate("/career-profile")
              }
              onResume={() =>
                navigate("/resume")
              }
              onJobSearch={() =>
                navigate("/jobs")
              }
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/career-profile"
        element={
          token ? (
            <CareerProfile
              token={token}
              onBack={() => navigate("/dashboard")}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/resume"
        element={
          token ? (
            <Resume
              token={token}
              onBack={() => navigate("/dashboard")}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/jobs"
        element={
          token ? (
            <JobSearch
              token={token}
              onBack={() => navigate("/dashboard")}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default function App() {

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
