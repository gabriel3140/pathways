"use client"

import { useState, useEffect } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, Users, FileText, AlertTriangle, TrendingUp, Clock } from "lucide-react"

// Custom Progress component to avoid import issues
const Progress = ({ value, className = "" }) => {
  return (
    <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
      <div
        className="bg-cyan-600 h-2 rounded-full transition-all duration-300 ease-in-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedTimeframe, setSelectedTimeframe] = useState("week")

  // Authentication check
  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    const userType = localStorage.getItem('user_type')
    const userToken = localStorage.getItem('user_token')
    const displayName = localStorage.getItem('display_name')
    
    console.log('Admin2 Dashboard - localStorage data:', { userData, userType, userToken, displayName })
    
    if (!userToken || !userData) {
      console.log('Admin2 Dashboard - No authentication data found, redirecting to login')
      window.location.href = '/login'
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData)
      console.log('Admin2 Dashboard - parsed user:', parsedUser)
      
      // Check if user has Admin or OJT Coordinator role
      if (userType !== 'admin' && userType !== 'ojt-coordinator' && 
          parsedUser.role !== 'Admin' && parsedUser.role !== 'OJT Coordinator') {
        console.log('Admin2 Dashboard - Invalid role, redirecting to login')
        window.location.href = '/login'
        return
      }
      
      setUser({
        ...parsedUser,
        name: displayName || parsedUser.name || 'Admin'
      })
    } catch (error) {
      console.error('Admin2 Dashboard - Error parsing user data:', error)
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
          <p className="text-gray-600">Please log in as an Admin or OJT Coordinator to access this page.</p>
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

  const stats = [
    { title: "Active Placements", value: "247", change: "+12%", trend: "up", icon: Users, color: "text-cyan-600" },
    { title: "Pending Documents", value: "34", change: "-8%", trend: "down", icon: FileText, color: "text-amber-600" },
    { title: "Contract Alerts", value: "7", change: "+2", trend: "up", icon: AlertTriangle, color: "text-red-600" },
    { title: "Partner Onboarding", value: "15", change: "+5%", trend: "up", icon: TrendingUp, color: "text-green-600" },
  ]

  const recentPlacements = [
    { student: "Sarah Johnson", company: "TechCorp Inc.", status: "Active", progress: 85 },
    { student: "Mike Chen", company: "DataFlow Systems", status: "Interview", progress: 60 },
    { student: "Emma Davis", company: "CloudTech Solutions", status: "Offer", progress: 90 },
    { student: "Alex Rodriguez", company: "InnovateLab", status: "Active", progress: 75 },
    { student: "Lisa Wang", company: "FutureTech", status: "Interview", progress: 45 },
  ]

  const pendingDocuments = [
    { student: "John Smith", document: "Resume", dueDate: "2024-01-15", priority: "High" },
    { student: "Maria Garcia", document: "Cover Letter", dueDate: "2024-01-16", priority: "Medium" },
    { student: "David Kim", document: "Portfolio", dueDate: "2024-01-18", priority: "High" },
    { student: "Anna Brown", document: "References", dueDate: "2024-01-20", priority: "Low" },
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800"
      case "Interview": return "bg-blue-100 text-blue-800"
      case "Offer": return "bg-purple-100 text-purple-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High": return "bg-red-100 text-red-800"
      case "Medium": return "bg-amber-100 text-amber-800"
      case "Low": return "bg-green-100 text-green-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 bg-gray-50 p-6 flex flex-col">
          <div className="w-full space-y-6 flex-1 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">OJT Coordinator Dashboard & Monitoring</h1>
                <p className="text-gray-600 mt-1">Student placement management overview</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                </select>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, idx) => {
                const Icon = stat.icon
                return (
                  <Card key={idx} className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                      <div className="flex items-center mt-1">
                        <span className={`text-sm ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                          {stat.change}
                        </span>
                        <span className="text-sm text-gray-500 ml-1">from last {selectedTimeframe}</span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow">
              {/* Recent Placements */}
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-cyan-600" />
                    Recent Placements
                  </CardTitle>
                  <CardDescription>Latest student placement activities</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 overflow-auto">
                  <div className="space-y-4">
                    {recentPlacements.map((placement, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{placement.student}</div>
                          <div className="text-sm text-gray-600">{placement.company}</div>
                          <div className="mt-2">
                            <Progress value={placement.progress} className="h-1.5" />
                            <div className="text-xs text-gray-500 mt-1">{placement.progress}% complete</div>
                          </div>
                        </div>
                        <Badge className={getStatusColor(placement.status)}>{placement.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Pending Documents */}
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-amber-600" />
                    Pending Documents
                  </CardTitle>
                  <CardDescription>Documents requiring attention</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 overflow-auto">
                  <div className="space-y-4">
                    {pendingDocuments.map((doc, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{doc.student}</div>
                          <div className="text-sm text-gray-600">{doc.document}</div>
                          <div className="flex items-center mt-1 text-xs text-gray-500">
                            <Clock className="h-3 w-3 mr-1" />
                            Due: {doc.dueDate}
                          </div>
                        </div>
                        <Badge className={getPriorityColor(doc.priority)}>{doc.priority}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Progress Overview
                </CardTitle>
                <CardDescription>System-wide progress tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Placement Success Rate</span>
                      <span className="font-medium">87%</span>
                    </div>
                    <Progress value={87} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Document Completion</span>
                      <span className="font-medium">92%</span>
                    </div>
                    <Progress value={92} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Partner Onboarding</span>
                      <span className="font-medium">78%</span>
                    </div>
                    <Progress value={78} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
