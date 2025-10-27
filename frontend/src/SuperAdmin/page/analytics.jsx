"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileText, FileSpreadsheet, TrendingUp, Users, Building, GraduationCap, AlertCircle, CheckCircle, X } from "lucide-react"

import { getApiBase } from "@/lib/apiBase"
const API_BASE_URL = getApiBase()

// Toast notification component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  const bgColor = type === "success" ? "bg-green-50 border-green-200" : type === "error" ? "bg-red-50 border-red-200" : "bg-blue-50 border-blue-200"
  const textColor = type === "success" ? "text-green-800" : type === "error" ? "text-red-800" : "text-blue-800"
  const Icon = type === "success" ? CheckCircle : type === "error" ? AlertCircle : AlertCircle

  return (
    <div className={`fixed top-4 right-4 p-4 border rounded-lg flex items-center gap-3 max-w-sm ${bgColor} ${textColor} z-50 shadow-lg`}>
      <Icon className="w-5 h-5 flex-shrink-0" />
      <p className="text-sm font-medium">{message}</p>
      <button onClick={onClose} className="ml-2">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export default function AnalyticsDashboard() {
  const [selectedDepartment, setSelectedDepartment] = useState("all")
  const [selectedPeriod, setSelectedPeriod] = useState("6months")
  const [departmentData, setDepartmentData] = useState([])
  const [monthlyProgress, setMonthlyProgress] = useState([])
  const [partnerDistribution, setPartnerDistribution] = useState([])
  const [recentPlacements, setRecentPlacements] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [totals, setTotals] = useState({
    totalStudents: 0,
    totalPlaced: 0,
    totalPartners: 0,
    overallSuccessRate: 0,
  })

  const showToast = (message, type = "info") => {
    setToast({ message, type })
  }

  // Fetch analytics data
  useEffect(() => {
    fetchAnalytics()
  }, [selectedPeriod])

  const fetchAnalytics = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("user_token")
      const response = await fetch(`${API_BASE_URL}/analytics?period=${selectedPeriod}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      if (data.success && data.data) {
        setDepartmentData(data.data.departmentData || [])
        setMonthlyProgress(data.data.monthlyProgress || [])
        setPartnerDistribution(data.data.partnerDistribution || [])
        setRecentPlacements(data.data.recentPlacements || [])
        setTotals(data.data.totals || {
          totalStudents: 0,
          totalPlaced: 0,
          totalPartners: 0,
          overallSuccessRate: 0,
        })
      } else {
        throw new Error(data.message || "Failed to fetch analytics")
      }
    } catch (error) {
      console.error("Error fetching analytics:", error)
      showToast("Failed to load analytics data. Using sample data.", "error")
      // Use fallback data
      setDepartmentData([
        { department: "Computer Science", students: 0, placed: 0, partners: 0, successRate: 0 },
      ])
      setMonthlyProgress([])
      setPartnerDistribution([])
      setRecentPlacements([])
    } finally {
      setIsLoading(false)
    }
  }

  const filteredData =
    selectedDepartment === "all"
      ? departmentData
      : departmentData.filter(
          (dept) => dept.department.toLowerCase() === selectedDepartment.toLowerCase()
        )

  const totalStudents = filteredData.reduce((sum, dept) => sum + dept.students, 0)
  const totalPlaced = filteredData.reduce((sum, dept) => sum + dept.placed, 0)
  const totalPartners = filteredData.reduce((sum, dept) => sum + dept.partners, 0)
  const overallSuccessRate = totals.overallSuccessRate || (totalStudents > 0 ? Math.round((totalPlaced / totalStudents) * 100) : 0)

  const generatePDFReport = () => {
    showToast("PDF export feature coming soon!", "info")
  }

  const generateCSVReport = () => {
    try {
      const csvData = [
        ["Department", "Total Students", "Placed Students", "Partner Companies", "Success Rate (%)"],
        ...filteredData.map((dept) => [
          dept.department,
          dept.students.toString(),
          dept.placed.toString(),
          dept.partners.toString(),
          dept.successRate.toString(),
        ]),
      ]
      const csvContent = csvData.map((row) => row.join(",")).join("\n")
      const blob = new Blob([csvContent], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `internship-report-${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      showToast("CSV report downloaded successfully!", "success")
    } catch (error) {
      console.error("Error generating CSV:", error)
      showToast("Failed to generate CSV report", "error")
    }
  }

  // Get unique departments for filter
  const departments = departmentData.map((d) => d.department).filter(Boolean)

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 min-w-0 p-6 space-y-6 overflow-auto bg-white flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading analytics...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 min-w-0 p-6 space-y-6 overflow-auto bg-white">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">Analytics & Reporting</h1>
              <p className="text-muted-foreground">Comprehensive internship program insights and downloadable reports</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={generatePDFReport} className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Export PDF
              </Button>
              <Button onClick={generateCSVReport} variant="outline" className="flex items-center gap-2 bg-transparent">
                <FileSpreadsheet className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept.toLowerCase()}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Select Period" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="3months">Last 3 Months</SelectItem>
                <SelectItem value="6months">Last 6 Months</SelectItem>
                <SelectItem value="1year">Last Year</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totals.totalStudents || totalStudents}</div>
                <p className="text-xs text-muted-foreground">
                  {departmentData.length} {departmentData.length === 1 ? 'department' : 'departments'}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Successful Placements</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totals.totalPlaced || totalPlaced}</div>
                <p className="text-xs text-muted-foreground">
                  {overallSuccessRate}% success rate
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Partner Companies</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totals.totalPartners || totalPartners}</div>
                <p className="text-xs text-muted-foreground">
                  Active partnerships
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overallSuccessRate}%</div>
                <p className="text-xs text-muted-foreground">
                  Overall placement rate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Department Performance</CardTitle>
                <CardDescription>Placement success rates by department</CardDescription>
              </CardHeader>
              <CardContent>
                {filteredData.length > 0 ? (
                  <div className="space-y-4">
                    {filteredData.map((dept, index) => (
                      <div key={dept.department || index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{dept.department || 'Unknown'}</span>
                          <span className="text-sm text-muted-foreground">{dept.successRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${dept.successRate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>No department data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Partner Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Partner Distribution</CardTitle>
                <CardDescription>Types of partner organizations</CardDescription>
              </CardHeader>
              <CardContent>
                {partnerDistribution.length > 0 ? (
                  <div className="space-y-4">
                    {partnerDistribution.map((partner, index) => {
                      const colors = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]
                      const color = colors[index % colors.length]
                      const total = partnerDistribution.reduce((sum, p) => sum + p.value, 0)
                      const percentage = total > 0 ? Math.round((partner.value / total) * 100) : 0
                      
                      return (
                        <div key={partner.name || index} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
                            <span className="text-sm font-medium">{partner.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div
                                className="h-2 rounded-full transition-all duration-300"
                                style={{
                                  width: `${percentage}%`,
                                  backgroundColor: color,
                                }}
                              />
                            </div>
                            <span className="text-sm text-muted-foreground w-8">{percentage}%</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>No partner data available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Monthly Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Progress Tracking</CardTitle>
              <CardDescription>Applications and placements over time</CardDescription>
            </CardHeader>
            <CardContent>
              {monthlyProgress.length > 0 ? (
                <div className="space-y-6">
                  {/* Legend */}
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-sm">Applications</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-sm">Interviews</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-purple-500" />
                      <span className="text-sm">Placements</span>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="relative h-64 flex items-end justify-between gap-2 border-b border-l border-gray-200 p-4">
                    {monthlyProgress.map((month, index) => {
                      const maxValue = Math.max(
                        ...monthlyProgress.flatMap((m) => [m.applications || 0, m.interviews || 0, m.placements || 0]),
                        1
                      )
                      return (
                        <div key={month.month || index} className="flex flex-col items-center gap-2 flex-1">
                          <div className="flex items-end gap-1 h-48">
                            <div
                              className="bg-blue-500 w-4 rounded-t transition-all duration-300 hover:bg-blue-600"
                              style={{ height: `${((month.applications || 0) / maxValue) * 100}%` }}
                              title={`Applications: ${month.applications || 0}`}
                            />
                            <div
                              className="bg-green-500 w-4 rounded-t transition-all duration-300 hover:bg-green-600"
                              style={{ height: `${((month.interviews || 0) / maxValue) * 100}%` }}
                              title={`Interviews: ${month.interviews || 0}`}
                            />
                            <div
                              className="bg-purple-500 w-4 rounded-t transition-all duration-300 hover:bg-purple-600"
                              style={{ height: `${((month.placements || 0) / maxValue) * 100}%` }}
                              title={`Placements: ${month.placements || 0}`}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">{month.month}</span>
                        </div>
                      )
                    })}
                  </div>

                  {/* Values Table */}
                  {monthlyProgress.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-sm font-medium text-blue-600">Applications</div>
                        <div className="text-2xl font-bold">{monthlyProgress[monthlyProgress.length - 1].applications || 0}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-green-600">Interviews</div>
                        <div className="text-2xl font-bold">{monthlyProgress[monthlyProgress.length - 1].interviews || 0}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-purple-600">Placements</div>
                        <div className="text-2xl font-bold">{monthlyProgress[monthlyProgress.length - 1].placements || 0}</div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <p>No monthly progress data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Department Details Table */}
          <Card>
            <CardHeader>
              <CardTitle>Department Details</CardTitle>
              <CardDescription>Comprehensive breakdown by department</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredData.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Department</TableHead>
                      <TableHead>Total Students</TableHead>
                      <TableHead>Placed</TableHead>
                      <TableHead>Partners</TableHead>
                      <TableHead>Success Rate</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.map((dept, index) => (
                      <TableRow key={dept.department || index}>
                        <TableCell className="font-medium">{dept.department || 'Unknown'}</TableCell>
                        <TableCell>{dept.students}</TableCell>
                        <TableCell>{dept.placed}</TableCell>
                        <TableCell>{dept.partners}</TableCell>
                        <TableCell>{dept.successRate}%</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              dept.successRate >= 90 ? "default" : dept.successRate >= 85 ? "secondary" : "destructive"
                            }
                          >
                            {dept.successRate >= 90 ? "Excellent" : dept.successRate >= 85 ? "Good" : "Needs Improvement"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <p>No department data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Placements */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Placements</CardTitle>
              <CardDescription>Latest successful internship placements</CardDescription>
            </CardHeader>
            <CardContent>
              {recentPlacements.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentPlacements.map((placement, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{placement.student || 'Unknown'}</TableCell>
                        <TableCell>{placement.department || 'N/A'}</TableCell>
                        <TableCell>{placement.company || 'N/A'}</TableCell>
                        <TableCell>{placement.position || 'N/A'}</TableCell>
                        <TableCell>{placement.date ? new Date(placement.date).toLocaleDateString() : 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <p>No recent placements available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
