import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";
import Modal from "../components/Modal.jsx";

function AdminForm({ initial, onSave, onCancel, title }) {
  const [form, setForm] = useState(() => initial || { name: "", email: "", address: "", password: "" });
  const [err, setErr] = useState("");
  const isEdit = Boolean(initial?.id);

  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn" onClick={() => onSave(form, setErr)}>Save</button>
        </div>
      }
    >
      {err && <div className="error" style={{ marginBottom: 10 }}>{err}</div>}

      <div className="form">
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
        <label>
          <div className="muted">{isEdit ? "New Password (optional)" : "Password"}</div>
          <input type="password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} />
        </label>
      </div>
      <div className="muted" style={{ marginTop: 10, fontSize: 12 }}>
        Admins use the same login system, with role = ADMIN.
      </div>
    </Modal>
  );
}

export default function AdminAdmins() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState(null);

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const q = new URLSearchParams({
        ...filters,
        page: "1",
        limit: "50",
        sortBy: "createdAt",
        sortDir: "desc",
      });
      const data = await api(`/admin/admins?${q.toString()}`, { token });
      setItems(data.items || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function onCreate(form, setFormErr) {
    try {
      setFormErr("");
      await api("/admin/users", { token, method: "POST", body: { ...form, role: "ADMIN" } });
      setCreateOpen(false);
      await load();
    } catch (e) {
      setFormErr(e.message);
    }
  }

  async function onEdit(form, setFormErr) {
    try {
      setFormErr("");
      const body = { name: form.name, email: form.email, address: form.address, role: "ADMIN" };
      if (form.password) body.password = form.password;
      await api(`/admin/users/${edit.id}`, { token, method: "PUT", body });
      setEdit(null);
      await load();
    } catch (e) {
      setFormErr(e.message);
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h3 style={{ marginTop: 0 }}>Admins</h3>
            <div className="muted">Manage administrator accounts.</div>
          </div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-outline" onClick={load} disabled={loading}>{loading ? "Loading…" : "Refresh"}</button>
            <button className="btn" onClick={() => setCreateOpen(true)}>Add Admin</button>
          </div>
        </div>

        {err && <div className="error" style={{ marginTop: 10 }}>{err}</div>}

        <div className="grid" style={{ marginTop: 10 }}>
          <input placeholder="Filter Name" value={filters.name} onChange={(e) => setFilters(f => ({ ...f, name: e.target.value }))} />
          <input placeholder="Filter Email" value={filters.email} onChange={(e) => setFilters(f => ({ ...f, email: e.target.value }))} />
          <input placeholder="Filter Address" value={filters.address} onChange={(e) => setFilters(f => ({ ...f, address: e.target.value }))} />
          <div />
        </div>
        <button className="btn" style={{ marginTop: 10 }} onClick={load}>Apply</button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Address</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.address}</td>
                <td>
                  <button className="btn btn-outline" onClick={() => setEdit(u)}>Edit</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan="4" className="muted">No admins found.</td></tr>}
          </tbody>
        </table>
      </div>

      {createOpen && <AdminForm title="Add Admin" onCancel={() => setCreateOpen(false)} onSave={onCreate} />}
      {edit && <AdminForm title="Edit Admin" initial={{ ...edit, password: "" }} onCancel={() => setEdit(null)} onSave={onEdit} />}
    </div>
  );
}
