import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../state/auth.jsx";

function IconButton({ to, title, children }) {
  return (
    <Link to={to} title={title} className="iconBtn" aria-label={title}>
      {children}
    </Link>
  );
}

export default function TopBar() {
  const { isAuthed, user, logout } = useAuth();
  const nav = useNavigate();

  if (!isAuthed) return null;

  return (
    <div className="topbar">
      <div className="topbarInner">
        <div className="topbarLeft">
          <IconButton to="/home" title="Home">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5Z" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </IconButton>
        </div>

        <div className="topbarCenter">
          <Link className="brandLink" to="/stores">Stores Rating</Link>
        </div>

        <div className="topbarRight">
          <IconButton to="/profile" title="Profile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M20 21a8 8 0 1 0-16 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
              <path d="M12 12a4 4 0 1 0-0.001-8.001A4 4 0 0 0 12 12Z" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </IconButton>

          {/* Quick role badge */}
          <span className="rolePill" title={user?.email}>{user?.role}</span>

          {/* Logout is intentionally kept in Profile page per your spec.
              This button is hidden, but leaving helper method here for future. */}
          <button
            className="srOnly"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
