import React from "react";
import { Outlet } from "react-router-dom";
import TopBar from "./TopBar.jsx";

export default function AppShell() {
  return (
    <>
      <TopBar />
      <div className="container" style={{ paddingTop: 18 }}>
        <Outlet />
      </div>
    </>
  );
}
