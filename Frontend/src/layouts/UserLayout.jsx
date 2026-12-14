import React from "react";
import { Link } from "react-router-dom";
import AppShell from "./AppShell.jsx";
import {
  LayoutDashboard,
  FolderLock,
  Users,
  BookOpen,
  ShieldAlert,
  User as UserIcon,
  Activity,
} from "lucide-react";

const USER_NAV = [
  { name: "Dashboard", href: "/user/dashboard", icon: LayoutDashboard },
  { name: "Vault Assets", href: "/user/assets", icon: FolderLock },
  { name: "Trusted Nominees", href: "/user/nominees", icon: Users },
  { name: "Inheritance Policies", href: "/user/policies", icon: BookOpen },
  { name: "Released Assets", href: "/user/access-requests", icon: ShieldAlert },
  { name: "Security & Profile", href: "/user/profile", icon: UserIcon },
];

const UserLayout = () => {
  return (
    <AppShell
      navigation={USER_NAV}
      homePath="/user/dashboard"
      brandSubtitle="Asset vault"
      roleLabel="Vault owner"
      topStatus={
        <Link
          to="/user/profile"
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Activity className="w-3.5 h-3.5 text-[var(--status-success)]" />
          <span>Inactivity monitor armed</span>
        </Link>
      }
      footerAction={
        <Link
          to="/user/profile"
          className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[var(--status-success)]" />
            <span>Pulse active</span>
          </span>
        </Link>
      }
    />
  );
};

export default UserLayout;
