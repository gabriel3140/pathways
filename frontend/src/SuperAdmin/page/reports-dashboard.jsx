"use client"

import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  Users,
  Building2,
  TrendingUp,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Search,
} from "lucide-react"
import MatchingAnalytics from "../components/matching-analytics"
import { IndividualReports } from "../components/individual-reports"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"

// Mock data for demonstration
const matchingData = [
  { month: "Jan", successful: 45, pending: 12, failed: 8 },
  { month: "Feb", successful: 52, pending: 15, failed: 6 },
  { month: "Mar", successful: 48, pending: 18, failed: 9 },
  { month: "Apr", successful: 61, pending: 14, failed: 7 },
  { month: "May", successful: 55, pending: 16, failed: 5 },
  { month: "Jun", successful: 67, pending: 11, failed: 4 },
]

const industryData = [
  { name: "Technology", value: 35, color: "hsl(var(--chart-1))" },
  { name: "Finance", value: 25, color: "hsl(var(--chart-2))" },
  { name: "Healthcare", value: 20, color: "hsl(var(--chart-3))" },
  { name: "Manufacturing", value: 12, color: "hsl(var(--chart-4))" },
  { name: "Other", value: 8, color: "hsl(var(--chart-5))" },
]

const allMatches = [
  {
    id: 1,
    student: "Sarah Johnson",
    company: "TechCorp Inc.",
    position: "Software Engineering Intern",
    status: "successful",
    matchScore: 92,
    date: "2024-01-15",
    industry: "Technology",
    major: "Computer Science",
    skills: ["React", "Python"],
    location: "San Francisco, CA",
  },
  {
    id: 2,
    student: "Michael Chen",
    company: "DataFlow Solutions",
    position: "Data Science Intern",
    status: "pending",
    matchScore: 88,
    date: "2024-01-14",
    industry: "Technology",
    major: "Data Science",
    skills: ["Python", "SQL"],
    location: "New York, NY",
  },
  {
    id: 3,
    student: "Emily Rodriguez",
    company: "FinanceFirst",
    position: "Financial Analyst Intern",
    status: "successful",
    matchScore: 85,
    date: "2024-01-13",
    industry: "Finance",
    major: "Finance",
    skills: ["Excel", "Financial Modeling"],
    location: "Chicago, IL",
  },
  {
    id: 4,
    student: "David Kim",
    company: "HealthTech Labs",
    position: "Research Intern",
    status: "failed",
    matchScore: 72,
    date: "2024-01-12",
    industry: "Healthcare",
    major: "Biology",
    skills: ["Research", "Data Analysis"],
    location: "Boston, MA",
  },
  {
    id: 5,
    student: "Lisa Wang",
    company: "TechCorp Inc.",
    position: "Frontend Developer Intern",
    status: "successful",
    matchScore: 89,
    date: "2024-01-11",
    industry: "Technology",
    major: "Computer Science",
    skills: ["React", "JavaScript"],
    location: "San Francisco, CA",
  },
]

export default function ReportsDashboard() {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredMatches = allMatches.filter((match) => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        match.student.toLowerCase().includes(searchLower) ||
        match.company.toLowerCase().includes(searchLower) ||
        match.position.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case "successful":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  const getStatusBadge = (status) => {
    const variants = {
      successful: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      failed: "bg-red-100 text-red-800 border-red-200",
    }

    return (
      <Badge variant="outline" className={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <SideBar />
        <div className="flex-1 min-h-screen bg-background">
          <div className="w-full px-6 py-6">
            {/* Header */}
            <div className="border-b bg-card">
              <div>
                <div className="flex items-center justify-between container mx-auto px-6 py-4">
                  <div>
                    <h1 className="text-3xl font-bold text-foreground">Internship Matching Reports</h1>
                    <p className="text-muted-foreground mt-1 mb-6">
                      Comprehensive analytics and insights on student-industry partner matching outcomes
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Search bar */}
            <div className="mt-6 mb-8 flex items-center gap-4">
              <div className="relative flex-1 max-w-md">    
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search students, companies, or positions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Matches</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{filteredMatches.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {filteredMatches.length !== allMatches.length && <span>Filtered from {allMatches.length} total</span>}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {filteredMatches.length > 0
                      ? Math.round(
                          (filteredMatches.filter((m) => m.status === "successful").length / filteredMatches.length) *
                            100,
                        )
                      : 0}
                    %
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {filteredMatches.filter((m) => m.status === "successful").length} successful matches
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Partners</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{new Set(filteredMatches.map((m) => m.company)).size}</div>
                  <p className="text-xs text-muted-foreground">Unique companies in results</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Match Score</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {filteredMatches.length > 0
                      ? Math.round(filteredMatches.reduce((sum, m) => sum + m.matchScore, 0) / filteredMatches.length)
                      : 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Average across filtered results</p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="matches">Recent Matches</TabsTrigger>
                <TabsTrigger value="reports">Detailed Reports</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Matching Trends */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Matching Trends</CardTitle>
                      <CardDescription>Monthly matching outcomes over time</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={matchingData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="successful" fill="hsl(var(--chart-1))" name="Successful" />
                          <Bar dataKey="pending" fill="hsl(var(--chart-2))" name="Pending" />
                          <Bar dataKey="failed" fill="hsl(var(--chart-3))" name="Failed" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Industry Distribution */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Industry Distribution</CardTitle>
                      <CardDescription>Breakdown of matches by industry sector</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={industryData}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {industryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <MatchingAnalytics />
              </TabsContent>

              <TabsContent value="matches" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Matching Results</CardTitle>
                    <CardDescription>
                      {filteredMatches.length === allMatches.length
                        ? "All student-industry partner matches"
                        : `Showing ${filteredMatches.length} of ${allMatches.length} matches`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredMatches.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No matches found with the current search. Try adjusting your search term.
                        </div>
                      ) : (
                        filteredMatches.map((match) => (
                          <div key={match.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-4">
                              {getStatusIcon(match.status)}
                              <div>
                                <div className="font-medium">{match.student}</div>
                                <div className="text-sm text-muted-foreground">
                                  {match.position} at {match.company}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {match.industry}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {match.major}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {match.location}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="text-sm font-medium">Match Score: {match.matchScore}%</div>
                                <div className="text-xs text-muted-foreground">{match.date}</div>
                              </div>
                              {getStatusBadge(match.status)}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reports" className="space-y-6">
                <IndividualReports />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
