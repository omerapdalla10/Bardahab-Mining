"use client";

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
    load();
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

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold">Users</h1>

      <form onSubmit={handleInvite} className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="name" className="block text-sm">
            Name
          </label>
          <input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-sm border border-graphite/30 bg-white px-2 py-1.5 text-sm"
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
            className="rounded-sm border border-graphite/30 bg-white px-2 py-1.5 text-sm"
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
            className="rounded-sm border border-graphite/30 bg-white px-2 py-1.5 text-sm"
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
          className="rounded-sm bg-gold px-4 py-1.5 text-sm font-medium text-graphite disabled:opacity-60"
        >
          {busy ? "Sending…" : "Invite"}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

      <div className="mt-6 overflow-x-auto rounded-sm border border-graphite/15 bg-white">
        <table className="w-full text-left text-sm">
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
