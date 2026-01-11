import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function Signup() {
  const [name, setName] = useState("This Is A Very Long Normal User Name");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("Some address");
  const [password, setPassword] = useState("User@1234");
  const [error, setError] = useState("");

  const { login } = useAuth();
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api("/auth/signup", { method: "POST", body: { name, email, address, password } });
      login(data.token, data.user);
      nav("/home");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="card">
      <h3>Signup (Normal User)</h3>
      <form onSubmit={onSubmit} className="form">
        <label>Name (20–60 chars)</label>
        <input value={name} onChange={e => setName(e.target.value)} />

        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />

        <label>Address (max 400)</label>
        <textarea value={address} onChange={e => setAddress(e.target.value)} />

        <label>Password (8–16, 1 uppercase, 1 special)</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} />

        {error && <div className="error">{error}</div>}
        <button className="btn">Create account</button>
      </form>

      <p className="muted" style={{ marginTop: 10 }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
