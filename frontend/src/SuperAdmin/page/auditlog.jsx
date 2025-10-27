"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { CalendarIcon, Download, Filter, Search, Shield, User, Activity } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuTrigger, } from "@/components/ui/dropdown-menu"

// Mock audit log data
const auditLogs = [
  {
    id: "1",
    timestamp: new Date("2024-01-15T10:30:00"),
    user: "john.doe@company.com",
    action: "Login",
    resource: "Dashboard",
    userAgent: "Chrome 120.0.0.0",
    status: "Success",
    details: "User logged in successfully",
  },
  {
    id: "2",
    timestamp: new Date("2024-01-15T10:25:00"),
    user: "jane.smith@company.com",
    action: "Update",
    resource: "User Profile",
    userAgent: "Firefox 121.0.0.0",
    status: "Success",
    details: "Updated profile information",
  },
  {
    id: "3",
    timestamp: new Date("2024-01-15T10:20:00"),
    user: "admin@company.com",
    action: "Delete",
    resource: "Document",
    userAgent: "Safari 17.2.0",
    status: "Success",
    details: "Deleted document ID: DOC-123",
  },
  {
    id: "4",
    timestamp: new Date("2024-01-15T10:15:00"),
    user: "bob.wilson@company.com",
    action: "Login",
    resource: "Dashboard",
    userAgent: "Chrome 120.0.0.0",
    status: "Failed",
    details: "Invalid credentials",
  },
  {
    id: "5",
    timestamp: new Date("2024-01-15T10:10:00"),
    user: "alice.brown@company.com",
    action: "Create",
    resource: "Project",
    userAgent: "Edge 120.0.0.0",
    status: "Success",
    details: "Created new project: Project Alpha",
  },
  {
    id: "6",
    timestamp: new Date("2024-01-15T10:05:00"),
    user: "charlie.davis@company.com",
    action: "Export",
    resource: "Report",
    userAgent: "Chrome 120.0.0.0",
    status: "Success",
    details: "Exported monthly report",
  },
]

const getStatusBadge = (status) => {
  switch (status) {
    case "Success":
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
          Success
        </Badge>
      )
    case "Failed":
      return <Badge variant="destructive">Failed</Badge>
    default:
      return <Badge variant="secondary">{status}</Badge>
  }
}

const getActionIcon = (action) => {
  switch (action) {
    case "Login":
      return <User className="h-4 w-4" />
    case "Update":
      return <Activity className="h-4 w-4" />
    case "Delete":
      return <Shield className="h-4 w-4" />
    case "Create":
      return <Activity className="h-4 w-4" />
    case "Export":
      return <Download className="h-4 w-4" />
    default:
      return <Activity className="h-4 w-4" />
  }
}

export default function AuditLogsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [actionFilter, setActionFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState(null)
  const [dateTo, setDateTo] = useState(null)

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesAction = actionFilter === "all" || log.action.toLowerCase() === actionFilter.toLowerCase()
    const matchesStatus = statusFilter === "all" || log.status.toLowerCase() === statusFilter.toLowerCase()

    let matchesDateFrom = true
    let matchesDateTo = true

    if (dateFrom) {
      matchesDateFrom = log.timestamp >= dateFrom
    }
    if (dateTo) {
      matchesDateTo = log.timestamp <= dateTo
    }

    return matchesSearch && matchesAction && matchesStatus && matchesDateFrom && matchesDateTo
  })

  return (
    <div className="flex flex-col h-screen">
      <Header/>

      <div className="flex flex-1">
        <Sidebar/>

    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
        <p className="text-muted-foreground">Tracks login and user activity for compliance and monitoring</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditLogs.length}</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful Logins</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {auditLogs.filter((log) => log.action === "Login" && log.status === "Success").length}
            </div>
            <p className="text-xs text-muted-foreground">+2 from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Attempts</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditLogs.filter((log) => log.status === "Failed").length}</div>
            <p className="text-xs text-muted-foreground">-1 from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Set(auditLogs.map((log) => log.user)).size}</div>
            <p className="text-xs text-muted-foreground">Active today</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter audit logs by various criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search users, actions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Action</Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All actions" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All actions</SelectItem>
                  <SelectItem value="login">Login</SelectItem>
                  <SelectItem value="update">Update</SelectItem>
                  <SelectItem value="delete">Delete</SelectItem>
                  <SelectItem value="create">Create</SelectItem>
                  <SelectItem value="export">Export</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date From</Label>
              <Popover className="bg-white">
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="bg-white w-auto p-0">
                  <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Date To</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="bg-white w-auto p-0">
                  <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Audit Events</CardTitle>
            <CardDescription>
              Showing {filteredLogs.length} of {auditLogs.length} events
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  More Filters
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Additional Filters</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>IP Address Range</DropdownMenuItem>
                <DropdownMenuItem>User Agent</DropdownMenuItem>
                <DropdownMenuItem>Resource Type</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(filteredLogs || []).map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-sm">{format(log.timestamp, "MMM dd, HH:mm:ss")}</TableCell>
                    <TableCell>{log.user}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        {log.action}
                      </div>
                    </TableCell>
                    <TableCell>{log.resource}</TableCell>
                    <TableCell>{getStatusBadge(log.status)}</TableCell>
                    <TableCell className="max-w-xs truncate" title={log.details}>
                      {log.details}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      </div>
      </div>
    </div>
  )
}
