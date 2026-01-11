import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function Login() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/login", { method: "POST", body: { email, password } });
      login(data.token, data.user);
      nav("/home");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h3>Login</h3>
      <form onSubmit={onSubmit} className="form">
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={loading}>{loading ? "Loading..." : "Login"}</button>
      </form>

      <p className="muted" style={{ marginTop: 10 }}>
        No account? <Link to="/signup">Sign up</Link>
      </p>

      <p className="muted">
        Seed users:
        <br /> admin@example.com / Admin@123
        <br /> owner@example.com / Owner@123
        <br /> user@example.com / User@1234
      </p>
    </div>
  );
}
