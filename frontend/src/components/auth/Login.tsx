// src/components/auth/Login.tsx

import { FormEvent, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { inputStyle, labelStyle, primaryBtn, theme } from "../../theme";

interface LoginProps {
  onRegisterClick: () => void;
}

export default function Login({ onRegisterClick }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        padding: 24
      }}
    >
      <div
        style={{
          width: 380,
          maxWidth: "100%",
          background: theme.card,
          border: `1px solid ${theme.cardBorder}`,
          borderRadius: 14,
          padding: "36px 32px",
        }}
      >
        <form onSubmit={submit}>
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ada@example.com"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={inputStyle}
            />
          </div>

          {error && (
            <p style={{ color: theme.down, fontSize: 12.5 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ ...primaryBtn, width: "100%", marginTop: 18 }}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>

          <p style={{ textAlign: "center", color: theme.textDim }}>
            New here?{" "}
            <button
              type="button"
              onClick={onRegisterClick}
              style={{
                background: "none",
                border: "none",
                color: theme.accent,
                cursor: "pointer",
                fontSize: 13,
                padding: 0,
              }}
            >
              Create an account
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
