"use client"

import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Download,
  TrendingUp,
  Users,
  Building2,
  GraduationCap,
  FileText,
  Table,
  Filter,
  Calendar,
  RefreshCw,
} from "lucide-react"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts"
import { useState, useMemo } from "react"

// Sample data for charts
const allDepartmentData = [
  { department: "Information Technology", completed: 145, inProgress: 23, total: 168 },
  { department: "Computer Science", completed: 132, inProgress: 18, total: 150 },
  { department: "Civil Engineering", completed: 98, inProgress: 15, total: 113 },
  { department: "Architecture", completed: 87, inProgress: 12, total: 99 },
  { department: "Nursing", completed: 76, inProgress: 9, total: 85 },
  { department: "Medical Technology", completed: 65, inProgress: 11, total: 76 },
  { department: "Psychology", completed: 58, inProgress: 8, total: 66 },
  { department: "Accountancy", completed: 52, inProgress: 7, total: 59 },
  { department: "Financial Management", completed: 45, inProgress: 6, total: 51 },
  { department: "Marketing Management", completed: 38, inProgress: 5, total: 43 },
  { department: "Tourism", completed: 32, inProgress: 4, total: 36 },
]

const allPlacementTrends = [
  { month: "Sep", rate: 78.5, placements: 89 },
  { month: "Oct", rate: 82.1, placements: 124 },
  { month: "Nov", rate: 85.3, placements: 156 },
  { month: "Dec", rate: 88.7, placements: 178 },
  { month: "Jan", rate: 87.2, placements: 203 },
  { month: "Feb", rate: 89.4, placements: 234 },
  { month: "Mar", rate: 91.1, placements: 267 },
  { month: "Apr", rate: 87.3, placements: 289 },
]

const allPartnerData = [
  { name: "Tech Solutions Inc.", placements: 45, growth: "+12%", department: "Information Technology" },
  { name: "Global Consulting Group", placements: 38, growth: "+8%", department: "Financial Management" },
  { name: "Innovation Labs", placements: 32, growth: "+15%", department: "Computer Science" },
  { name: "Digital Marketing Pro", placements: 28, growth: "+5%", department: "Marketing Management" },
  { name: "Engineering Corp", placements: 24, growth: "+20%", department: "Civil Engineering" },
  { name: "Design Studio Plus", placements: 22, growth: "+18%", department: "Architecture" },
  { name: "Healthcare Partners", placements: 19, growth: "+7%", department: "Nursing" },
  { name: "Medical Labs Inc.", placements: 17, growth: "+10%", department: "Medical Technology" },
  { name: "Wellness Center", placements: 15, growth: "+6%", department: "Psychology" },
  { name: "Finance Solutions", placements: 13, growth: "+9%", department: "Accountancy" },
  { name: "Travel & Tourism Co.", placements: 11, growth: "+4%", department: "Tourism" },
]

