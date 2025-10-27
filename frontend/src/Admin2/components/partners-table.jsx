"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
import { MoreHorizontal, Edit, Trash2, Key, AlertTriangle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function PartnersTable({ partners, setPartners }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingPartner, setEditingPartner] = useState(null);

  const filteredPartners = partners.filter((partner) => {
    const matchesSearch =
      partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || partner.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const variants = {
      active: "bg-green-100 text-green-800",
      suspended: "bg-red-100 text-red-800",
      expired: "bg-gray-100 text-gray-800",
    };
    return <Badge className={variants[status]}>{status}</Badge>;
  };

  const isContractExpiringSoon = (expiry) => {
    const expiryDate = new Date(expiry);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiryDate <= thirtyDaysFromNow;
  };

  const updatePartnerStatus = (partnerId, newStatus) => {
    setPartners(
      partners.map((partner) =>
        partner.id === partnerId ? { ...partner, status: newStatus } : partner
      )
    );
  };

  const updatePartner = (updatedPartner) => {
    setPartners(
      partners.map((partner) =>
        partner.id === updatedPartner.id ? updatedPartner : partner
      )
    );
    setEditingPartner(null);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search partners..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Partner</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Contract Expiry</TableHead>
            <TableHead>Last Access</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredPartners.map((partner) => (
            <TableRow key={partner.id}>
              <TableCell>
                <div>
                  <div className="font-medium">{partner.name}</div>
                  <div className="text-sm text-muted-foreground">{partner.email}</div>
                </div>
              </TableCell>
              <TableCell>{partner.role}</TableCell>
              <TableCell>{getStatusBadge(partner.status)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {partner.contractExpiry}
                  {isContractExpiringSoon(partner.contractExpiry) &&
                    partner.status === "active" && (
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                    )}
                </div>
              </TableCell>
              <TableCell>{partner.lastAccess}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditingPartner(partner)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Key className="mr-2 h-4 w-4" />
                      Generate Token
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        updatePartnerStatus(
                          partner.id,
                          partner.status === "active" ? "suspended" : "active"
                        )
                      }
                    >
                      {partner.status === "active" ? "Suspend" : "Activate"}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Edit Partner Dialog */}
      <Dialog open={!!editingPartner} onOpenChange={() => setEditingPartner(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Partner</DialogTitle>
            <DialogDescription>
              Update partner information and permissions
            </DialogDescription>
          </DialogHeader>
          {editingPartner && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={editingPartner.name}
                  onChange={(e) =>
                    setEditingPartner({ ...editingPartner, name: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input
                  id="email"
                  value={editingPartner.email}
                  onChange={(e) =>
                    setEditingPartner({ ...editingPartner, email: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">
                  Role
                </Label>
                <Select
                  value={editingPartner.role}
                  onValueChange={(value) =>
                    setEditingPartner({ ...editingPartner, role: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Basic Partner">Basic Partner</SelectItem>
                    <SelectItem value="Standard Partner">Standard Partner</SelectItem>
                    <SelectItem value="Premium Partner">Premium Partner</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Permissions</Label>
                <div className="col-span-3 space-y-2">
                  {["read", "write", "admin"].map((permission) => (
                    <div key={permission} className="flex items-center space-x-2">
                      <Checkbox
                        id={permission}
                        checked={editingPartner.permissions.includes(permission)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setEditingPartner({
                              ...editingPartner,
                              permissions: [...editingPartner.permissions, permission],
                            });
                          } else {
                            setEditingPartner({
                              ...editingPartner,
                              permissions: editingPartner.permissions.filter(
                                (p) => p !== permission
                              ),
                            });
                          }
                        }}
                      />
                      <Label htmlFor={permission} className="capitalize">
                        {permission}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingPartner(null)}>
                  Cancel
                </Button>
                <Button onClick={() => updatePartner(editingPartner)}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
