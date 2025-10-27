"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import {
  Users,
  CheckCircle,
  TrendingUp,
  Building2,
  Clock,
  Download,
  Filter,
  Search,
  AlertTriangle,
  Star,
  Calendar,
  Award,
  Target,
} from "lucide-react"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"

// Mock data for the OJT dashboard
const dashboardStats = {
  totalOJTPlacements: 1247,
  activeOJTPlacements: 892,
  completedOJT: 355,
  pendingOJTContracts: 43,
  documentComplianceRate: 89,
  partnerCompanies: 156,
  newOJTApplications: 28,
  averageOJTDuration: 120, // days
  successfulPlacements: 94, // percentage
  studentSatisfactionRate: 4.6, // out of 5
  employerSatisfactionRate: 4.4, // out of 5
  jobOfferRate: 67, // percentage of students who get job offers
  documentsPendingReview: 23,
  upcomingEvaluations: 45,
  contractsExpiringThisWeek: 12,
}

const contractStatuses = [
  { status: "Signed", count: 756, percentage: 85, color: "bg-green-500" },
  { status: "Pending Review", count: 89, percentage: 10, color: "bg-yellow-500" },
  { status: "Rejected", count: 34, percentage: 4, color: "bg-red-500" },
  { status: "Draft", count: 13, percentage: 1, color: "bg-gray-500" },
]

const performanceMetrics = [
  { metric: "Placement Success Rate", value: 94, target: 90, status: "above" },
  { metric: "Document Compliance", value: 89, target: 95, status: "below" },
  { metric: "Partner Retention", value: 87, target: 85, status: "above" },
  { metric: "Student Satisfaction", value: 92, target: 90, status: "above" },
  { metric: "Employer Satisfaction", value: 88, target: 90, status: "below" },
]

const criticalAlerts = [
  { id: 1, type: "urgent", message: "12 contracts expiring this week", action: "Review contracts", priority: "high" },
  { id: 2, type: "warning", message: "23 documents pending review", action: "Process documents", priority: "medium" },
  { id: 3, type: "info", message: "45 evaluations due this month", action: "Schedule evaluations", priority: "medium" },
  { id: 4, type: "urgent", message: "5 students without placements", action: "Find placements", priority: "high" },
]

const departmentData = [
  { department: "Information Technology", active: 234, completed: 89, pending: 12, compliance: 94 },
  { department: "Computer Science", active: 198, completed: 76, pending: 8, compliance: 91 },
  { department: "Civil Engineering", active: 156, completed: 67, pending: 15, compliance: 87 },
  { department: "Architecture", active: 123, completed: 45, pending: 6, compliance: 96 },
  { department: "Nursing", active: 145, completed: 52, pending: 9, compliance: 92 },
  { department: "Medical Technology", active: 98, completed: 34, pending: 2, compliance: 89 },
  { department: "Psychology", active: 87, completed: 41, pending: 5, compliance: 95 },
  { department: "Tourism Management", active: 76, completed: 28, pending: 4, compliance: 88 },
  { department: "Accountancy", active: 112, completed: 48, pending: 7, compliance: 93 },
  { department: "Marketing Management", active: 89, completed: 35, pending: 3, compliance: 90 },
  { department: "Financial Management", active: 65, completed: 22, pending: 1, compliance: 97 },
]

const recentActivities = [
  {
    id: 1,
    type: "contract",
    message: "New OJT contract signed with TechCorp",
    time: "2 minutes ago",
    status: "success",
  },
  { id: 2, type: "document", message: "Document compliance check completed", time: "15 minutes ago", status: "info" },
  { id: 3, type: "application", message: "5 new OJT applications received", time: "1 hour ago", status: "info" },
  {
    id: 4,
    type: "alert",
    message: "OJT contract deadline approaching for 3 students",
    time: "2 hours ago",
    status: "warning",
  },
  { id: 5, type: "partner", message: "New partner company registered", time: "3 hours ago", status: "success" },
]

const topPartners = [
  { name: "TechCorp Solutions", interns: 45, satisfaction: 4.8, status: "Active" },
  { name: "Innovation Labs", interns: 38, satisfaction: 4.6, status: "Active" },
  { name: "Digital Dynamics", interns: 32, satisfaction: 4.7, status: "Active" },
  { name: "Future Systems", interns: 28, satisfaction: 4.5, status: "Active" },
  { name: "Creative Agency", interns: 24, satisfaction: 4.9, status: "Active" },
]

