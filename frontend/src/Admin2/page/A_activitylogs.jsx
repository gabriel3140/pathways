"use client"

import { useState } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { format } from "date-fns"
import {
  Search,
  Filter,
  Download,
  Calendar,
  FileText,
  Users,
  Building2,
  UserCheck,
  ClipboardList,
  Shield,
  BarChart3,
  Bell,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  MoreHorizontal,
  SlidersHorizontal
} from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "../components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Mock activity data
const activityData = [
  {
    id: 1,
    timestamp: new Date("2024-01-15T10:30:00"),
    module: "Document Validation & Endorsement",
    action: "Document Approved",
    description: "Approved letter of intent for John Doe (CS-2024-001)",
    user: "Dr. Maria Santos",
    status: "success",
    details: {
      studentId: "CS-2024-001",
      documentType: "Letter of Intent",
      partnerId: "TECH-CORP-001"
    }
  },
  {
    id: 2,
    timestamp: new Date("2024-01-15T09:45:00"),
    module: "Role and Access Management",
    action: "Role Assignment",
    description: "Assigned 'Partner Manager' role to Jane Smith at TechCorp Solutions",
    user: "Admin System",
    status: "success",
    details: {
      targetUser: "jane.smith@techcorp.com",
      role: "Partner Manager",
      partnerId: "TECH-CORP-001"
    }
  },
  {
    id: 3,
    timestamp: new Date("2024-01-15T09:15:00"),
    module: "External Partner Onboarding",
    action: "Partner Approved",
    description: "Approved onboarding for TechCorp Solutions",
    user: "Dr. Robert Chen",
    status: "success",
    details: {
      partnerId: "TECH-CORP-001",
      companyName: "TechCorp Solutions",
      industry: "Software Development"
    }
  },
  {
    id: 4,
    timestamp: new Date("2024-01-15T08:30:00"),
    module: "Contract Repository",
    action: "Contract Uploaded",
    description: "Uploaded signed MOU with DataFlow Analytics",
    user: "Ms. Lisa Wong",
    status: "success",
    details: {
      contractId: "MOU-2024-005",
      partnerId: "DATA-FLOW-002",
      expiryDate: "2025-01-15"
    }
  },
  {
    id: 5,
    timestamp: new Date("2024-01-15T08:00:00"),
    module: "Internship Matching Oversight",
    action: "Match Override",
    description: "Manually overrode system recommendation for student placement",
    user: "Dr. Maria Santos",
    status: "warning",
    details: {
      studentId: "IT-2024-045",
      originalMatch: "SOFT-TECH-003",
      newMatch: "INNO-LAB-001",
      reason: "Better skill alignment"
    }
  },
  {
    id: 6,
    timestamp: new Date("2024-01-14T16:45:00"),
    module: "Contract Expiry & Renewal Notification",
    action: "Renewal Alert Sent",
    description: "Sent contract renewal notification to CloudBase Systems",
    user: "System Automated",
    status: "info",
    details: {
      partnerId: "CLOUD-BASE-004",
      contractId: "MOU-2023-012",
      expiryDate: "2024-02-15",
      daysUntilExpiry: 31
    }
  },
  {
    id: 7,
    timestamp: new Date("2024-01-14T15:20:00"),
    module: "Student Application Monitoring",
    action: "Application Status Updated",
    description: "Marked application as incomplete - missing endorsement form",
    user: "Ms. Sarah Johnson",
    status: "error",
    details: {
      studentId: "CS-2024-078",
      applicationId: "APP-2024-156",
      missingDocuments: ["Endorsement Form", "Medical Certificate"]
    }
  },
  {
    id: 8,
    timestamp: new Date("2024-01-14T14:10:00"),
    module: "Partner Recommendation Oversight",
    action: "Recommendation Validated",
    description: "Validated CBF engine recommendation for AI/ML program partnerships",
    user: "Dr. Robert Chen",
    status: "success",
    details: {
      programId: "AI-ML-2024",
      recommendedPartners: 5,
      validatedPartners: 4,
      rejectedPartners: 1
    }
  }
]

