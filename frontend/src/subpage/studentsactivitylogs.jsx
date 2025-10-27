"use client"

import { useState } from "react"
import Studentsnavbar from '../components/studentsnavbar'
import Footer from '../components/footer'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Search, Filter } from "lucide-react"
import { ActivityLogsList } from "../components/activity_logs-list"
import { ActivityStatsCards } from "../components/activity_logs_cards"

// Mock data for demonstration
const mockActivityLogs = [
  {
    id: "1",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Profile Setup",
    action: "Profile Completed",
    description: "Updated academic program to Computer Science and added 5 technical skills",
    timestamp: "2024-01-15T10:30:00Z",
    status: "completed",
    details: {
      program: "Computer Science",
      specialization: "Software Development",
      skillsAdded: ["JavaScript", "React", "Node.js", "Python", "SQL"],
    },
  },
  {
    id: "2",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Smart Matching",
    action: "Recommendations Generated",
    description: "System generated 8 internship recommendations based on profile",
    timestamp: "2024-01-15T11:15:00Z",
    status: "completed",
    details: {
      recommendationsCount: 8,
      topMatch: "Tech Solutions Inc.",
      matchScore: 95,
    },
  },
  {
    id: "3",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Application Submission",
    action: "Application Submitted",
    description: "Applied to Tech Solutions Inc. with resume and cover letter",
    timestamp: "2024-01-16T09:45:00Z",
    status: "completed",
    details: {
      company: "Tech Solutions Inc.",
      position: "Software Development Intern",
      documentsSubmitted: ["Resume", "Cover Letter", "Transcript"],
    },
  },
  {
    id: "4",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Document Management",
    action: "Document Updated",
    description: "Updated resume with latest project experience",
    timestamp: "2024-01-16T14:20:00Z",
    status: "completed",
    details: {
      documentType: "Resume",
      version: "2.1",
      changes: "Added React project experience",
    },
  },
  {
    id: "5",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Application Status",
    action: "Status Update Received",
    description: "Application status changed to Under Review",
    timestamp: "2024-01-17T08:30:00Z",
    status: "pending",
    details: {
      company: "Tech Solutions Inc.",
      previousStatus: "Submitted",
      newStatus: "Under Review",
    },
  },
  {
    id: "6",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Notification",
    action: "Notification Sent",
    description: "Email notification sent about application status update",
    timestamp: "2024-01-17T08:31:00Z",
    status: "completed",
    details: {
      notificationType: "Email",
      subject: "Application Status Update - Tech Solutions Inc.",
    },
  },
  {
    id: "7",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Application Status",
    action: "Application Accepted",
    description: "Congratulations! Your application has been accepted",
    timestamp: "2024-01-20T16:45:00Z",
    status: "completed",
    details: {
      company: "Tech Solutions Inc.",
      position: "Software Development Intern",
      startDate: "2024-02-01",
    },
  },
  {
    id: "8",
    studentId: "STU001",
    studentName: "John Doe",
    module: "Post-Internship Assessment",
    action: "Assessment Submitted",
    description: "Completed internship evaluation form with 4.8/5 rating",
    timestamp: "2024-04-15T11:00:00Z",
    status: "completed",
    details: {
      overallRating: 4.8,
      company: "Tech Solutions Inc.",
      duration: "10 weeks",
      wouldRecommend: true,
    },
  },
]

function ActivityLogsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedModule, setSelectedModule] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")

  const modules = [
    "Profile Setup",
    "Smart Matching",
    "Application Submission",
    "Application Status",
    "Document Management",
    "Post-Internship Assessment",
    "Notification",
  ]

  const filteredLogs = mockActivityLogs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesModule = selectedModule === "all" || log.module === selectedModule
    const matchesStatus = selectedStatus === "all" || log.status === selectedStatus

    return matchesSearch && matchesModule && matchesStatus
  })

  return (
    <div className="flex flex-col min-h-screen">
      <Studentsnavbar />

      <div className="bg-yellow-400 py-2">
        <div className="container mx-auto px-4">
          <nav className="text-right space-x-8">
            <a href="/internship" className="hover:underline font-medium">
              Internship
            </a>
            <a href="/studentevaluation" className="hover:underline font-medium">
              Evaluation
            </a>
            <a href="/partners2" className="hover:underline font-medium">
              Industry Partners
            </a>
          </nav>
        </div>
      </div>

    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Student Activity Logs</h1>
            <p className="text-muted-foreground mt-1">
              Track student engagement across all internship management modules
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-sm">
              <User className="w-3 h-3 mr-1" />
              John Doe (STU001)
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <ActivityStatsCards logs={mockActivityLogs} />

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filter Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedModule} onValueChange={setSelectedModule}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="All Modules" />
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
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Activity Logs List */}
        <ActivityLogsList logs={filteredLogs} />
      </div>
    </div>
    <Footer />
  </div>
  )
}

export default ActivityLogsPage
