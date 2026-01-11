import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

export default function AdminUserDetails() {
  const { token } = useAuth();
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const res = await api(`/admin/users/${id}`, { token });
        setData(res);
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, [id]);

  return (
    <div className="stack">
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h3 style={{ margin: 0 }}>User Details</h3>
          <Link className="btn btn-outline" to="/admin/users">← Back</Link>
        </div>

        {!data && !err && <div className="muted" style={{ marginTop: 10 }}>Loading…</div>}
        {err && <div className="error" style={{ marginTop: 10 }}>{err}</div>}

        {data && (
          <>
            <table className="table" style={{ marginTop: 10 }}>
              <tbody>
                <tr><th style={{ width: 180 }}>Name</th><td>{data.name}</td></tr>
                <tr><th>Email</th><td>{data.email}</td></tr>
                <tr><th>Address</th><td>{data.address}</td></tr>
                <tr><th>Role</th><td>{data.role}</td></tr>
                <tr><th>User ID</th><td className="muted">{data.id}</td></tr>
              </tbody>
            </table>

            {data.role === "OWNER" && (
              <div style={{ marginTop: 14 }}>
                <h4 style={{ marginTop: 0 }}>Owner Stores</h4>

                {data.ownerSummary && (
                  <div className="grid3" style={{ marginBottom: 10 }}>
                    <div className="stat">
                      <div className="muted">Total Stores</div>
                      <div className="big">{data.ownerSummary.totalStores}</div>
                    </div>
                    <div className="stat">
                      <div className="muted">Total Ratings</div>
                      <div className="big">{data.ownerSummary.totalRatings}</div>
                    </div>
                    <div className="stat">
                      <div className="muted">Overall Avg Rating</div>
                      <div className="big">{data.ownerSummary.overallAvgRating ?? "-"}</div>
                    </div>
                  </div>
                )}

                <table className="table">
                  <thead>
                    <tr>
                      <th>Store</th>
                      <th>Address</th>
                      <th>Avg Rating</th>
                      <th>Ratings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.ownerStores || []).map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{s.name}</div>
                          <div className="muted" style={{ fontSize: 12 }}>{s.email}</div>
                        </td>
                        <td>{s.address}</td>
                        <td>{s.overallRating == null ? "-" : Number(s.overallRating).toFixed(2)}</td>
                        <td>{s.ratingCount}</td>
                      </tr>
                    ))}
                    {(data.ownerStores || []).length === 0 && (
                      <tr><td colSpan="4" className="muted">No stores assigned to this owner.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
