"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useState } from "react";
import { ROLE_LABELS, STAFF_ROLES, type StaffRole } from "@bardahab/shared";
import { apiFetch, ApiError } from "@/lib/admin/api";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
  lastSignInAt: string | null;
}

export default function UsersPage() {
  const [loaded, setLoaded] = useState(false);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("inquiry_handler");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const result = await apiFetch<{ users: UserRow[] }>("/admin/users");
    setUsers(result.users);
  }

  useEffect(() => {
    load().finally(() => setLoaded(true));
  }, []);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/admin/users", { method: "POST", body: JSON.stringify({ name, email, role }) });
      setName("");
      setEmail("");
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(user: UserRow) {
    await apiFetch(`/admin/users/${user._id}`, {
      method: "PATCH",
      body: JSON.stringify({ active: !user.active }),
    });
    load();
  }

  if (!loaded) return <AdminSkeleton kind="table" />;

  return (
    <div>
      <h1 className="admin-title">Users</h1>

      <form onSubmit={handleInvite} className="admin-card mt-5 flex flex-wrap items-end gap-3 p-5">
        <div>
          <label htmlFor="name" className="block text-sm">
            Name
          </label>
          <input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="role" className="block text-sm">
            Role
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as StaffRole)}
            className="admin-field"
          >
            {STAFF_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="admin-btn"
        >
          {busy ? "Sending…" : "Invite"}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

      <div className="mt-6 admin-card overflow-x-auto">
        <table className="admin-table w-full text-left text-sm">
          <thead>
            <tr className="border-b border-graphite/15">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Last sign-in</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-graphite/10">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{ROLE_LABELS[u.role]}</td>
                <td className="p-3">{u.active ? "Active" : "Disabled"}</td>
                <td className="p-3">{u.lastSignInAt ? new Date(u.lastSignInAt).toLocaleString() : "Never"}</td>
                <td className="p-3">
                  <button type="button" onClick={() => toggleActive(u)} className="text-sm underline">
                    {u.active ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
