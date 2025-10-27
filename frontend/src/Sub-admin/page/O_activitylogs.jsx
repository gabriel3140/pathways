"use client"

import { useState, useMemo } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Activity, Eye, User, Clock, MapPin, FileText } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

// Mock Data
const mockActivityLogs = [
  {
    id: "1",
    timestamp: new Date().toISOString(),
    user: "Dr. Maria Santos",
    module: "Student Application Review",
    action: "VIEW",
    description: "Reviewed student application for John Doe",
    details: "Accessed student profile, reviewed resume and letter of intent. Application marked as complete.",
    ipAddress: "192.168.1.100",
    severity: "low",
    metadata: { studentId: "STU001", applicationId: "APP001" },
  },
  {
    id: "2",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    user: "Dr. Maria Santos",
    module: "Performance Monitoring",
    action: "UPDATE",
    description: "Updated internship evaluation for Jane Smith",
    details: "Modified performance rating from 4.2 to 4.5. Added comments about excellent communication skills.",
    ipAddress: "192.168.1.100",
    severity: "medium",
    metadata: { studentId: "STU002", evaluationId: "EVAL001" },
  },
  {
    id: "3",
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    user: "Dr. Maria Santos",
    module: "Feedback Validation",
    action: "CREATE",
    description: "Validated post-internship feedback form",
    details: "Reviewed and approved reflection paper submission. All required documents are complete.",
    ipAddress: "192.168.1.100",
    severity: "low",
    metadata: { studentId: "STU003", feedbackId: "FB001" },
  },
  {
    id: "4",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    user: "Dr. Maria Santos",
    module: "Dashboard",
    action: "VIEW",
    description: "Accessed departmental dashboard overview",
    details: "Viewed internship status summary for Computer Science department. 45 active internships.",
    ipAddress: "192.168.1.100",
    severity: "low",
    metadata: { department: "Computer Science", activeInternships: 45 },
  },
  {
    id: "5",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    user: "Dr. Maria Santos",
    module: "Partner Interaction",
    action: "CREATE",
    description: "Added new industry partner feedback",
    details: "Logged feedback from TechCorp regarding intern performance. Positive review with suggestions.",
    ipAddress: "192.168.1.100",
    severity: "medium",
    metadata: { partnerId: "PART001", rating: 4.8 },
  },
  {
    id: "6",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    user: "Dr. Maria Santos",
    module: "Notifications",
    action: "VIEW",
    description: "Checked pending evaluation notifications",
    details: "Reviewed 12 pending evaluation notifications. 3 marked as urgent requiring immediate attention.",
    ipAddress: "192.168.1.100",
    severity: "medium",
    metadata: { pendingCount: 12, urgentCount: 3 },
  },
  {
    id: "7",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    user: "Dr. Maria Santos",
    module: "Reports",
    action: "EXPORT",
    description: "Generated monthly internship progress report",
    details: "Exported comprehensive report covering 67 students across 15 partner companies.",
    ipAddress: "192.168.1.100",
    severity: "low",
    metadata: { reportType: "monthly", studentCount: 67, partnerCount: 15 },
  },
  {
    id: "8",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    user: "Dr. Maria Santos",
    module: "Profile",
    action: "UPDATE",
    description: "Updated coordinator profile information",
    details: "Modified contact information and department assignment. Updated phone number and office location.",
    ipAddress: "192.168.1.100",
    severity: "low",
    metadata: { profileFields: ["phone", "office"] },
  },
  {
    id: "9",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    user: "Dr. Maria Santos",
    module: "Student Application Review",
    action: "DELETE",
    description: "Removed incomplete application",
    details: "Deleted application for student who withdrew from program. All associated documents removed.",
    ipAddress: "192.168.1.100",
    severity: "high",
    metadata: { studentId: "STU004", reason: "withdrawal" },
  },
  {
    id: "10",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    user: "Dr. Maria Santos",
    module: "Performance Monitoring",
    action: "CREATE",
    description: "Added new performance evaluation",
    details: "Created mid-term evaluation for intern at DataSoft Inc. Initial rating: 4.3/5.0.",
    ipAddress: "192.168.1.100",
    severity: "medium",
    metadata: { studentId: "STU005", partnerId: "PART002", rating: 4.3 },
  },
  {
    id: "11",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    user: "Dr. Maria Santos",
    module: "Dashboard",
    action: "LOGIN",
    description: "User logged into the system",
    details: "Successful login from campus network. Session started at 09:15 AM.",
    ipAddress: "192.168.1.100",
    severity: "low",
    metadata: { sessionId: "SES001", loginTime: "09:15" },
  },
  {
    id: "12",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
    user: "Dr. Maria Santos",
    module: "Feedback Validation",
    action: "UPDATE",
    description: "Flagged feedback form for revision",
    details: "Marked reflection paper as incomplete. Student needs to provide more detailed analysis.",
    ipAddress: "192.168.1.100",
    severity: "medium",
    metadata: { studentId: "STU006", status: "revision_required" },
  },
]

