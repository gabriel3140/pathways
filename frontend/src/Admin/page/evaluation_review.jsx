import React, { useState } from "react"
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarDays, FileText, Users, BarChart3, Eye } from "lucide-react"

// Alternative EvaluationsList with table, search, and filter
function EvaluationsList({ type }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Dummy evaluation data with more info as per screenshot
  const evaluations = [
    {
      id: "EVL-001",
      studentName: "John Doe",
      studentId: "2023-0001",
      company: "Tech Solutions Inc.",
      submittedBy: "Industry Partner",
      date: "2023-06-15",
      rating: 4.5,
      maxRating: 5,
      status: "Reviewed",
      type: "industry",
    },
    {
      id: "EVL-002",
      studentName: "Jane Smith",
      studentId: "2023-0002",
      company: "Digital Innovations Co.",
      submittedBy: "Student",
      date: "2023-06-14",
      rating: 4.2,
      maxRating: 5,
      status: "Reviewed",
      type: "student",
    },
    {
      id: "EVL-003",
      studentName: "Michael Johnson",
      studentId: "2023-0003",
      company: "WebDev Solutions",
      submittedBy: "Industry Partner",
      date: "2023-06-16",
      rating: 3.8,
      maxRating: 5,
      status: "Pending",
      type: "industry",
    },
    {
      id: "EVL-004",
      studentName: "Emily Williams",
      studentId: "2023-0004",
      company: "Creative Systems Ltd.",
      submittedBy: "Student",
      date: "2023-06-13",
      rating: 4.7,
      maxRating: 5,
      status: "Pending",
      type: "student",
    },
    {
      id: "EVL-005",
      studentName: "Robert Brown",
      studentId: "2023-0005",
      company: "Innovative Tech Corp.",
      submittedBy: "Industry Partner",
      date: "2023-06-12",
      rating: 4.0,
      maxRating: 5,
      status: "Reviewed",
      type: "industry",
    },
  ]

  // Filter data by type prop
  let filtered = type === "all" ? evaluations : evaluations.filter((e) => e.type === type)

  // Filter by status
  if (statusFilter !== "all") {
    filtered = filtered.filter((e) => e.status.toLowerCase() === statusFilter)
  }

  // Search by student name, id, or company (case insensitive)
  if (searchTerm.trim() !== "") {
    const lowerSearch = searchTerm.toLowerCase()
    filtered = filtered.filter(
      (e) =>
        e.studentName.toLowerCase().includes(lowerSearch) ||
        e.studentId.toLowerCase().includes(lowerSearch) ||
        e.company.toLowerCase().includes(lowerSearch)
    )
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
        <input
          type="search"
          placeholder="Search by student name, ID, or company..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border rounded px-3 py-2 w-full md:max-w-md placeholder-muted-foreground"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded px-3 py-2 w-full md:w-auto"
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="reviewed">Reviewed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div className="overflow-x-auto border rounded">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-3">Evaluation ID</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Submitted By</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center py-6 text-muted-foreground">
                  No evaluations found.
                </td>
              </tr>
            )}
            {filtered.map((e) => (
              <tr key={e.id} className="border-b last:border-none hover:bg-muted/50">
                <td className="px-4 py-3 font-semibold">{e.id}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold">{e.studentName}</div>
                  <div className="text-xs text-muted-foreground">{e.studentId}</div>
                </td>
                <td className="px-4 py-3">{e.company}</td>
                <td className="px-4 py-3">{e.submittedBy}</td>
                <td className="px-4 py-3">{e.date}</td>
                <td className="px-4 py-3">
                  {e.rating}/{e.maxRating}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
                      e.status.toLowerCase() === "reviewed"
                        ? "bg-green-900 text-green-300"
                        : "bg-yellow-900 text-yellow-300"
                    }`}
                  >
                    {e.status}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium cursor-pointer flex items-center gap-1 text-primary">
                  <Eye className="w-4 h-4" />
                  View
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function EvaluationStats() {
  const stats = [
    { label: "Average Score", value: "4.2" },
    { label: "Most Improved", value: "Student A" },
    { label: "Pending Reviews", value: "23" },
    { label: "Completed Evaluations", value: "225" },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-muted p-4 rounded flex flex-col items-start"
        >
          <div className="text-sm text-muted-foreground">{stat.label}</div>
          <div className="text-xl font-bold">{stat.value}</div>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 overflow-auto px-6 py-10">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Evaluation Review Dashboard
                </h1>
                <p className="text-muted-foreground">
                  Review and analyze OJT evaluations from students and industry
                  partners
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Evaluations</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">248</div>
                  <p className="text-xs text-muted-foreground">+12% from last semester</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">23</div>
                  <p className="text-xs text-muted-foreground">4 new today</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Industry Partners</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">42</div>
                  <p className="text-xs text-muted-foreground">+3 new partners</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4.2/5.0</div>
                  <p className="text-xs text-muted-foreground">+0.3 from last semester</p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="all" className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">All Evaluations</TabsTrigger>
                <TabsTrigger value="student">Student Evaluations</TabsTrigger>
                <TabsTrigger value="industry">Industry Partner Evaluations</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4">
                <EvaluationsList type="all" />
              </TabsContent>

              <TabsContent value="student" className="space-y-4">
                <EvaluationsList type="student" />
              </TabsContent>

              <TabsContent value="industry" className="space-y-4">
                <EvaluationsList type="industry" />
              </TabsContent>

              <TabsContent value="analytics" className="space-y-4">
                <EvaluationStats />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
