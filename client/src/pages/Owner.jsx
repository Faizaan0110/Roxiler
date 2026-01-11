import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function Owner() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const d = await api("/owner/dashboard", { token });
      setData(d);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="stack">
      <div className="card">
        <h3>Owner Dashboard</h3>
        {error && <div className="error">{error}</div>}

        {!data ? (
          <div className="muted">Loading...</div>
        ) : (
          <>
            <div className="grid3">
              <div className="stat">
                <div className="muted">Store</div>
                <div className="big">{data.store.name}</div>
              </div>
              <div className="stat">
                <div className="muted">Average Rating</div>
                <div className="big">{data.avgRating == null ? "-" : Number(data.avgRating).toFixed(2)}</div>
              </div>
              <div className="stat">
                <div className="muted">Total Raters</div>
                <div className="big">{data.raters.length}</div>
              </div>
            </div>

            <h4 style={{ marginTop: 10 }}>Raters</h4>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Rating</th><th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {data.raters.map(r => (
                  <tr key={r.userId}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.rating}</td>
                    <td className="muted">{new Date(r.updatedAt).toLocaleString()}</td>
                  </tr>
                ))}
                {data.raters.length === 0 && (
                  <tr><td colSpan="4" className="muted">No ratings yet.</td></tr>
                )}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}
