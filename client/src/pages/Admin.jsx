import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function Admin() {
  const { token } = useAuth();

  const [dash, setDash] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [tab, setTab] = useState("users");

  const [userFilters, setUserFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [storeFilters, setStoreFilters] = useState({ name: "", email: "", address: "" });

  const [error, setError] = useState("");

  async function loadDashboard() {
    const data = await api("/admin/dashboard", { token });
    setDash(data);
  }

  async function loadUsers() {
    const q = new URLSearchParams({
      ...userFilters,
      page: "1",
      limit: "50",
      sortBy: "createdAt",
      sortDir: "desc"
    });
    const data = await api(`/admin/users?${q.toString()}`, { token });
    setUsers(data.items);
  }

  async function loadStores() {
    const q = new URLSearchParams({
      ...storeFilters,
      page: "1",
      limit: "50",
      sortBy: "createdAt",
      sortDir: "desc"
    });
    const data = await api(`/admin/stores?${q.toString()}`, { token });
    setStores(data.items);
  }

  useEffect(() => {
    (async () => {
      try {
        setError("");
        await loadDashboard();
        await loadUsers();
        await loadStores();
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  return (
    <div className="stack">
      <div className="card">
        <h3>Admin Dashboard</h3>
        {dash ? (
          <div className="grid3">
            <div className="stat">
              <div className="muted">Total Users</div>
              <div className="big">{dash.totalUsers}</div>
            </div>
            <div className="stat">
              <div className="muted">Total Stores</div>
              <div className="big">{dash.totalStores}</div>
            </div>
            <div className="stat">
              <div className="muted">Total Ratings</div>
              <div className="big">{dash.totalRatings}</div>
            </div>
          </div>
        ) : (
          <div className="muted">Loading...</div>
        )}
        {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}
      </div>

      <div className="card">
        <div className="row">
          <button className={`btn ${tab === "users" ? "" : "btn-outline"}`} onClick={() => setTab("users")}>
            Users
          </button>
          <button className={`btn ${tab === "stores" ? "" : "btn-outline"}`} onClick={() => setTab("stores")}>
            Stores
          </button>
        </div>

        {tab === "users" && (
          <>
            <h4 style={{ marginTop: 10 }}>Users (filter)</h4>
            <div className="grid">
              <input placeholder="Name" value={userFilters.name} onChange={e => setUserFilters(f => ({ ...f, name: e.target.value }))} />
              <input placeholder="Email" value={userFilters.email} onChange={e => setUserFilters(f => ({ ...f, email: e.target.value }))} />
              <input placeholder="Address" value={userFilters.address} onChange={e => setUserFilters(f => ({ ...f, address: e.target.value }))} />
              <select value={userFilters.role} onChange={e => setUserFilters(f => ({ ...f, role: e.target.value }))}>
                <option value="">Role (all)</option>
                <option value="ADMIN">ADMIN</option>
                <option value="USER">USER</option>
                <option value="OWNER">OWNER</option>
              </select>
            </div>
            <button className="btn" onClick={loadUsers} style={{ marginTop: 10 }}>Apply</button>

            <table className="table" style={{ marginTop: 10 }}>
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>StoreId</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.address}</td>
                    <td>{u.role}</td>
                    <td className="muted">{u.storeId ?? "-"}</td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan="5" className="muted">No users found.</td></tr>}
              </tbody>
            </table>
          </>
        )}

        {tab === "stores" && (
          <>
            <h4 style={{ marginTop: 10 }}>Stores (filter)</h4>
            <div className="grid">
              <input placeholder="Name" value={storeFilters.name} onChange={e => setStoreFilters(f => ({ ...f, name: e.target.value }))} />
              <input placeholder="Email" value={storeFilters.email} onChange={e => setStoreFilters(f => ({ ...f, email: e.target.value }))} />
              <input placeholder="Address" value={storeFilters.address} onChange={e => setStoreFilters(f => ({ ...f, address: e.target.value }))} />
            </div>
            <button className="btn" onClick={loadStores} style={{ marginTop: 10 }}>Apply</button>

            <table className="table" style={{ marginTop: 10 }}>
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Address</th><th>Rating</th><th>Count</th>
                </tr>
              </thead>
              <tbody>
                {stores.map(s => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.address}</td>
                    <td>{s.overallRating == null ? "-" : Number(s.overallRating).toFixed(2)}</td>
                    <td>{s.ratingCount}</td>
                  </tr>
                ))}
                {stores.length === 0 && <tr><td colSpan="5" className="muted">No stores found.</td></tr>}
              </tbody>
            </table>
          </>
        )}
      </div>

      <div className="card">
        <h4>Admin Create (optional)</h4>
        <p className="muted">
          This minimal UI doesn’t include create forms yet.
          You already have endpoints: POST /admin/stores and POST /admin/users.
          Add forms later if you want.
        </p>
      </div>
    </div>
  );
}
