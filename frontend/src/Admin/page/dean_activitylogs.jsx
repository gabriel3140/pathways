"use client"

import { useState } from "react"
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {Download,Filter,Search,User,FileText,CheckCircle,XCircle,AlertTriangle,Info,Users, Building, Bell, Settings,Shield, Eye, Clock, TrendingUp,} from "lucide-react"


const adminActivityLogs = [
  {
    id: "1",
    timestamp: "2024-01-15 09:00:15",
    module: "Internship Oversight Dashboard",
    action: "Dashboard Access",
    details: "Logged into admin dashboard and reviewed SABM program overview",
    status: "info",
    priority: "low",
  },
  // ... (all other log entries remain unchanged)
  {
    id: "28",
    timestamp: "2024-01-15 11:55:22",
    module: "Role Access and Management",
    action: "Permission Update",
    details: "Updated access permissions for graduating students - Restricted to read-only access",
    status: "success",
    affectedEntity: "18 Students",
    priority: "medium",
  },
]

const getStatusIcon = (status) => {
  switch (status) {
    case "success":
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case "warning":
      return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    case "error":
      return <XCircle className="h-4 w-4 text-red-600" />
    default:
      return <Info className="h-4 w-4 text-blue-600" />
  }
}

const getStatusBadge = (status) => {
  const variants = {
    success: "bg-green-100 text-green-800 border-green-200",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-200",
    error: "bg-red-100 text-red-800 border-red-200",
    info: "bg-blue-100 text-blue-800 border-blue-200",
  }
  return (
    <Badge className={`${variants[status]} border`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}

const getPriorityBadge = (priority) => {
  const variants = {
    high: "bg-red-100 text-red-800 border-red-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    low: "bg-green-100 text-green-800 border-green-200",
  }
  return (
    <Badge className={`${variants[priority]} border text-xs`}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  )
}

const getModuleIcon = (module) => {
  switch (module) {
    case "Internship Oversight Dashboard":
      return <Eye className="h-4 w-4" />
    case "Student Evaluation Review":
      return <FileText className="h-4 w-4" />
    case "Document Validation Tracker":
      return <CheckCircle className="h-4 w-4" />
    case "Partner Engagement Summary":
      return <Building className="h-4 w-4" />
    case "Notification":
      return <Bell className="h-4 w-4" />
    case "Report & Export":
      return <Download className="h-4 w-4" />
    case "Profile":
      return <User className="h-4 w-4" />
    case "Role Access and Management":
      return <Shield className="h-4 w-4" />
    default:
      return <Settings className="h-4 w-4" />
  }
}

export default function AdminActivityLog() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedModule, setSelectedModule] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")

  const modules = [
    "Internship Oversight Dashboard",
    "Student Evaluation Review",
    "Document Validation Tracker",
    "Partner Engagement Summary",
    "Notification",
    "Report & Export",
    "Profile",
    "Role Access and Management",
  ]

  const filteredLogs = adminActivityLogs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesModule = selectedModule === "all" || log.module === selectedModule
    const matchesStatus = selectedStatus === "all" || log.status === selectedStatus
    const matchesPriority = selectedPriority === "all" || log.priority === selectedPriority

    return matchesSearch && matchesModule && matchesStatus && matchesPriority
  })

  const exportLogs = () => {
    const csvContent = [
      ["Timestamp", "Module", "Action", "Details", "Status", "Priority", "Affected Entity"],
      ...filteredLogs.map((log) => [
        log.timestamp,
        log.module,
        log.action,
        log.details,
        log.status,
        log.priority,
        log.affectedEntity || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `admin-activity-logs-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 min-h-0 overflow-auto p-6 space-y-6 bg-white">
          {/* Optional: constrain max width */}
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Dean of SABM Activity Log</h1>
                <p className="text-muted-foreground">
                  Comprehensive activity tracking for Mr. Jay-ar C. Dimaculangan - SABM Program Administrator
                </p>
              </div>
              <Button onClick={exportLogs} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Admin Logs
              </Button>
            </div>

            {/* Admin Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{adminActivityLogs.length}</div>
                  <p className="text-xs text-muted-foreground">Today's session</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {adminActivityLogs.filter((log) => log.priority === "high").length}
                  </div>
                  <p className="text-xs text-muted-foreground">Critical actions taken</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Students Affected</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">156</div>
                  <p className="text-xs text-muted-foreground">SABM students managed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round(
                      (adminActivityLogs.filter((log) => log.status === "success").length / adminActivityLogs.length) * 100,
                    )}
                    %
                  </div>
                  <p className="text-xs text-muted-foreground">Successful operations</p>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Activity Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search admin activities..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <Select value={selectedModule} onValueChange={setSelectedModule}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select module" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Modules</SelectItem>
                      {modules.map((module) => (
                        <SelectItem key={module} value={module}>
                          {module}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="high">High Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="low">Low Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Admin Activity Timeline */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Admin Activity Timeline</CardTitle>
                <CardDescription>
                  Showing {filteredLogs.length} of {adminActivityLogs.length} admin activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>Module</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Impact</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="font-mono text-sm">{log.timestamp.split(" ")[1]}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getModuleIcon(log.module)}
                              <span className="text-sm font-medium">{log.module}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{log.action}</TableCell>
                          
                          {/* Here is the updated Details cell */}
                          <TableCell className="details-column max-w-md align-top text-[14px] leading-snug break-words whitespace-normal">
                            <div className="details-text">{log.details}</div>
                            {log.affectedEntity && (
                              <div className="text-xs text-muted-foreground mt-1">Affected: {log.affectedEntity}</div>
                            )}
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(log.status)}
                              {getStatusBadge(log.status)}
                            </div>
                          </TableCell>
                          <TableCell>{getPriorityBadge(log.priority)}</TableCell>
                          <TableCell className="text-sm">
                            {log.affectedEntity ? (
                              <span className="text-blue-600 font-medium">
                                {log.affectedEntity.includes("Student") ? "👤" : "🏢"} {log.affectedEntity}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">System</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Module Activity Summary */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Today's Module Activity Summary</CardTitle>
                <CardDescription>Admin activities breakdown by system module</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {modules.map((module) => {
                    const moduleActivities = adminActivityLogs.filter((log) => log.module === module)
                    const highPriorityCount = moduleActivities.filter((log) => log.priority === "high").length
                    const successCount = moduleActivities.filter((log) => log.status === "success").length

                    return (
                      <Card key={module} className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm flex items-center gap-2">
                            {getModuleIcon(module)}
                            {module.split(" ")[0]} {module.split(" ")[1]}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Total Actions:</span>
                              <span className="font-bold">{moduleActivities.length}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>High Priority:</span>
                              <span className="text-red-600 font-medium">{highPriorityCount}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Successful:</span>
                              <span className="text-green-600 font-medium">{successCount}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