function ActivityLogsList({ logs }) {
  const getActionColor = (action) => {
    switch (action) {
      case "CREATE":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "UPDATE":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "DELETE":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "VIEW":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
      case "EXPORT":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      case "LOGIN":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300"
      case "LOGOUT":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  if (logs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Activity Logs Found</h3>
          <p className="text-muted-foreground text-center">
            No activities match your current filters. Try adjusting your search criteria.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col flex-1 min-h-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Activity Logs ({logs.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 min-h-0">
        <div className="flex-1 overflow-y-auto pr-2 min-h-0">
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={getActionColor(log.action)}>{log.action}</Badge>
                      <Badge variant="outline">{log.module}</Badge>
                      <Badge className={getSeverityColor(log.severity)}>{log.severity}</Badge>
                    </div>

                    <h4 className="font-semibold text-foreground">{log.description}</h4>

                    <p className="text-sm text-muted-foreground">{log.details}</p>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {log.user}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {log.ipAddress}
                      </div>
                    </div>
                  </div>

                  <Button variant="ghost" size="sm" className="gap-1">
                    <Eye className="h-3 w-3" />
                    Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Main Activity Logs Page Component
export default function Home() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAction, setSelectedAction] = useState("all")
  const [dateRange, setDateRange] = useState("all")

  const filteredLogs = useMemo(() => {
    return mockActivityLogs.filter((log) => {
      const matchesSearch =
        log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesAction = selectedAction === "all" || log.action === selectedAction

      let matchesDate = true
      if (dateRange !== "all") {
        const logDate = new Date(log.timestamp)
        const now = new Date()
        const daysDiff = Math.floor((now.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24))

        switch (dateRange) {
          case "today":
            matchesDate = daysDiff === 0
            break
          case "week":
            matchesDate = daysDiff <= 7
            break
          case "month":
            matchesDate = daysDiff <= 30
            break
        }
      }

      return matchesSearch && matchesAction && matchesDate
    })
  }, [searchTerm, selectedAction, dateRange])

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 bg-background p-6 min-h-0">
          <div className="max-w-7xl mx-auto flex flex-col h-full min-h-0 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">My Activity Logs</h1>
                <p className="text-muted-foreground mt-1">Track your activities across all OJT system modules</p>
              </div>
              <Badge variant="secondary" className="gap-1">
                <Activity className="h-3 w-3" />
                {filteredLogs.length} logs
              </Badge>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters & Search
                </CardTitle>
                <CardDescription>Filter your activity logs by action, date range, or search terms</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
                  <div className="relative flex-1 md:flex-none">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search logs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>

                  <div className="flex space-x-2">
                    <Select value={selectedAction} onValueChange={setSelectedAction}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Actions" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Actions</SelectItem>
                        <SelectItem value="CREATE">Create</SelectItem>
                        <SelectItem value="UPDATE">Update</SelectItem>
                        <SelectItem value="DELETE">Delete</SelectItem>
                        <SelectItem value="VIEW">View</SelectItem>
                        <SelectItem value="EXPORT">Export</SelectItem>
                        <SelectItem value="LOGIN">Login</SelectItem>
                        <SelectItem value="LOGOUT">Logout</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={dateRange} onValueChange={setDateRange}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Time" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">Last 7 Days</SelectItem>
                        <SelectItem value="month">Last 30 Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Activity Logs List */}
            <div className="flex-1 min-h-0">
              <ActivityLogsList logs={filteredLogs} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