const moduleIcons = {
  "Dashboard & Monitoring": BarChart3,
  "Contract Repository": FileText,
  "Contract Expiry & Renewal Notification": Calendar,
  "Partner Recommendation Oversight": Users,
  "External Partner Onboarding": Building2,
  "Internship Matching Oversight": UserCheck,
  "Student Application Monitoring": ClipboardList,
  "Document Validation & Endorsement": FileText,
  "Role and Access Management": Shield,
  "Analytics & Report": BarChart3,
  "Notification & Announcement": Bell,
}

const statusIcons = {
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
}

const statusColors = {
  success: "text-green-600 bg-green-50 border-green-200",
  warning: "text-yellow-600 bg-yellow-50 border-yellow-200",
  error: "text-red-600 bg-red-50 border-red-200",
  info: "text-blue-600 bg-blue-50 border-blue-200",
}

export default function ActivityLogContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedModule, setSelectedModule] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedUser, setSelectedUser] = useState("all")

  const filteredActivities = activityData.filter(activity => {
    const matchesSearch =
      activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.user.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesModule = selectedModule === "all" || activity.module === selectedModule
    const matchesStatus = selectedStatus === "all" || activity.status === selectedStatus
    const matchesUser = selectedUser === "all" || activity.user === selectedUser

    return matchesSearch && matchesModule && matchesStatus && matchesUser
  })

  const uniqueModules = [...new Set(activityData.map(activity => activity.module))]
  const uniqueUsers = [...new Set(activityData.map(activity => activity.user))]

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        {/* Main content container */}
        <div className="flex flex-1 flex-col bg-background">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">AILPO System</span>
                <span className="text-xs text-muted-foreground">Activity Log</span>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Badge variant="secondary">{filteredActivities.length} activities</Badge>
            </div>
          </header>

          <div className="flex flex-1 flex-col gap-4 p-6 max-w-full mx-auto">
            {/* Filters and Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5" />
                  Filters & Search
                </CardTitle>
                <CardDescription>
                  Filter and search through admin activities for accountability and auditing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4 md:flex-row md:items-end">
                  <div className="flex-1">
                    <label className="text-sm font-medium mb-2 block">Search Activities</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search by action, description, or user..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:w-auto w-full">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Module</label>
                      <Select value={selectedModule} onValueChange={setSelectedModule}>
                        <SelectTrigger >
                          <SelectValue placeholder="All Modules" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="all">All Modules</SelectItem>
                          {uniqueModules.map(module => (
                            <SelectItem key={module} value={module}>{module}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Status</label>
                      <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="success">Success</SelectItem>
                          <SelectItem value="warning">Warning</SelectItem>
                          <SelectItem value="error">Error</SelectItem>
                          <SelectItem value="info">Info</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">User</label>
                      <Select value={selectedUser} onValueChange={setSelectedUser}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Users" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="all">All Users</SelectItem>
                          {uniqueUsers.map(user => (
                            <SelectItem key={user} value={user}>{user}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button variant="outline" className="flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    Export Log
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Activity Log */}
            <Card className="flex flex-col flex-1">
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>
                  Chronological log of all administrative actions across system modules
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                <div className="space-y-4">
                  {filteredActivities.map((activity) => {
                    const ModuleIcon = moduleIcons[activity.module] || FileText
                    const StatusIcon = statusIcons[activity.status]

                    return (
                      <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex-shrink-0">
                          <div className={`p-2 rounded-lg border ${statusColors[activity.status]}`}>
                            <StatusIcon className="h-4 w-4" />
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <ModuleIcon className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm font-medium text-muted-foreground">
                                  {activity.module}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {activity.action}
                                </Badge>
                              </div>

                              <p className="font-medium text-sm mb-1">
                                {activity.description}
                              </p>

                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>By {activity.user}</span>
                                <span>{format(activity.timestamp, "MMM dd, yyyy 'at' HH:mm")}</span>
                              </div>
                            </div>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Export Entry</DropdownMenuItem>
                                <DropdownMenuItem>Related Activities</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          {/* Activity Details */}
                          {activity.details && (
                            <div className="mt-3 p-3 bg-muted/30 rounded-md">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                                {Object.entries(activity.details).map(([key, value]) => (
                                  <div key={key} className="flex justify-between">
                                    <span className="font-medium capitalize">
                                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                                    </span>
                                    <span className="text-muted-foreground">
                                      {Array.isArray(value) ? value.join(', ') : String(value)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}

                  {filteredActivities.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No activities found matching your filters.</p>
                      <p className="text-sm">Try adjusting your search criteria.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
