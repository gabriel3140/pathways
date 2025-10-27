"use client"

import { useState } from "react"
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  GraduationCap,
  Users,
  Building2,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  Eye,
  XCircle,
  AlertTriangle,
  AlertCircle,
} from "lucide-react"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { cn } from "@/lib/utils"

const COURSES = [
  "All Programs",
  "Information Technology",
  "Computer Science",
  "Architecture",
  "Civil Engineering",
  "Nursing",
  "Medical Technology",
  "Psychology",
  "Accountancy",
  "Financial Management",
  "Marketing Management",
  "Tourism",
]

const placementData = [
  { month: "Jan", placed: 145, pending: 32, rejected: 8 },
  { month: "Feb", placed: 168, pending: 28, rejected: 12 },
  { month: "Mar", placed: 192, pending: 35, rejected: 10 },
  { month: "Apr", placed: 178, pending: 42, rejected: 15 },
  { month: "May", placed: 205, pending: 38, rejected: 9 },
  { month: "Jun", placed: 220, pending: 45, rejected: 11 },
]

const applicationData = [
  { week: "Week 1", applications: 45 },
  { week: "Week 2", applications: 52 },
  { week: "Week 3", applications: 48 },
  { week: "Week 4", applications: 61 },
  { week: "Week 5", applications: 55 },
  { week: "Week 6", applications: 67 },
  { week: "Week 7", applications: 72 },
  { week: "Week 8", applications: 68 },
]

const students = [
  {
    id: "STU-2024-001",
    name: "Sarah Johnson",
    course: "Computer Science",
    partner: "Tech Solutions Inc.",
    status: "placed",
    alignment: 95,
    date: "2024-01-15",
  },
  {
    id: "STU-2024-002",
    name: "Michael Chen",
    course: "Information Technology",
    partner: "Digital Innovations",
    status: "placed",
    alignment: 92,
    date: "2024-01-18",
  },
  {
    id: "STU-2024-003",
    name: "Emily Rodriguez",
    course: "Nursing",
    partner: "Healthcare Partners",
    status: "pending",
    alignment: 88,
    date: "2024-02-01",
  },
  {
    id: "STU-2024-004",
    name: "David Kim",
    course: "Architecture",
    partner: "Design Studio Co.",
    status: "placed",
    alignment: 90,
    date: "2024-01-22",
  },
  {
    id: "STU-2024-005",
    name: "Jessica Martinez",
    course: "Accountancy",
    partner: "Financial Services Ltd.",
    status: "pending",
    alignment: 85,
    date: "2024-02-05",
  },
  {
    id: "STU-2024-006",
    name: "Ryan Thompson",
    course: "Civil Engineering",
    partner: "Construction Group",
    status: "review",
    alignment: 78,
    date: "2024-02-08",
  },
  {
    id: "STU-2024-007",
    name: "Amanda Lee",
    course: "Marketing Management",
    partner: "Marketing Agency",
    status: "placed",
    alignment: 93,
    date: "2024-01-28",
  },
  {
    id: "STU-2024-008",
    name: "Christopher Brown",
    course: "Psychology",
    partner: "Wellness Center",
    status: "pending",
    alignment: 87,
    date: "2024-02-10",
  },
]

const partners = [
  { name: "Tech Solutions Inc.", students: 45, alignment: 95, status: "excellent" },
  { name: "Healthcare Partners", students: 38, alignment: 92, status: "excellent" },
  { name: "Design Studio Co.", students: 32, alignment: 88, status: "good" },
  { name: "Financial Services Ltd.", students: 28, alignment: 85, status: "good" },
  { name: "Construction Group", students: 24, alignment: 78, status: "fair" },
  { name: "Marketing Agency", students: 22, alignment: 82, status: "good" },
]