// Custom ProgressBar component to replace external Progress
function ProgressBar({ value, className }) {
  return (
    <div
      className={`w-full bg-gray-200 rounded-full h-3 overflow-hidden ${className || ""}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${value}%` }} />
    </div>
  )
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedTimeframe, setSelectedTimeframe] = useState("month")
  const [contractsSearch, setContractsSearch] = useState("")
  const [partnersSearch, setPartnersSearch] = useState("")

  // Authentication check
  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    const userType = localStorage.getItem('user_type')
    const userToken = localStorage.getItem('user_token')
    const displayName = localStorage.getItem('display_name')
    
    console.log('SuperAdmin Dashboard - localStorage data:', { userData, userType, userToken, displayName })
    
    if (!userToken || !userData) {
      console.log('SuperAdmin Dashboard - No authentication data found, redirecting to login')
      window.location.href = '/login'
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData)
      console.log('SuperAdmin Dashboard - parsed user:', parsedUser)
      
      // Check if user has SuperAdmin or AILPO role
      if (userType !== 'superadmin' && userType !== 'ailpo' && 
          parsedUser.role !== 'Super Admin' && parsedUser.role !== 'AILPO') {
        console.log('SuperAdmin Dashboard - Invalid role, redirecting to login')
        window.location.href = '/login'
        return
      }
      
      setUser({
        ...parsedUser,
        name: displayName || parsedUser.name || 'Super Admin'
      })
    } catch (error) {
      console.error('SuperAdmin Dashboard - Error parsing user data:', error)
      window.location.href = '/login'
      return
    } finally {
      setLoading(false)
    }
  }, [])

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Show access denied if no user or invalid role
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">Please log in as a Super Admin or AILPO to access this page.</p>
          <div className="mt-4">
            <Button 
              onClick={() => window.location.href = '/login'}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Go to Login
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Navigation handler using window.location.href
  const handleNavigate = (path) => {
    window.location.href = path
  }

  const contractsData = [
    {
      studentName: "John Doe",
      company: "TechCorp Solutions",
      department: "Information Technology",
      startDate: "2024-01-15",
      endDate: "2024-04-15",
      status: "Signed",
    },
    {
      studentName: "Jane Smith",
      company: "Innovation Labs",
      department: "Computer Science",
      startDate: "2024-02-01",
      endDate: "2024-05-01",
      status: "Pending Review",
    },
    {
      studentName: "Mike Johnson",
      company: "Digital Dynamics",
      department: "Civil Engineering",
      startDate: "2024-01-20",
      endDate: "2024-04-20",
      status: "Signed",
    },
    {
      studentName: "Sarah Wilson",
      company: "Creative Agency",
      department: "Architecture",
      startDate: "2024-02-10",
      endDate: "2024-05-10",
      status: "Draft",
    },
    {
      studentName: "Alex Brown",
      company: "HealthCare Plus",
      department: "Nursing",
      startDate: "2024-01-25",
      endDate: "2024-04-25",
      status: "Signed",
    },
    {
      studentName: "Emily Davis",
      company: "Future Systems",
      department: "Medical Technology",
      startDate: "2024-02-05",
      endDate: "2024-05-05",
      status: "Pending Review",
    },
  ]

  const partnersData = [
    {
      companyName: "TechCorp Solutions",
      industry: "Technology",
      currentInterns: 45,
      totalHosted: 156,
      status: "Active",
    },
    {
      companyName: "Innovation Labs",
      industry: "Software Development",
      currentInterns: 38,
      totalHosted: 124,
      status: "Active",
    },
    {
      companyName: "Digital Dynamics",
      industry: "Digital Marketing",
      currentInterns: 32,
      totalHosted: 98,
      status: "Active",
    },
    {
      companyName: "Future Systems",
      industry: "Engineering",
      currentInterns: 28,
      totalHosted: 87,
      status: "Active",
    },
    {
      companyName: "Creative Agency",
      industry: "Design & Media",
      currentInterns: 24,
      totalHosted: 76,
      status: "Active",
    },
    {
      companyName: "HealthCare Plus",
      industry: "Healthcare",
      currentInterns: 19,
      totalHosted: 65,
      status: "Active",
    },
  ]

  const filteredContracts = contractsData.filter(
    (contract) =>
      contract.studentName.toLowerCase().includes(contractsSearch.toLowerCase()) ||
      contract.company.toLowerCase().includes(contractsSearch.toLowerCase()) ||
      contract.department.toLowerCase().includes(contractsSearch.toLowerCase()) ||
      contract.status.toLowerCase().includes(contractsSearch.toLowerCase()),
  )

  const filteredPartners = partnersData.filter(
    (partner) =>
      partner.companyName.toLowerCase().includes(partnersSearch.toLowerCase()) ||
      partner.industry.toLowerCase().includes(partnersSearch.toLowerCase()) ||
      partner.status.toLowerCase().includes(partnersSearch.toLowerCase()),
  )

  return (
    <div className="flex flex-col h-screen">
      <Header />

      <div className="flex flex-1">
        <SideBar />
        {/* Content area */}
        <main className="flex-1 min-h-0 bg-gray-50 p-6 overflow-auto">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">AILPO Management Dashboard</h1>
                <p className="text-gray-600 mt-1">
                  Real-time overview of OJT placements and partner company engagement
                </p>
              </div>
            </div>

            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="h-5 w-5" />
                  Critical Alerts & Action Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {criticalAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            alert.priority === "high" ? "bg-red-500" : "bg-yellow-500"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium">{alert.message}</p>
                          <p className="text-xs text-gray-600">{alert.action}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Action
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total OJT Placements</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.totalOJTPlacements.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+12%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active OJT Placements</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.activeOJTPlacements.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+8%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Document Compliance</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.documentComplianceRate}%</div>
                  <ProgressBar value={dashboardStats.documentComplianceRate} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Partner Companies</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.partnerCompanies}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+5</span> new this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.successfulPlacements}%</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+3%</span> from last quarter
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Student Satisfaction</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.studentSatisfactionRate}/5</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+0.2</span> from last semester
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Job Offer Rate</CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.jobOfferRate}%</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+5%</span> from last year
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Duration</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.averageOJTDuration} days</div>
                  <p className="text-xs text-muted-foreground">Standard 4-month program</p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="contracts">Contracts</TabsTrigger>
                <TabsTrigger value="departments">Departments</TabsTrigger>
                <TabsTrigger value="partners">Partners</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Contract Status Overview */}
                  <Card>
                    <CardHeader>
                      <CardTitle>OJT Contract Status Distribution</CardTitle>
                      <CardDescription>Current status of all OJT contracts</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {contractStatuses.map((status) => (
                        <div key={status.status} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${status.color}`} />
                            <span className="text-sm font-medium">{status.status}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">{status.count}</span>
                            <Badge variant="secondary">{status.percentage}%</Badge>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Recent Activities */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Activities</CardTitle>
                      <CardDescription>Latest updates and notifications</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {recentActivities.map((activity) => (
                          <div key={activity.id} className="flex items-start gap-3">
                            <div
                              className={`w-2 h-2 rounded-full mt-2 ${
                                activity.status === "success"
                                  ? "bg-green-500"
                                  : activity.status === "warning"
                                    ? "bg-yellow-500"
                                    : "bg-blue-500"
                              }`}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {activity.time}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance Metrics</CardTitle>
                      <CardDescription>Key performance indicators vs targets</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {performanceMetrics.map((metric, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{metric.metric}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{metric.value}%</span>
                              <Badge variant={metric.status === "above" ? "default" : "secondary"}>
                                Target: {metric.target}%
                              </Badge>
                            </div>
                          </div>
                          <ProgressBar value={metric.value} className="h-2" />
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Top Performing Partners</CardTitle>
                      <CardDescription>Partners with highest satisfaction ratings</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {topPartners.map((partner, index) => (
                          <div key={index} className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium">{partner.name}</p>
                              <p className="text-xs text-muted-foreground">{partner.interns} current interns</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              <span className="text-sm font-medium">{partner.satisfaction}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Contracts tab content */}
              <TabsContent value="contracts" className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>OJT Contract Management</CardTitle>
                      <CardDescription>Manage and track all OJT contracts and agreements</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-4">
                        <div className="relative w-96">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="Search contracts by student name, company, or department..."
                            value={contractsSearch}
                            onChange={(e) => setContractsSearch(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Start Date</TableHead>
                            <TableHead>End Date</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredContracts.map((contract, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{contract.studentName}</TableCell>
                              <TableCell>{contract.company}</TableCell>
                              <TableCell>{contract.department}</TableCell>
                              <TableCell>{contract.startDate}</TableCell>
                              <TableCell>{contract.endDate}</TableCell>
                              <TableCell>
                                <Badge
                                  className={
                                    contract.status === "Signed"
                                      ? "bg-green-100 text-green-800"
                                      : contract.status === "Pending Review"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : "bg-gray-100 text-gray-800"
                                  }
                                >
                                  {contract.status}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                          {filteredContracts.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                No contracts found matching your search criteria.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Departments tab content with specified courses */}
              <TabsContent value="departments" className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Department Overview</CardTitle>
                      <CardDescription>OJT statistics and performance by academic department</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Department/Course</TableHead>
                            <TableHead>Active OJT</TableHead>
                            <TableHead>Completed</TableHead>
                            <TableHead>Pending</TableHead>
                            <TableHead>Compliance Rate</TableHead>
                            <TableHead>Performance</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {departmentData.map((department, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{department.department}</TableCell>
                              <TableCell>{department.active}</TableCell>
                              <TableCell>{department.completed}</TableCell>
                              <TableCell>{department.pending}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <span>{department.compliance}%</span>
                                  <ProgressBar value={department.compliance} className="w-16" />
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge className="bg-green-100 text-green-800">Excellent</Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Partners tab content */}
              <TabsContent value="partners" className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Partner Companies</CardTitle>
                      <CardDescription>Manage relationships with OJT partner organizations</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-4">
                        <div className="relative w-96">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="Search partners by company name, industry, or status..."
                            value={partnersSearch}
                            onChange={(e) => setPartnersSearch(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Company Name</TableHead>
                            <TableHead>Industry</TableHead>
                            <TableHead>Current Interns</TableHead>
                            <TableHead>Total Hosted</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredPartners.map((partner, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{partner.companyName}</TableCell>
                              <TableCell>{partner.industry}</TableCell>
                              <TableCell>{partner.currentInterns}</TableCell>
                              <TableCell>{partner.totalHosted}</TableCell>
                              <TableCell>
                                <Badge className="bg-green-100 text-green-800">{partner.status}</Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                          {filteredPartners.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                No partners found matching your search criteria.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