export default function AnalyticsDashboard() {
  const [isExporting, setIsExporting] = useState(false)
  const [filters, setFilters] = useState({
    department: "all",
    dateRange: "all",
    status: "all",
    partner: "all",
  })

  const filteredData = useMemo(() => {
    let departmentData = allDepartmentData
    let partnerData = allPartnerData
    let placementTrends = allPlacementTrends

    // Filter by department
    if (filters.department !== "all") {
      departmentData = departmentData.filter((d) => d.department === filters.department)
      partnerData = partnerData.filter((p) => p.department === filters.department)
    }

    // Filter by date range (simplified - in real app would filter by actual dates)
    if (filters.dateRange === "recent") {
      placementTrends = placementTrends.slice(-4) // Last 4 months
    } else if (filters.dateRange === "semester") {
      placementTrends = placementTrends.slice(-6) // Last 6 months
    }

    return { departmentData, partnerData, placementTrends }
  }, [filters])

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }))
  }

  const resetFilters = () => {
    setFilters({
      department: "all",
      dateRange: "all",
      status: "all",
      partner: "all",
    })
  }

  const handlePDFExport = async () => {
    setIsExporting(true)
    try {
      const metrics = {
        totalInternships: 1247,
        placementRate: 87.3,
        activePartners: 156,
        studentsPlaced: 1089,
      }
      generatePDFSummary(metrics, filteredData.departmentData, filteredData.placementTrends, filteredData.partnerData)
    } finally {
      setIsExporting(false)
    }
  }

  const handleCSVExport = (dataType) => {
    setIsExporting(true)
    try {
      switch (dataType) {
        case "department":
          generateCSV(filteredData.departmentData, "department-analytics")
          break
        case "placement":
          generateCSV(filteredData.placementTrends, "placement-trends")
          break
        case "partner":
          generateCSV(filteredData.partnerData, "partner-analysis")
          break
        case "all":
          const combinedData = [
            ...filteredData.departmentData.map((d) => ({ ...d, type: "department" })),
            ...filteredData.placementTrends.map((p) => ({ ...p, type: "placement" })),
            ...filteredData.partnerData.map((p) => ({ ...p, type: "partner" })),
          ]
          generateCSV(combinedData, "complete-analytics-data")
          break
      }
    } finally {
      setIsExporting(false)
    }
  }

  // Inline export functions to replace external utilities
  const generateCSV = (data, filename) => {
    if (!data.length) return

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header]
            // Escape commas and quotes in CSV values
            if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`
            }
            return value
          })
          .join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `${filename}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const generatePDFSummary = (metrics, departmentData, placementTrends, partnerData) => {
    const reportContent = `
INTERNSHIP ANALYTICS REPORT
Generated on: ${new Date().toLocaleDateString()}

EXECUTIVE SUMMARY
================
Total Internships: ${metrics.totalInternships}
Placement Rate: ${metrics.placementRate}%
Active Partners: ${metrics.activePartners}
Students Placed: ${metrics.studentsPlaced}

DEPARTMENT PERFORMANCE
=====================
${departmentData
  .map(
    (dept) =>
      `${dept.department}: ${dept.completed} completed, ${dept.inProgress} in progress (${(
        (dept.completed / dept.total) *
        100
      ).toFixed(1)}% completion rate)`,
  )
  .join("\n")}

PLACEMENT TRENDS
===============
${placementTrends
  .map((trend) => `${trend.month}: ${trend.rate}% placement rate, ${trend.placements} total placements`)
  .join("\n")}

TOP PARTNERS
===========
${partnerData
  .slice(0, 10)
  .map(
    (partner, index) => `${index + 1}. ${partner.name} - ${partner.placements} placements (${partner.growth} growth)`,
  )
  .join("\n")}

Report generated by Analytics & Reporting Module
    `.trim()

    const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "internship-analytics-summary.txt")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 ">
        <Sidebar />
        <main className="flex-1 min-h-0 bg-background overflow-auto">
          {/* Header Section */}
          <div className="border-b border-border bg-card">
            <div className="container mx-auto px-6 py-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2">Analytics & Reporting</h1>
                  <p className="text-muted-foreground">
                    Comprehensive insights into internship programs and placement success
                  </p>
                </div>
                <Button
                  className="bg-gray-300 hover:bg-gray-300 text-primary-foreground"
                  onClick={handlePDFExport}
                  disabled={isExporting}
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isExporting ? "Generating..." : "Export Reports"}
                </Button>
              </div>
            </div>
          </div>

          <div className="container mx-auto px-6 py-8">
            <Card className="bg-card border-border mb-8">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filters & Date Range
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Customize your analytics view by department, time period, and status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="space-y-2">
                    <Label htmlFor="department-filter" className="text-sm font-medium text-foreground">
                      Department
                    </Label>
                    <Select value={filters.department} onValueChange={(value) => handleFilterChange("department", value)}>
                      <SelectTrigger className="bg-input border-border">
                        <SelectValue placeholder="All Departments" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Departments</SelectItem>
                        <SelectItem value="Information Technology">Information Technology</SelectItem>
                        <SelectItem value="Computer Science">Computer Science</SelectItem>
                        <SelectItem value="Architecture">Architecture</SelectItem>
                        <SelectItem value="Civil Engineering">Civil Engineering</SelectItem>
                        <SelectItem value="Nursing">Nursing</SelectItem>
                        <SelectItem value="Medical Technology">Medical Technology</SelectItem>
                        <SelectItem value="Psychology">Psychology</SelectItem>
                        <SelectItem value="Accountancy">Accountancy</SelectItem>
                        <SelectItem value="Financial Management">Financial Management</SelectItem>
                        <SelectItem value="Marketing Management">Marketing Management</SelectItem>
                        <SelectItem value="Tourism">Tourism</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date-range" className="text-sm font-medium text-foreground">
                      Date Range
                    </Label>
                    <Select value={filters.dateRange} onValueChange={(value) => handleFilterChange("dateRange", value)}>
                      <SelectTrigger className="bg-input border-border">
                        <SelectValue placeholder="All Time" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="recent">Last 4 Months</SelectItem>
                        <SelectItem value="semester">Current Semester</SelectItem>
                        <SelectItem value="year">Academic Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status-filter" className="text-sm font-medium text-foreground">
                      Status
                    </Label>
                    <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
                      <SelectTrigger className="bg-input border-border">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="custom-date" className="text-sm font-medium text-foreground">
                      Custom Date
                    </Label>
                    <Input type="date" className="bg-input border-border" placeholder="Select date" />
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm" onClick={resetFilters} className="border-border bg-transparent">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset Filters
                  </Button>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    Showing data for: {filters.department === "all" ? "All Departments" : filters.department} |{" "}
                    {filters.dateRange === "all" ? "All Time" : filters.dateRange}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Total Internships</CardTitle>
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">1,247</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-chart-3">+12.5%</span> from last semester
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Placement Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">87.3%</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-chart-3">+3.2%</span> from last semester
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Active Partners</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">156</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-chart-3">+8</span> new this semester
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Students Placed</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">1,089</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-chart-3">+156</span> from last semester
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card className="bg-card border-border flex flex-col">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Internship Progress by Department</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Track completion rates across academic departments
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={filteredData.departmentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis
                          dataKey="department"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Legend />
                        <Bar dataKey="completed" fill="hsl(var(--chart-3))" name="Completed" radius={[0, 0, 4, 4]} />
                        <Bar dataKey="inProgress" fill="hsl(var(--chart-1))" name="In Progress" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border flex flex-col">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Placement Success Trends</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Monthly placement rates over the academic year
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={filteredData.placementTrends} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                        <YAxis yAxisId="rate" stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[70, 95]} />
                        <YAxis
                          yAxisId="placements"
                          orientation="right"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Legend />
                        <Line
                          yAxisId="rate"
                          type="monotone"
                          dataKey="rate"
                          stroke="hsl(var(--chart-2))"
                          name="Placement Rate (%)"
                          strokeWidth={3}
                          dot={{ fill: "hsl(var(--chart-2))", strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, stroke: "hsl(var(--chart-2))", strokeWidth: 2 }}
                        />
                        <Line
                          yAxisId="placements"
                          type="monotone"
                          dataKey="placements"
                          stroke="hsl(var(--chart-4))"
                          name="Total Placements"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={{ fill: "hsl(var(--chart-4))", strokeWidth: 2, r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Partner Participation Section */}
            <Card className="bg-card border-border mb-8">
              <CardHeader>
                <CardTitle className="text-card-foreground">Top Partner Organizations</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Most active partners by internship placements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredData.partnerData.slice(0, 5).map((partner, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground font-semibold">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{partner.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {partner.placements} placements • {partner.department}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-chart-3 text-white">
                        {partner.growth}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Export and Filter Controls */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Report Generation</CardTitle>
                <CardDescription className="text-muted-foreground">Generate and download comprehensive reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button
                    variant="outline"
                    className="border-border bg-transparent"
                    onClick={handlePDFExport}
                    disabled={isExporting}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Generate PDF Summary
                  </Button>
                  <Button
                    variant="outline"
                    className="border-border bg-transparent"
                    onClick={() => handleCSVExport("all")}
                    disabled={isExporting}
                  >
                    <Table className="w-4 h-4 mr-2" />
                    Export CSV Data
                  </Button>
                  <Button
                    variant="outline"
                    className="border-border bg-transparent"
                    onClick={() => handleCSVExport("department")}
                    disabled={isExporting}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Department Report
                  </Button>
                  <Button
                    variant="outline"
                    className="border-border bg-transparent"
                    onClick={() => handleCSVExport("partner")}
                    disabled={isExporting}
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Partner Analysis
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
