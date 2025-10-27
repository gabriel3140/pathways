"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "../components/Admin_header";
import Sidebar from "../components/Admin_sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Plus, Users, Building2, UserCheck, UserX, Edit, Trash2, Mail, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { getApiBase } from "@/lib/apiBase";

/* ---------- API Helper ---------- */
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
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

const API_BASE = getApiBase();
const API = {
  list:   () => fetchJSON(`${API_BASE}/ojt-coordinators`),
  create: (payload) => fetchJSON(`${API_BASE}/ojt-coordinators`, { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) => fetchJSON(`${API_BASE}/ojt-coordinators/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  remove: (id) => fetchJSON(`${API_BASE}/ojt-coordinators/${id}`, { method: "DELETE" }),
};

const departments = [
  { id: "SACE", name: "SACE", fullName: "School of Architecture, Computing and Engineering", color: "text-chart-1" },
  { id: "SABM", name: "SABM", fullName: "School of Accountancy, Business, and Management", color: "text-chart-2" },
  { id: "SAHS", name: "SAHS", fullName: "School of Allied Health and Sciences", color: "text-chart-3" },
];

function CoordinatorManagement() {
  const [coordinators, setCoordinators] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [err, setErr] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCoordinator, setEditingCoordinator] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    status: "active",
    password: "",
    confirmPassword: "",
  });

  /* ------ Load list on mount ------ */
  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        setErr("");
        const data = await API.list();
        setCoordinators(data.coordinators || []);
      } catch (e) {
        setErr(e.message || "Failed to load coordinators.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const filteredCoordinators =
    selectedDepartment === "all" ? coordinators : coordinators.filter((c) => c.department === selectedDepartment);

  const getAssignmentStatus = (dept) => {
    const coordinator = coordinators.find((c) => c.department === dept);
    return { hasCoordinator: !!coordinator, isActive: coordinator?.status === "active" };
  };

  const totalAssigned = useMemo(() => {
    const depSet = new Set(coordinators.map((c) => c.department));
    return depSet.size;
  }, [coordinators]);
  const totalActive = coordinators.filter((c) => c.status === "active").length;

  /* ------ UI event handlers (Add/Edit/Delete) with API ------ */
  const resetForm = () =>
    setFormData({ name: "", email: "", department: "", status: "active", password: "", confirmPassword: "" });

  const openAddForm = () => {
    setEditingCoordinator(null);
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (coordinator) => {
    setEditingCoordinator(coordinator);
    setFormData({
      name: coordinator.name,
      email: coordinator.email,
      department: coordinator.department,
      status: coordinator.status,
      password: "",
      confirmPassword: "",
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCoordinator(null);
    resetForm();
  };

  const handleDeleteCoordinator = async (id) => {
    if (!confirm("Delete this coordinator?")) return;
    try {
      await API.remove(id);
      setCoordinators((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      alert(e.message || "Delete failed.");
    }
  };

  const existingDeptCoordinator = coordinators.find(
    (c) => c.department === formData.department && c.id !== editingCoordinator?.id
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    if (!editingCoordinator && formData.password.length < 8) {
      alert("Password must be at least 8 characters long!");
      return;
    }

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        department: formData.department,
        status: formData.status,
        ...(formData.password ? { password: formData.password } : {}),
      };

      if (editingCoordinator) {
        // UPDATE current row
        const data = await API.update(editingCoordinator.id, payload);
        setCoordinators((prev) => prev.map((c) => (c.id === editingCoordinator.id ? data.coordinator : c)));
      } else if (existingDeptCoordinator) {
        // REASSIGN: update the existing department’s coordinator row
        const data = await API.update(existingDeptCoordinator.id, payload);
        setCoordinators((prev) => prev.map((c) => (c.id === existingDeptCoordinator.id ? data.coordinator : c)));
      } else {
        // CREATE new row
        const data = await API.create(payload);
        setCoordinators((prev) => [data.coordinator, ...prev]);
      }

      closeForm();
    } catch (e) {
      alert(e.message || "Save failed.");
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="container mx-auto py-8 px-4 max-w-7xl">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">OJT Coordinator Management</h1>
            </div>
            <p className="text-muted-foreground text-balance">
              Assign and manage one OJT Coordinator per academic department
            </p>
          </div>

          {/* Errors */}
          {err && (
            <Alert className="mb-4 border-red-500/40 bg-red-500/10">
              <AlertDescription className="text-red-600">{err}</AlertDescription>
            </Alert>
          )}

          {/* Department Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <Card
              className={cn(
                "border-border bg-card cursor-pointer transition-all hover:border-primary/50",
                selectedDepartment === "all" && "border-primary bg-primary/5",
              )}
              onClick={() => setSelectedDepartment("all")}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">All Departments</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-2xl font-bold text-card-foreground">{totalAssigned}/3</p>
                      <p className="text-sm text-muted-foreground">assigned</p>
                    </div>
                    <p className="text-xs text-primary mt-1">
                      <UserCheck className="h-3 w-3 inline mr-1" />
                      {totalActive} active
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {departments.map((dept) => {
              const status = getAssignmentStatus(dept.id);
              return (
                <Card
                  key={dept.id}
                  className={cn(
                    "border-border bg-card cursor-pointer transition-all hover:border-primary/50",
                    selectedDepartment === dept.id && "border-primary bg-primary/5",
                  )}
                  onClick={() => setSelectedDepartment(dept.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-accent rounded-lg">
                        <Users className={cn("h-6 w-6", dept.color)} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">{dept.name}</p>
                        <div className="flex items-baseline gap-2">
                          <p
                            className={cn(
                              "text-lg font-bold",
                              status.hasCoordinator ? "text-card-foreground" : "text-muted-foreground",
                            )}
                          >
                            {status.hasCoordinator ? "Assigned" : "Not Assigned"}
                          </p>
                        </div>
                        {status.hasCoordinator && (
                          <p className={cn("text-xs mt-1", status.isActive ? dept.color : "text-muted-foreground")}>
                            {status.isActive ? (
                              <>
                                <UserCheck className="h-3 w-3 inline mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <UserX className="h-3 w-3 inline mr-1" />
                                Inactive
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Coordinator Table */}
          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-card-foreground">Coordinator Assignments</CardTitle>
                <CardDescription className="text-muted-foreground">
                  {selectedDepartment === "all"
                    ? "Each department has one designated OJT coordinator"
                    : `${selectedDepartment} coordinator assignment`}
                </CardDescription>
              </div>
              <Button onClick={openAddForm} className="bg-gray-200 text-primary-foreground">
                <Plus className="h-4 w-4 mr-2" />
                Add OJT Coordinator
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading…</div>
              ) : filteredCoordinators.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No coordinator assigned to this department.</p>
                  <p className="text-sm mt-2">
                    Click "Add OJT Coordinator" to designate a coordinator for this department.
                  </p>
                </div>
              ) : (
                <div className="rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-border">
                        <TableHead className="text-muted-foreground">Name</TableHead>
                        <TableHead className="text-muted-foreground">Email</TableHead>
                        <TableHead className="text-muted-foreground">Department</TableHead>
                        <TableHead className="text-muted-foreground">Status</TableHead>
                        <TableHead className="text-muted-foreground">Assigned Date</TableHead>
                        <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCoordinators.map((c) => (
                        <TableRow key={c.id} className="border-border hover:bg-accent/50">
                          <TableCell className="font-medium text-foreground">{c.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Mail className="h-4 w-4" />
                              <span className="text-sm">{c.email}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-border text-foreground">{c.department}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={c.status === "active" ? "default" : "secondary"}
                              className={
                                c.status === "active"
                                  ? "bg-chart-3/20 text-chart-3 border-chart-3/30"
                                  : "bg-muted text-muted-foreground"
                              }
                            >
                              {c.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {c.assigned_date ? new Date(c.assigned_date).toLocaleDateString() : "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="sm" onClick={() => openEditForm(c)} className="hover:bg-accent hover:text-accent-foreground">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteCoordinator(c.id)} className="hover:bg-destructive/10 hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form Modal */}
          {isFormOpen && (
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <Card className="w-full max-w-2xl border-border bg-card shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div>
                    <CardTitle className="text-card-foreground">
                      {editingCoordinator
                        ? "Edit Coordinator"
                        : existingDeptCoordinator
                          ? "Reassign Coordinator"
                          : "Assign Coordinator"}
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                      {editingCoordinator
                        ? "Update coordinator account details"
                        : existingDeptCoordinator
                          ? "Replace the current coordinator for this department"
                          : "Designate an OJT coordinator for the department"}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={closeForm} className="hover:bg-accent">
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {existingDeptCoordinator && !editingCoordinator && (
                      <Alert className="border-amber-500/50 bg-amber-500/10">
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                        <AlertDescription className="text-amber-500">
                          {formData.department} currently has {existingDeptCoordinator.name} as coordinator. Submitting
                          will replace them.
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-foreground">Full Name</Label>
                        <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Dr. Juan Dela Cruz" required />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-foreground">Email Address</Label>
                        <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="juan.delacruz@university.edu" required />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="department" className="text-foreground">Department</Label>
                        <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })} required>
                          <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="SACE">SACE - Architecture, Computing & Engineering</SelectItem>
                            <SelectItem value="SABM">SABM - Accountancy, Business & Management</SelectItem>
                            <SelectItem value="SAHS">SAHS - Allied Health & Sciences</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="status" className="text-foreground">Status</Label>
                        <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })} required>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-foreground">
                          Password {editingCoordinator && <span className="text-muted-foreground text-xs">(leave blank to keep current)</span>}
                        </Label>
                        <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder="Enter password" required={!editingCoordinator} minLength={8} />
                        {!editingCoordinator && <p className="text-xs text-muted-foreground">Minimum 8 characters</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className="text-foreground">Confirm Password</Label>
                        <Input id="confirmPassword" type="password" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} placeholder="Confirm password" required={!editingCoordinator || formData.password.length > 0} />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                      <Button type="button" variant="outline" onClick={closeForm}>Cancel</Button>
                      <Button type="submit" className="bg-gray-300 text-primary-foreground">
                        {editingCoordinator
                          ? "Update Coordinator"
                          : existingDeptCoordinator
                            ? "Reassign Coordinator"
                            : "Assign Coordinator"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CoordinatorManagement;