function MetricCard({ title, value, change, trend, icon: Icon, description }) {
  return (
    <Card className="bg-card">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-semibold text-foreground">{value}</p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={cn(
                  "flex items-center text-sm font-medium",
                  trend === "up" ? "text-chart-2" : "text-chart-5",
                )}
              >
                {trend === "up" ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                {change}
              </span>
              <span className="text-xs text-muted-foreground">{description}</span>
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  const [selectedCourse, setSelectedCourse] = useState("All Programs")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredStudents = students.filter((student) => {
    const matchesCourse = selectedCourse === "All Programs" || student.course === selectedCourse
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.partner.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCourse && matchesSearch
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case "placed":
        return <CheckCircle2 className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      case "review":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <XCircle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "placed":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20"
      case "pending":
        return "bg-chart-3/10 text-chart-3 border-chart-3/20"
      case "review":
        return "bg-chart-5/10 text-chart-5 border-chart-5/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Program Oversight</h1>
                <p className="text-sm text-muted-foreground">Dean's Validation Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search students, partners..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-[240px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {COURSES.map((course) => (
                  <SelectItem key={course} value={course}>
                    {course}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedCourse !== "All Programs" && (
            <Badge variant="secondary" className="text-sm">
              Filtered: {selectedCourse}
            </Badge>
          )}
        </div>

        {/* Key Metrics */}
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Students"
            value="1,247"
            change="+12.5%"
            trend="up"
            icon={Users}
            description="Enrolled in placement programs"
          />
          <MetricCard
            title="Active Placements"
            value="892"
            change="+8.3%"
            trend="up"
            icon={CheckCircle2}
            description="Currently placed students"
          />
          <MetricCard
            title="Partner Organizations"
            value="156"
            change="+15.2%"
            trend="up"
            icon={Building2}
            description="Active partnerships"
          />
          <MetricCard
            title="Pending Applications"
            value="234"
            change="-5.1%"
            trend="down"
            icon={Clock}
            description="Awaiting review"
          />
        </div>

        {/* Charts Row */}
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          {/* Placement Chart */}
          <Card className="bg-card">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Placement Status Trends</CardTitle>
                  <CardDescription>Monthly placement outcomes over time</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-chart-1/10 text-chart-1 border-chart-1/20">
                    Placed
                  </Badge>
                  <Badge variant="outline" className="bg-chart-3/10 text-chart-3 border-chart-3/20">
                    Pending
                  </Badge>
                  <Badge variant="outline" className="bg-chart-5/10 text-chart-5 border-chart-5/20">
                    Rejected
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={placementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="placed" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rejected" fill="hsl(var(--chart-5))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Applications Chart */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Application Volume</CardTitle>
              <CardDescription>Weekly application submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center gap-4">
                <div>
                  <p className="text-2xl font-semibold text-foreground">234</p>
                  <p className="text-sm text-muted-foreground">Total this period</p>
                </div>
                <div className="h-8 w-px bg-border" />
                <div>
                  <p className="text-2xl font-semibold text-chart-2">+18.5%</p>
                  <p className="text-sm text-muted-foreground">vs. last period</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={applicationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="applications"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Partner Alignment */}
        <div className="mb-6">
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Partner Organization Alignment</CardTitle>
              <CardDescription>Academic requirement alignment scores for partner organizations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {partners.map((partner) => (
                  <div
                    key={partner.name}
                    className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground">{partner.name}</p>
                          {partner.alignment >= 90 ? (
                            <CheckCircle2 className="h-4 w-4 text-chart-2" />
                          ) : partner.alignment < 80 ? (
                            <AlertCircle className="h-4 w-4 text-chart-5" />
                          ) : null}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-muted-foreground">{partner.students} students</span>
                          <Badge
                            variant={partner.alignment >= 90 ? "default" : "secondary"}
                            className={
                              partner.alignment >= 90
                                ? "bg-chart-2/10 text-chart-2 border-chart-2/20"
                                : partner.alignment >= 80
                                  ? "bg-chart-3/10 text-chart-3 border-chart-3/20"
                                  : "bg-chart-5/10 text-chart-5 border-chart-5/20"
                            }
                          >
                            {partner.alignment}% aligned
                          </Badge>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${partner.alignment}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Student Placement Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Student Placement Status</CardTitle>
                <CardDescription>Monitor individual student placements and academic alignment</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Advanced Filters
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Student ID</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Name</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Program</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Partner Organization</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Alignment</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Date</th>
                    <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b border-border last:border-0">
                      <td className="py-4 text-sm font-mono text-muted-foreground">{student.id}</td>
                      <td className="py-4 text-sm font-medium text-foreground">{student.name}</td>
                      <td className="py-4 text-sm text-foreground">{student.course}</td>
                      <td className="py-4 text-sm text-foreground">{student.partner}</td>
                      <td className="py-4">
                        <Badge variant="outline" className={getStatusColor(student.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(student.status)}
                            {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                          </span>
                        </Badge>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${student.alignment}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-foreground">{student.alignment}%</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-muted-foreground">{student.date}</td>
                      <td className="py-4 text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredStudents.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-sm text-muted-foreground">No students found matching your criteria</p>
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
