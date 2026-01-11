import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

function UserForm({ initial, onSave, onCancel, title }) {
  const [form, setForm] = useState(() => initial || { name: "", email: "", address: "", role: "USER", password: "" });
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
          <div className="muted">Role</div>
          <select value={form.role} onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}>
            <option value="USER">USER</option>
            <option value="OWNER">OWNER</option>
          </select>
        </label>

        <label>
          <div className="muted">{isEdit ? "New Password (optional)" : "Password"}</div>
          <input type="password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} />
          <div className="muted" style={{ fontSize: 12 }}>8–16 chars, 1 uppercase, 1 special character</div>
        </label>
      </div>

      <div className="muted" style={{ marginTop: 10, fontSize: 12 }}>
        Note: Name must be 20–60 chars; address ≤ 400 chars.
      </div>
    </Modal>
  );
}

export default function AdminUsers() {
  const { token } = useAuth();
  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(null);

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
      const data = await api(`/admin/users?${q.toString()}`, { token });
      // keep only USER/OWNER here
      setItems((data.items || []).filter((u) => u.role !== "ADMIN"));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const shown = useMemo(() => items, [items]);

  async function onCreate(form, setFormErr) {
    try {
      setFormErr("");
      await api("/admin/users", { token, method: "POST", body: form });
      setCreateOpen(false);
      await load();
    } catch (e) {
      setFormErr(e.message);
    }
  }

  async function onEdit(form, setFormErr) {
    try {
      setFormErr("");
      const body = { name: form.name, email: form.email, address: form.address, role: form.role };
      if (form.password) body.password = form.password;
      await api(`/admin/users/${editUser.id}`, { token, method: "PUT", body });
      setEditUser(null);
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
            <h3 style={{ marginTop: 0 }}>Users</h3>
            <div className="muted">Manage normal users and store owners.</div>
          </div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-outline" onClick={load} disabled={loading}>{loading ? "Loading…" : "Refresh"}</button>
            <button className="btn" onClick={() => setCreateOpen(true)}>Add User</button>
          </div>
        </div>

        {err && <div className="error" style={{ marginTop: 10 }}>{err}</div>}

        <div className="grid" style={{ marginTop: 10 }}>
          <input placeholder="Filter Name" value={filters.name} onChange={(e) => setFilters(f => ({ ...f, name: e.target.value }))} />
          <input placeholder="Filter Email" value={filters.email} onChange={(e) => setFilters(f => ({ ...f, email: e.target.value }))} />
          <input placeholder="Filter Address" value={filters.address} onChange={(e) => setFilters(f => ({ ...f, address: e.target.value }))} />
          <select value={filters.role} onChange={(e) => setFilters(f => ({ ...f, role: e.target.value }))}>
            <option value="">Role (all)</option>
            <option value="USER">USER</option>
            <option value="OWNER">OWNER</option>
          </select>
        </div>

        <button className="btn" style={{ marginTop: 10 }} onClick={load}>Apply</button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id}>
                <td><Link to={`/admin/users/${u.id}`}>{u.name}</Link></td>
                <td>{u.email}</td>
                <td>{u.address}</td>
                <td>{u.role}</td>
                <td>
                  <div className="row" style={{ justifyContent: "flex-start" }}>
                    <button className="btn btn-outline" onClick={() => setEditUser(u)}>Edit</button>
                  </div>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan="5" className="muted">No users found.</td></tr>}
          </tbody>
        </table>
      </div>

      {createOpen && (
        <UserForm
          title="Add User"
          onCancel={() => setCreateOpen(false)}
          onSave={onCreate}
        />
      )}

      {editUser && (
        <UserForm
          title="Edit User"
          initial={{ ...editUser, password: "" }}
          onCancel={() => setEditUser(null)}
          onSave={onEdit}
        />
      )}

      {confirmOpen && (
        <ConfirmModal
          message="Confirm?"
          onCancel={() => setConfirmOpen(null)}
          onConfirm={() => setConfirmOpen(null)}
        />
      )}
    </div>
  );
}
