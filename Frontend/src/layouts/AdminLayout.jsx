import React from "react";
import AppShell from "./AppShell.jsx";
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  History,
  ShieldCheck,
} from "lucide-react";

const ADMIN_NAV = [
  { name: "Control Center", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Users Directory", href: "/admin/users", icon: Users },
  { name: "Released Assets", href: "/admin/access-requests", icon: ShieldAlert },
  { name: "Audit Trail", href: "/admin/audit-logs", icon: History },
];

const AdminLayout = () => {
  return (
    <AppShell
      navigation={ADMIN_NAV}
      homePath="/admin/dashboard"
      brandSubtitle="Oversight console"
      roleLabel="System administrator"
      seal
      topStatus={
        <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--accent-seal-border)] bg-[var(--accent-seal-tint)] text-xs font-medium text-[var(--accent-seal)]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Administrative oversight</span>
        </div>
      }
    />
  );
};

export default AdminLayout;
