import React, { useEffect, useRef } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadCurrentUser } from "../features/auth/authSlice.js";

// Layouts
import AuthLayout from "../layouts/AuthLayout.jsx";
import UserLayout from "../layouts/UserLayout.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";

// Route Guards
import ProtectedRoute from "./ProtectedRoute.jsx";
import RoleRoute from "./RoleRoute.jsx";

// Public Pages
import Home from "../pages/Home.jsx";
import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";
import VerifyUserEmail from "../pages/auth/VerifyUserEmail.jsx";
import VerifyNomineeEmail from "../pages/auth/VerifyNomineeEmail.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";
import RecoverReleaseLink from "../pages/auth/RecoverReleaseLink.jsx";

// User Pages
import UserDashboard from "../pages/user/Dashboard.jsx";
import UserAssets from "../pages/user/Assets.jsx";
import UserNominees from "../pages/user/Nominees.jsx";
import UserPolicies from "../pages/user/Policies.jsx";
import UserAccessRequests from "../pages/user/AccessRequests.jsx";
import UserProfile from "../pages/user/Profile.jsx";

// Admin Pages
import AdminDashboard from "../pages/admin/Dashboard.jsx";
import AdminUsers from "../pages/admin/Users.jsx";
import AdminAccessClaims from "../pages/admin/AccessClaims.jsx";
import AdminLogs from "../pages/admin/AuditLogs.jsx";

// Public Verify & Release pages
import VerifyRespond from "../pages/auth/VerifyRespond.jsx";
import ReleasedInheritance from "../pages/auth/ReleasedInheritance.jsx";

const AppRoutes = () => {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);
  const hydratedTokenRef = useRef(null);

  useEffect(() => {
    if (token && !user && hydratedTokenRef.current !== token) {
      hydratedTokenRef.current = token;
      dispatch(loadCurrentUser());
    }
  }, [token, user, dispatch]);

  return (
    <Routes>
      {/* Home Landing Page */}
      <Route path="/" element={<Home />} />

      {/* Public/Auth Routes (redirect if already logged in) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Email Verification & Password Reset Routes (no auth redirect) */}
      <Route element={<AuthLayout redirectIfAuthenticated={false} />}>
        <Route path="/verify-email" element={<VerifyUserEmail />} />
        <Route path="/verify-nominee-email" element={<VerifyNomineeEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/recover-release" element={<RecoverReleaseLink />} />
      </Route>

      {/* Public Verification & Release Routes (No Auth Guard / No Redirect) */}
      <Route path="/verify-respond" element={<VerifyRespond />} />
      <Route path="/released-inheritance" element={<ReleasedInheritance />} />

      {/* Private/Protected Routes */}
      <Route element={<ProtectedRoute />}>
        
        {/* User Role Group */}
        <Route element={<RoleRoute allowedRole="USER" />}>
          <Route element={<UserLayout />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/assets" element={<UserAssets />} />
            <Route path="/user/nominees" element={<UserNominees />} />
            <Route path="/user/policies" element={<UserPolicies />} />
            <Route path="/user/access-requests" element={<UserAccessRequests />} />
            <Route path="/user/profile" element={<UserProfile />} />
          </Route>
        </Route>

        {/* Admin Role Group */}
        <Route element={<RoleRoute allowedRole="ADMIN" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/access-requests" element={<AdminAccessClaims />} />
            <Route path="/admin/audit-logs" element={<AdminLogs />} />
          </Route>
        </Route>

      </Route>

      {/* Wildcard redirection */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
