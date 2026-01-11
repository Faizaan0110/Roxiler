import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Stores from "./pages/Stores.jsx";
import UpdatePassword from "./pages/UpdatePassword.jsx";
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import OwnerRatings from "./pages/OwnerRatings.jsx";

import AdminUsers from "./pages/AdminUsers.jsx";
import AdminStores from "./pages/AdminStores.jsx";
import AdminAdmins from "./pages/AdminAdmins.jsx";
import AdminUserDetails from "./pages/AdminUserDetails.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AppShell from "./components/AppShell.jsx";
import { useAuth } from "./state/auth.jsx";

function AuthedLayout() {
  return (
    <ProtectedRoute roles={["USER", "ADMIN", "OWNER"]}>
      <AppShell />
    </ProtectedRoute>
  );
}

export default function App() {
  const { isAuthed } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<AuthedLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/password" element={<UpdatePassword />} />

        {/* Admin */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:id"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminUserDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stores"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminStores />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/admins"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminAdmins />
            </ProtectedRoute>
          }
        />

        {/* Owner */}
        <Route
          path="/owner/ratings"
          element={
            <ProtectedRoute roles={["OWNER"]}>
              <OwnerRatings />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/home" replace />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthed ? "/home" : "/login"} replace />} />
    </Routes>
  );
}
