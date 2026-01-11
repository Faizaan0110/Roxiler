import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";
import Modal from "../components/Modal.jsx";

function StoreForm({ initial, onSave, onCancel, title }) {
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
          <div className="muted">Store Name</div>
          <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
        </label>
        <label>
          <div className="muted">Store Email</div>
          <input value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} />
        </label>
        <label>
          <div className="muted">Address</div>
          <textarea value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))} />
        </label>

        <label>
          <div className="muted">Owner ID (optional)</div>
          <input
            placeholder="UUID of an OWNER user"
          />
          <div className="muted" style={{ fontSize: 12 }}>
            Leave blank for unassigned. (We can upgrade this to a dropdown later.)
          </div>
        </label>
      </div>

      {!isEdit && (
        <div className="muted" style={{ marginTop: 10, fontSize: 12 }}>
          Tip: Create an OWNER user first, then paste their User ID here to assign ownership.
        </div>
      )}
    </Modal>
  );
}

export default function AdminStores() {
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
      const data = await api(`/admin/stores?${q.toString()}`, { token });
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
      const body = {
        name: form.name,
        email: form.email,
        address: form.address,
      };
      await api("/admin/stores", { token, method: "POST", body });
      setCreateOpen(false);
      await load();
    } catch (e) {
      setFormErr(e.message);
    }
  }

  async function onEdit(form, setFormErr) {
    try {
      setFormErr("");
      const body = {
        name: form.name,
        email: form.email,
        address: form.address,
      };
      await api(`/admin/stores/${edit.id}`, { token, method: "PUT", body });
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
            <h3 style={{ marginTop: 0 }}>Stores</h3>
            <div className="muted">Manage stores and assign owners.</div>
          </div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-outline" onClick={load} disabled={loading}>{loading ? "Loading…" : "Refresh"}</button>
            <button className="btn" onClick={() => setCreateOpen(true)}>Add Store</button>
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
              <th>Store</th><th>Email</th><th>Address</th><th>Rating</th><th>Ratings</th><th>OwnerId</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td><div style={{ fontWeight: 700 }}>{s.name}</div><div className="muted" style={{ fontSize: 12 }}>{s.id}</div></td>
                <td>{s.email}</td>
                <td>{s.address}</td>
                <td>{s.overallRating == null ? "-" : Number(s.overallRating).toFixed(2)}</td>
                <td>{s.ratingCount}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan="7" className="muted">No stores found.</td></tr>}
          </tbody>
        </table>
      </div>

      {createOpen && <StoreForm title="Add Store" onCancel={() => setCreateOpen(false)} onSave={onCreate} />}
      {edit && <StoreForm title="Edit Store" initial={edit} onCancel={() => setEdit(null)} onSave={onEdit} />}
    </div>
  );
}