import React, { useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function UpdatePassword() {
  const { token } = useAuth();
  const [oldPassword, setOld] = useState("");
  const [newPassword, setNew] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await api("/auth/password", { method: "PATCH", token, body: { oldPassword, newPassword } });
      setMsg("Password updated successfully.");
      setOld("");
      setNew("");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="card">
      <h3>Update Password</h3>
      <form onSubmit={onSubmit} className="form">
        <label>Old Password</label>
        <input type="password" value={oldPassword} onChange={e => setOld(e.target.value)} />

        <label>New Password</label>
        <input type="password" value={newPassword} onChange={e => setNew(e.target.value)} />

        {msg && <div className="success">{msg}</div>}
        {error && <div className="error">{error}</div>}

        <button className="btn">Update</button>
      </form>
    </div>
  );
}
