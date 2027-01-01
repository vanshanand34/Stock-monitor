import { FormEvent, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { inputStyle, labelStyle, primaryBtn, theme } from "../../theme";

interface RegisterProps {
  onLoginClick: () => void;
  onRegisterSuccess: () => void;
}

export default function Register({
  onLoginClick,
  onRegisterSuccess,
}: RegisterProps) {
  const { register } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setError("Please complete all fields.");
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        "Password must contain at least 8 characters, including uppercase, lowercase, and a number.",
      );
      return;
    }

    setLoading(true);

    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });

      onRegisterSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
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
        padding: 24,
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
            <label style={labelStyle}>First Name</label>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ada"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Last Name</label>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Lovelace"
              style={inputStyle}
            />
          </div>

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
            {loading ? "Creating account..." : "Create account"}
          </button>

          <p style={{ textAlign: "center", color: theme.textDim }}>
            Already have an account?{" "}
            <button
              type="button"
              onClick={onLoginClick}
              style={{
                background: "none",
                border: "none",
                color: theme.accent,
                cursor: "pointer",
                fontSize: 13,
                padding: 0,
              }}
            >
              Log in
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
