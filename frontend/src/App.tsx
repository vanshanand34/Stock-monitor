import { useState } from "react";

import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import Dashboard from "./components/Dashboard";

import { AuthProvider, useAuth } from "./context/AuthContext";
import "./App.css";

type AuthPage = "login" | "register";

function AppContent() {
  const { user, status, logout } = useAuth();

  const [authPage, setAuthPage] = useState<AuthPage>("login");

  if (status === "loading") {
    return <div>Loading Ledger...</div>;
  }

  if (status === "unauthenticated") {
    if (authPage === "register") {
      return (
        <Register
          onLoginClick={() => setAuthPage("login")}
          onRegisterSuccess={() => setAuthPage("login")}
        />
      );
    }

    return <Login onRegisterClick={() => setAuthPage("register")} />;
  }

  return (
    <Dashboard
      user={`${user!.firstName} ${user!.lastName}`}
      onLogout={logout}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
