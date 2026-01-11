import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../state/auth.jsx";

function Tile({ to, title, subtitle }) {
  return (
    <Link to={to} className="tile">
      <div className="tileTitle">{title}</div>
      <div className="tileSub">{subtitle}</div>
    </Link>
  );
}

function BarChart({ items }) {
  const max = useMemo(() => Math.max(1, ...items.map(i => i.avgRating || 0)), [items]);
  return (
    <div className="barChart">
      {items.map((s) => (
        <div key={s.id} className="barRow">
          <div className="barLabel">
            <div className="barName">{s.name}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              Avg: {s.avgRating == null ? "-" : Number(s.avgRating).toFixed(2)} • Ratings: {s.ratingCount}
            </div>
          </div>
          <div className="barTrack">
            <div className="barFill" style={{ width: `${((s.avgRating || 0) / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const { token, user } = useAuth();
  const [adminDash, setAdminDash] = useState(null);
  const [ownerData, setOwnerData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        if (user?.role === "ADMIN") {
          const d = await api("/admin/dashboard", { token });
          setAdminDash(d);
        }
        if (user?.role === "OWNER") {
          const d = await api("/owner/analytics", { token });
          setOwnerData(d);
        }
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, [user?.role]);

  return (
    <div className="stack">
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h3 style={{ margin: 0 }}>Home</h3>
            <div className="muted">Welcome back, <b>{user?.name}</b>.</div>
          </div>
          <Link className="btn btn-outline" to="/stores">Go to Stores Rating</Link>
        </div>

        {err && <div className="error" style={{ marginTop: 10 }}>{err}</div>}
      </div>

      {user?.role === "USER" && (
        <div className="card">
          <h4 style={{ marginTop: 0 }}>Quick actions</h4>
          <div className="grid3">
            <Tile to="/stores" title="Stores Rating" subtitle="Search stores and submit your rating (1–5)." />
            <Tile to="/profile" title="My Profile" subtitle="Update your details and password." />
            <Tile to="/stores" title="My Ratings" subtitle="See and edit your submitted ratings in the store list." />
          </div>
        </div>
      )}

      {user?.role === "ADMIN" && (
        <>
          <div className="card">
            <h4 style={{ marginTop: 0 }}>System Overview</h4>
            {adminDash ? (
              <div className="grid3">
                <div className="stat">
                  <div className="muted">Total Users</div>
                  <div className="big">{adminDash.totalUsers}</div>
                </div>
                <div className="stat">
                  <div className="muted">Total Stores</div>
                  <div className="big">{adminDash.totalStores}</div>
                </div>
                <div className="stat">
                  <div className="muted">Total Ratings</div>
                  <div className="big">{adminDash.totalRatings}</div>
                </div>
              </div>
            ) : (
              <div className="muted">Loading…</div>
            )}
          </div>

          <div className="card">
            <h4 style={{ marginTop: 0 }}>Admin tools</h4>
            <div className="grid3">
              <Tile to="/admin/users" title="Users" subtitle="View, add, and edit normal users and owners." />
              <Tile to="/admin/stores" title="Stores" subtitle="View, add, and edit stores. Assign owners." />
              <Tile to="/admin/admins" title="Admins" subtitle="Manage admin users." />
            </div>
          </div>
        </>
      )}

      {user?.role === "OWNER" && (
        <>
          <div className="card">
            <h4 style={{ marginTop: 0 }}>Owner analytics</h4>
            {ownerData ? (
              <>
                <div className="grid3">
                  <div className="stat">
                    <div className="muted">Total Stores</div>
                    <div className="big">{ownerData.totalStores}</div>
                  </div>
                  <div className="stat">
                    <div className="muted">Total Ratings</div>
                    <div className="big">{ownerData.totalRatings}</div>
                  </div>
                  <div className="stat">
                    <div className="muted">Average Rating</div>
                    <div className="big">
                      {(() => {
                        const stores = ownerData.stores || [];
                        const total = stores.reduce((a, s) => a + (s.ratingCount || 0), 0);
                        const sum = stores.reduce((a, s) => a + (s.avgRating || 0) * (s.ratingCount || 0), 0);
                        return total ? (sum / total).toFixed(2) : "-";
                      })()}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <div className="muted">Average rating by store</div>
                  <BarChart items={ownerData.stores || []} />
                </div>
              </>
            ) : (
              <div className="muted">Loading…</div>
            )}
          </div>

          <div className="card">
            <h4 style={{ marginTop: 0 }}>Owner tools</h4>
            <div className="grid3">
              <Tile to="/stores" title="Stores Rating" subtitle="Browse all stores (and rate others if you want)." />
              <Tile to="/owner/ratings" title="Raters" subtitle="See who rated your stores and what they gave." />
              <Tile to="/profile" title="My Profile" subtitle="Update your details and password." />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
