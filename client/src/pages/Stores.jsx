import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";
import RatingModal from "../components/RatingModal.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

export default function Stores() {
  const { token, user } = useAuth();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canRate = user?.role === "USER";

  // rating modal state
  const [activeStore, setActiveStore] = useState(null);
  const [pendingRating, setPendingRating] = useState(null);

  const filteredQuery = useMemo(() => {
    const q = search.trim();
    // We'll reuse backend name/address filters by sending the same query in both fields for a simple UX.
    return { name: q, address: q };
  }, [search]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const q = new URLSearchParams({
        name: filteredQuery.name,
        address: filteredQuery.address,
        sortBy,
        sortDir,
        page: "1",
        limit: "50",
      });
      const data = await api(`/stores?${q.toString()}`, { token });
      setItems(data.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []); // initial load

  async function submitRating(store, rating) {
    await api(`/stores/${store.id}/rating`, { method: "POST", token, body: { rating: Number(rating) } });
    await load();
  }

  return (
    <div className="stack">
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h3 style={{ marginTop: 0 }}>Stores Rating</h3>
            <div className="muted">Search stores and submit your rating (1–5).</div>
          </div>
          <button className="btn btn-outline" onClick={load} disabled={loading}>
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>

        <div className="row" style={{ marginTop: 10, gap: 10 }}>
          <input
            style={{ flex: 1, minWidth: 240 }}
            placeholder="Search by store name or address…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div style={{ display: "flex", gap: 10 }}>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="createdAt">Created</option>
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="address">Address</option>
            </select>

            <select value={sortDir} onChange={(e) => setSortDir(e.target.value)}>
              <option value="desc">desc</option>
              <option value="asc">asc</option>
            </select>

            <button className="btn" onClick={load} disabled={loading}>
              Apply
            </button>
          </div>
        </div>

        {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Store</th>
              <th>Address</th>
              <th>Overall Rating</th>
              <th>Your Rating</th>
              <th style={{ width: 220 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td>
                  <div style={{ fontWeight: 700 }}>{s.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{s.email}</div>
                </td>
                <td>{s.address}</td>
                <td>{s.overallRating == null ? "-" : Number(s.overallRating).toFixed(2)}</td>
                <td>{s.myRating ?? "-"}</td>
                <td>
                  {canRate ? (
                    <button className="btn" onClick={() => setActiveStore(s)}>
                      {s.myRating ? "Update rating" : "Rate store"}
                    </button>
                  ) : (
                    <span className="muted">Only normal users can rate</span>
                  )}
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr><td colSpan="5" className="muted">No stores found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {activeStore && (
        <RatingModal
          store={activeStore}
          initialRating={activeStore.myRating}
          onCancel={() => setActiveStore(null)}
          onConfirm={(r) => {
            setPendingRating(r);
          }}
        />
      )}

      {activeStore && pendingRating != null && (
        <ConfirmModal
          title="Confirm rating"
          message={
            <div>
              Confirm your rating <b>⭐ {pendingRating}</b> for <b>{activeStore.name}</b>?
            </div>
          }
          onCancel={() => setPendingRating(null)}
          onConfirm={async () => {
            try {
              await submitRating(activeStore, pendingRating);
              setPendingRating(null);
              setActiveStore(null);
            } catch (e) {
              alert(e.message);
            }
          }}
        />
      )}
    </div>
  );
}
