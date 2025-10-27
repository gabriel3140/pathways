// usermanagement.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Edit, Trash2, Search, Shield, UserCog, Mail, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

// ✅ bring your app shell back
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

/* ---------------- JSON guard ---------------- */
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  const data = isJson ? await res.json() : { message: await res.text() };
  if (!res.ok || (isJson && (data?.success === false || data?.ok === false))) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

import { getApiBase } from "@/lib/apiBase";
const API = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

const ROLES = ["Super Admin", "Admin", "Dean", "OJT Coordinator", "AILPO", "Partner"];
const STATUSES = ["Active", "Inactive"];

// ✅ Radix Select cannot use empty-string values; use a sentinel
const ALL = "ALL";

function Badge({ children, color = "gray" }) {
  const palette = {
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    gray: "bg-gray-100 text-gray-800",
    blue: "bg-blue-100 text-blue-800",
    purple: "bg-purple-100 text-purple-800",
  };
  return (
    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${palette[color] || palette.gray}`}>
      {children}
    </span>
  );
}

export default function UserManagement() {
  /* ---------------- State ---------------- */
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  // Filters and search
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  // Form modal-ish card
  const [openForm, setOpenForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    department: "",
    company: "",
    password: "",
    status: "Active",
  });
  const [submitting, setSubmitting] = useState(false);

  /* ---------------- Effects ---------------- */
  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (ok || err) {
      const t = setTimeout(() => { setOk(""); setErr(""); }, 4000);
      return () => clearTimeout(t);
    }
  }, [ok, err]);

  /* ---------------- API ---------------- */
  async function loadUsers() {
    setLoading(true);
    setErr("");
    try {
      const d = await fetchJSON(`${API}/api/users`);
      setUsers(d.data || []);
    } catch (e) {
      setErr(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  async function createUser(payload) {
    setSubmitting(true);
    setErr("");
    try {
      await fetchJSON(`${API}/api/users`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setOk("User created");
      await loadUsers();
      closeForm();
    } catch (e) {
      setErr(e.message || "Create failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateUser(id, payload) {
    setSubmitting(true);
    setErr("");
    try {
      await fetchJSON(`${API}/api/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setOk("User updated");
      await loadUsers();
      closeForm();
    } catch (e) {
      setErr(e.message || "Update failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteUser(id) {
    if (!window.confirm("Delete this user? This cannot be undone.")) return;
    setErr("");
    try {
      await fetchJSON(`${API}/api/users/${id}`, { method: "DELETE" });
      setOk("User deleted");
      await loadUsers();
    } catch (e) {
      setErr(e.message || "Delete failed");
    }
  }

  /* ---------------- Handlers ---------------- */
  function openCreate() {
    setEditingId(null);
    setForm({
      name: "",
      email: "",
      role: "",
      department: "",
      company: "",
      password: "",
      status: "Active",
    });
    setOpenForm(true);
  }

  function openEdit(user) {
    setEditingId(user.id);
    setForm({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "",
      department: user.department || "",
      company: user.company || "",
      password: "", // leave blank to keep
      status: user.status || "Active",
    });
    setOpenForm(true);
  }

  function closeForm() {
    setOpenForm(false);
    setEditingId(null);
    setForm({
      name: "",
      email: "",
      role: "",
      department: "",
      company: "",
      password: "",
      status: "Active",
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.role || !form.status) {
      setErr("Please complete required fields.");
      return;
    }
    if (!editingId && !form.password) {
      setErr("Password is required when creating a user.");
      return;
    }

    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      status: form.status,
      department: form.role === "Dean" || form.role === "OJT Coordinator" ? (form.department || null) : null,
      company: form.role === "Partner" ? (form.company || null) : null,
    };
    if (form.password) payload.password = form.password;

    if (editingId) updateUser(editingId, payload);
    else createUser(payload);
  }

  /* ---------------- Derived list ---------------- */
  const shown = useMemo(() => {
    let list = users.slice();
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        u =>
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.role?.toLowerCase().includes(q) ||
          u.department?.toLowerCase().includes(q) ||
          u.company?.toLowerCase().includes(q)
      );
    }
    if (roleFilter !== ALL) list = list.filter(u => u.role === roleFilter);
    if (statusFilter !== ALL) list = list.filter(u => u.status === statusFilter);
    return list;
  }, [users, query, roleFilter, statusFilter]);

  /* ---------------- UI (with Header + Sidebar restored) ---------------- */
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 overflow-auto bg-gradient-to-b from-white to-amber-50">
          {/* Page header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <UserCog className="h-6 w-6 text-blue-600" />
                User Management
              </h1>
              <p className="text-muted-foreground">Create and manage administrator & partner accounts.</p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-2" /> New User
            </Button>
          </div>

          {/* Alerts */}
          {ok ? (
            <div className="mb-4 rounded border border-green-300 bg-green-50 px-4 py-2 text-sm text-green-800">
              {ok}
            </div>
          ) : null}
          {err ? (
            <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-800">
              {err}
            </div>
          ) : null}

          {/* Filters */}
          <div className="bg-white border rounded-lg p-4 mb-6">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="md:col-span-2">
                <Label className="text-sm">Search</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name, email, role, department, company…"
                    className="pl-8"
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm">Role</Label>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>All</SelectItem>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>All</SelectItem>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Name & Email</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Department / Company</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Created</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">Loading…</td>
                    </tr>
                  ) : shown.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">No users found.</td>
                    </tr>
                  ) : (
                    shown.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-sm">{u.name}</div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {u.email}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge color="blue">
                            <Shield className="h-3 w-3 mr-1" />
                            {u.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {u.role === "Partner" ? (
                            <span className="inline-flex items-center gap-1">
                              <Briefcase className="h-3 w-3" /> {u.company || "—"}
                            </span>
                          ) : (
                            u.department || "—"
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {u.status === "Active" ? (
                            <Badge color="green">Active</Badge>
                          ) : (
                            <Badge color="red">Inactive</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {u.createdAt ? new Date(u.createdAt).toLocaleString() : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEdit(u)}
                              className="gap-1"
                            >
                              <Edit className="h-4 w-4" /> Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteUser(u.id)}
                              className="gap-1"
                            >
                              <Trash2 className="h-4 w-4" /> Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Create / Edit Form (inline card) */}
          {openForm && (
            <div className="mt-6 bg-white border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">{editingId ? "Edit User" : "Create User"}</h2>
              <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full name"
                    required
                  />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="user@example.com"
                    required
                  />
                </div>
                <div>
                  <Label>Role *</Label>
                  <Select value={form.role} onValueChange={(v) => setForm((p) => ({ ...p, role: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose role" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Status *</Label>
                  <Select value={form.status} onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {(form.role === "Dean" || form.role === "OJT Coordinator") && (
                  <div className="md:col-span-2">
                    <Label>Department</Label>
                    <Input
                      value={form.department}
                      onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                      placeholder="e.g., SACE, SABM, SAHS"
                    />
                  </div>
                )}
                {form.role === "Partner" && (
                  <div className="md:col-span-2">
                    <Label>Company</Label>
                    <Input
                      value={form.company}
                      onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                      placeholder="e.g., ACME Corp."
                    />
                  </div>
                )}

                <div className="md:col-span-2">
                  <Label>{editingId ? "Password (leave blank to keep)" : "Password *"}</Label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder={editingId ? "•••••••• (unchanged if blank)" : "Minimum 6 characters"}
                  />
                </div>

                <div className="md:col-span-2 flex items-center justify-end gap-3">
                  <Button type="button" variant="outline" onClick={closeForm}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700">
                    {submitting ? "Saving…" : editingId ? "Update User" : "Create User"}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
