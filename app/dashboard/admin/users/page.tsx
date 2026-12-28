"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/toast";

type UserItem = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  district?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
};

const roleFilters = [
  { key: "", label: "All" },
  { key: "user", label: "User" },
  { key: "operator", label: "Operator" },
  { key: "admin", label: "Admin" },
];

const roleBadgeClass: Record<string, string> = {
  admin: "bg-red-100 text-red-700",
  operator: "bg-pear text-navy",
  user: "bg-navy/10 text-navy",
};

const roleLabel: Record<string, string> = {
  admin: "Admin",
  operator: "Operator",
  user: "User",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${roleFilter}|${reloadKey}`;

  const [state, setState] = useState<{
    key: string;
    users: UserItem[];
    error: string;
  }>({ key: "", users: [], error: "" });

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loading = state.key !== requestKey;
  const users = state.users;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();
    const query = roleFilter ? `?role=${encodeURIComponent(roleFilter)}` : "";

    apiFetch(`/api/admin/users${query}`, { signal: controller.signal })
      .then((data: UserItem[]) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            users: Array.isArray(data) ? data : [],
            error: "",
          });
        }
      })
      .catch((err: unknown) => {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setState({
          key: requestKey,
          users: [],
          error:
            err instanceof Error ? err.message : "Failed to load users.",
        });
      });

    return () => controller.abort();
  }, [requestKey, roleFilter]);

  async function handleVerifyToggle(user: UserItem) {
    setNotice("");
    setActionError("");
    setUpdatingId(user._id);

    try {
      const nextVerified = !user.isVerified;
      await apiFetch(`/api/admin/users/${user._id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: nextVerified }),
      });
      const msg = nextVerified
        ? `${user.name} verified successfully.`
        : `${user.name} marked as unverified.`;
      setNotice(msg);
      toast.success(msg);
      setReloadKey((key) => key + 1);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update verification status.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Manage Users
      </h1>
      <p className="mt-1 text-sm text-navy/65">
        View all accounts and verify or unverify farmer group operators.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {roleFilters.map((filter) => (
          <button
            key={filter.key || "all"}
            type="button"
            onClick={() => setRoleFilter(filter.key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              roleFilter === filter.key
                ? "bg-pear text-navy"
                : "border border-navy/10 bg-white text-navy/70 hover:bg-pear/40 hover:text-navy"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
        >
          {notice}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading users...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white px-6 py-12 text-center text-sm text-navy/60">
          No users found.
        </div>
      ) : (
        <>
          <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">District</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Verification</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pear/60 text-xs font-bold text-navy">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={user.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(user.name)
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-navy">
                              {user.name}
                            </p>
                            {user.farmName && (
                              <p className="truncate text-xs text-navy/55">
                                {user.farmName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-navy/75">{user.email}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleBadgeClass[user.role] ?? "bg-slate-100 text-slate-700"}`}
                        >
                          {roleLabel[user.role] ?? user.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {user.district || "—"}
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "—"}
                      </td>
                      <td className="px-5 py-4">
                        {user.role === "operator" ? (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              user.isVerified
                                ? "bg-green-100 text-green-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {user.isVerified ? "Verified" : "Pending"}
                          </span>
                        ) : (
                          <span className="text-navy/40">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {user.role === "operator" ? (
                          <button
                            type="button"
                            disabled={updatingId === user._id}
                            onClick={() => handleVerifyToggle(user)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                              user.isVerified
                                ? "border border-red-300 text-red-600 hover:bg-red-50"
                                : "bg-navy text-ghost hover:bg-navy/90"
                            }`}
                          >
                            {updatingId === user._id
                              ? "Updating..."
                              : user.isVerified
                                ? "Unverify"
                                : "Verify"}
                          </button>
                        ) : (
                          <span className="text-navy/40">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:hidden">
            {users.map((user) => (
              <div
                key={user._id}
                className="rounded-2xl border border-navy/10 bg-white p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pear/60 text-xs font-bold text-navy">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(user.name)
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-navy/60">
                      {user.email}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleBadgeClass[user.role] ?? "bg-slate-100 text-slate-700"}`}
                      >
                        {roleLabel[user.role] ?? user.role}
                      </span>
                      {user.role === "operator" && (
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            user.isVerified
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {user.isVerified ? "Verified" : "Pending"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-navy/10 pt-3 text-xs">
                  <div>
                    <dt className="text-navy/50">District</dt>
                    <dd className="font-semibold text-navy">
                      {user.district || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy/50">Joined</dt>
                    <dd className="font-semibold text-navy">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </dd>
                  </div>
                </dl>

                {user.role === "operator" && (
                  <div className="mt-3 border-t border-navy/10 pt-3">
                    <button
                      type="button"
                      disabled={updatingId === user._id}
                      onClick={() => handleVerifyToggle(user)}
                      className={`w-full rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-60 ${
                        user.isVerified
                          ? "border border-red-300 text-red-600"
                          : "bg-navy text-ghost"
                      }`}
                    >
                      {updatingId === user._id
                        ? "Updating..."
                        : user.isVerified
                          ? "Unverify Operator"
                          : "Verify Operator"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
