import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function OwnerRatings() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const data = await api("/owner/ratings", { token });
        setItems(data.items || []);
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) =>
      [r.storeName, r.name, r.email].some((x) => String(x).toLowerCase().includes(q))
    );
  }, [items, search]);

  return (
    <div className="stack">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Raters</h3>
        <div className="muted">Users who submitted ratings for your stores.</div>

        {err && <div className="error" style={{ marginTop: 10 }}>{err}</div>}

        <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
          <input
            style={{ flex: 1, minWidth: 250 }}
            placeholder="Search by store, user name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <table className="table" style={{ marginTop: 10 }}>
          <thead>
            <tr>
              <th>Store</th>
              <th>User</th>
              <th>Email</th>
              <th>Rating</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, idx) => (
              <tr key={idx}>
                <td>{r.storeName}</td>
                <td>{r.name}</td>
                <td>{r.email}</td>
                <td>⭐ {r.rating}</td>
                <td className="muted">{new Date(r.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="5" className="muted">No ratings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
