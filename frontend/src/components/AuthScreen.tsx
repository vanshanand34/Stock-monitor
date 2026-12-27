// src/components/AuthScreen.tsx
import React, { useState, FormEvent } from "react";
import { TrendingUp } from "lucide-react";
import { theme, labelStyle, inputStyle, primaryBtn } from "../theme";

interface AuthScreenProps {
  onLogin: (username: string) => void;
}

type Mode = "login" | "register";

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string>("");

  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError("Enter your name.");
      return;
    }
    setError("");
    onLogin(name.trim() || email.split("@")[0]);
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
        padding: 24,
      }}
    >
      <div
        style={{
          width: 380,
          background: theme.card,
          border: `1px solid ${theme.cardBorder}`,
          borderRadius: 14,
          padding: "36px 32px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 6,
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: theme.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TrendingUp size={17} color={theme.accentText} />
          </div>
          <span
            style={{ fontFamily: theme.serif, fontSize: 20, color: theme.text }}
          >
            Ledger
          </span>
        </div>
        <p style={{ color: theme.textDim, fontSize: 13.5, margin: "0 0 28px" }}>
          Track the stocks you care about.
        </p>

        <form onSubmit={submit}>
          {mode === "register" && (
            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                style={inputStyle}
              />
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ada@example.com"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Password</label>
            <input type="password" placeholder="••••••••" style={inputStyle} />
          </div>
          {error && (
            <div
              style={{ color: theme.down, fontSize: 12.5, margin: "8px 0 0" }}
            >
              {error}
            </div>
          )}
          <button
            type="submit"
            style={{ ...primaryBtn, width: "100%", marginTop: 18 }}
          >
            {mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            marginTop: 18,
            fontSize: 13,
            color: theme.textDim,
          }}
        >
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            style={{
              background: "none",
              border: "none",
              color: theme.accent,
              cursor: "pointer",
              fontSize: 13,
              padding: 0,
            }}
          >
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </div>
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <button
            onClick={() => onLogin("Guest")}
            style={{
              background: "none",
              border: "none",
              color: theme.textDim,
              cursor: "pointer",
              fontSize: 12.5,
              textDecoration: "underline",
            }}
          >
            Continue as guest
          </button>
        </div>
      </div>
    </div>
  );
}
