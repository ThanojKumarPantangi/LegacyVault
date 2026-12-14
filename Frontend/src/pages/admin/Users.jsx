import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsers } from "../../features/admin/adminSlice.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Badge from "../../components/common/Badge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import { TableSkeleton } from "../../components/common/Skeleton.jsx";
import { Users as UsersIcon, Mail, Calendar, Activity, Search } from "lucide-react";

const Users = () => {
  const dispatch = useDispatch();
  const { users = [], usersPagination, loading, error } = useSelector((state) => state.admin);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    dispatch(fetchUsers({ page, limit: 15, search: debouncedSearch }));
  }, [dispatch, page, debouncedSearch]);

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User access directory"
        subtitle="Oversight of registered vault owners, nominees, and administrative accounts."
      />

      {/* Search Bar */}
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3 flex items-center gap-3"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
          />
        </div>
      </div>

      {loading && users.length === 0 ? (
        <TableSkeleton rows={5} />
      ) : error && users.length === 0 ? (
        <ErrorState
          title="Unable to load user directory"
          message={error}
          onRetry={() => dispatch(fetchUsers())}
        />
      ) : users.length === 0 ? (
        <EmptyState
          title="No registered users"
          description="Registered vault owner and administrator accounts will appear here."
          icon={UsersIcon}
        />
      ) : (
        <div
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
              <UsersIcon className="w-4 h-4 text-[var(--accent-seal)]" />
              <span>Registered accounts</span>
            </h2>
            <span className="text-xs font-mono tabular-nums px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              {usersPagination?.total ?? users.length} {(usersPagination?.total ?? users.length) === 1 ? "user" : "users"}
            </span>
          </div>

          {/* Mobile Stacked List */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {users.map((u) => (
              <div key={u._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--text-primary)] shrink-0">
                      {getInitials(u.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{u.email}</p>
                    </div>
                  </div>
                  <Badge status={u.role === "ADMIN" ? "seal" : "released"}>{u.role}</Badge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[var(--status-success)]" />
                    {u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleString() : "Never"}
                  </span>
                  <span>Created {new Date(u.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)]">
                  <th className="px-6 py-3">User identity</th>
                  <th className="px-6 py-3">Email address</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Last pulse recorded</th>
                  <th className="px-6 py-3 text-right">Created date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {users.map((u) => (
                  <tr
                    key={u._id}
                    className="hover:bg-[var(--bg-subtle)]/50 transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--text-primary)] shrink-0">
                          {getInitials(u.name)}
                        </div>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                        <span>{u.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge status={u.role === "ADMIN" ? "seal" : "released"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
                        <span>
                          {u.lastActiveAt
                            ? new Date(u.lastActiveAt).toLocaleString()
                            : "Never"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[var(--text-muted)] font-mono tabular-nums text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pagination={usersPagination}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      )}
    </div>
  );
};

export default Users;
