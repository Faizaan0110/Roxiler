import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function Profile() {
  const { token, user, login, logout } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", address: "" });
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const me = await api("/me", { token });
        setForm({ name: me.name || "", email: me.email || "", address: me.address || "" });
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, []);

  async function save() {
    try {
      setErr("");
      setStatus("");
      const updated = await api("/me", { token, method: "PUT", body: form });
      // keep auth state in sync
      login(token, { ...user, ...updated });
      setStatus("Saved.");
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Profile</h3>
        <div className="muted">Update your details and save.</div>

        {err && <div className="error" style={{ marginTop: 10 }}>{err}</div>}
        {status && <div className="success" style={{ marginTop: 10 }}>{status}</div>}

        <div className="form" style={{ marginTop: 10 }}>
          <label>
            <div className="muted">Name</div>
            <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
          </label>

          <label>
            <div className="muted">Email</div>
            <input value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} />
          </label>

          <label>
            <div className="muted">Address</div>
            <textarea value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))} />
          </label>

          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-outline" onClick={() => nav("/password")}>Change password</button>
            <button className="btn" onClick={save}>Save</button>
          </div>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0 }}>Logout</h4>
        <div className="muted">You will be returned to the login page.</div>
        <button
          className="btn"
          style={{ marginTop: 10 }}
          onClick={() => {
            logout();
            nav("/login");
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
