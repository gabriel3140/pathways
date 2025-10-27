"use client"

import { useState, useMemo, useEffect } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getApiBase } from "@/lib/apiBase"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FileText, Download, AlertCircle, RefreshCw, CheckCircle, Clock, XCircle, Eye, Trash2 } from "lucide-react"

// API Configuration via helper
const API_BASE = getApiBase().replace(/\/$/, "").replace(/\/api$/, "")

// Helper function for authenticated API calls
async function fetchJSON(url, options = {}) {
    const userToken = localStorage.getItem("user_token");
    const userType = localStorage.getItem("user_type");
    
    console.log("🔐 Authentication Debug:", { userToken: userToken ? "Present" : "Missing", userType });
    
    const headers = {
        Accept: "application/json",
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
    };
    
    if (userToken && (userType === "admin" || userType === "ojt-coordinator" || userType === "superadmin" || userType === "ailpo")) {
        const authToken = userToken.startsWith("Bearer ") ? userToken : `Bearer ${userToken}`;
        headers["Authorization"] = authToken;
        console.log("✅ Adding Authorization header for", userType);
    } else {
        console.log("❌ No valid token or user type for authentication");
    }
    
    console.log("📡 Making API call to:", url);
    
    const res = await fetch(url, {
        ...options,
        headers,
    });
    
    console.log("📊 API Response:", { status: res.status, statusText: res.statusText });
    
    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
    
    if (!res.ok) {
        console.error("❌ API Error:", data);
        throw new Error(data?.message || `HTTP ${res.status}`);
    }
    return data;
}

// Custom Progress component replacement
function Progress({ value, className }) {
  return (
    <div className={`w-full bg-gray-200 rounded overflow-hidden ${className}`}>
      <div
        className="bg-blue-600 h-2"
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        role="progressbar"
      />
    </div>
  )
}

// Custom ScrollArea component replacement
function ScrollArea({ children, className }) {
  return (
    <div
      className={`overflow-auto scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-gray-400 scrollbar-track-gray-200 ${className}`}
      style={{ maxHeight: "100%" }}
    >
      {children}
    </div>
  )
}

// Additional programs to add without duplication
const additionalPrograms = [
  "Computer Science",
  "Architecture",
  "Civil Engineering",
  "Nursing",
  "Medical Technology",
  "Psychology",
  "Financial Management",
  "Marketing Management",
  "Tourism",
]

// DocumentViewerModal component without TypeScript
function DocumentViewerModal({ isOpen, onOpenChange, studentName, documents }) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-[425px] md:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{`Documents for ${studentName}`}</DialogTitle>
          <DialogDescription>Here are the documents uploaded by {studentName}.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-72 w-full rounded-md border p-4">
          {documents.length > 0 ? (
            <div className="grid gap-4">
              {documents.map((doc, index) => (
                <div key={index} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{doc.name}</span>
                  </div>
                  <Button variant="ghost" size="icon" asChild>
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" aria-label={`Download ${doc.name}`}>
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No documents uploaded yet.
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default function StudentApplicationMonitoring() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applications, setApplications] = useState([])
  const [error, setError] = useState("")
  
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProgram, setSelectedProgram] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentStudentDocuments, setCurrentStudentDocuments] = useState([])
  const [currentStudentName, setCurrentStudentName] = useState("")
  const [viewingStudentId, setViewingStudentId] = useState(null)

  // Authentication check
  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    const userType = localStorage.getItem('user_type')
    const userToken = localStorage.getItem('user_token')
    const displayName = localStorage.getItem('display_name')
    
    console.log('Student Monitoring - localStorage data:', { userData, userType, userToken, displayName })
    
    if (!userToken || !userData) {
      console.log('Student Monitoring - No authentication data found, redirecting to login')
      window.location.href = '/login'
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData)
      console.log('Student Monitoring - parsed user:', parsedUser)
      
      // Check if user has Admin, OJT Coordinator, SuperAdmin or AILPO role
      if (userType !== 'admin' && userType !== 'ojt-coordinator' && userType !== 'superadmin' && userType !== 'ailpo' && 
          parsedUser.role !== 'Admin' && parsedUser.role !== 'OJT Coordinator' && parsedUser.role !== 'Super Admin' && parsedUser.role !== 'AILPO') {
        console.log('Student Monitoring - Invalid role, redirecting to login')
        window.location.href = '/login'
        return
      }
      
      setUser({
        ...parsedUser,
        name: displayName || parsedUser.name || 'Coordinator'
      })
    } catch (error) {
      console.error('Student Monitoring - Error parsing user data:', error)
      window.location.href = '/login'
      return
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch applications when user is authenticated
  useEffect(() => {
    if (user) {
      fetchApplications()
    }
  }, [user])

  // Fetch applications and OJT data from API
  const fetchApplications = async () => {
    try {
      setLoading(true)
      setError("")
      
      console.log("🔄 Fetching student applications and OJT data...")
      
      // Fetch all students, applications, and ongoing OJTs
      const [studentsResponse, applicationsResponse, ojtResponse] = await Promise.all([
        fetchJSON(`${API_BASE}/api/students`),
        fetchJSON(`${API_BASE}/api/applications`),
        fetchJSON(`${API_BASE}/api/ongoing-ojts`)
      ])
      
      console.log("📊 Students data:", studentsResponse)
      console.log("📊 Applications data:", applicationsResponse)
      console.log("📊 OJT data:", ojtResponse)
      
      if ((studentsResponse.ok || studentsResponse.status === 'success') && 
          (applicationsResponse.ok || applicationsResponse.status === 'success') && 
          (ojtResponse.success || ojtResponse.ok)) {
        const studentsData = studentsResponse.data || []
        const applicationsData = applicationsResponse.data || []
        const ojtData = ojtResponse.data || []
        
        // Create maps for quick lookup
        const ojtMap = new Map()
        const applicationMap = new Map()
        
        // Map OJT data
        ojtData.forEach(ojt => {
          if (ojt.student_id) {
            ojtMap.set(ojt.student_id, {
              company: ojt.company_name || ojt.partner?.name || 'Not assigned',
              status: ojt.status === 'in_progress' ? 'In Progress' :
                      ojt.status === 'completed' ? 'Completed' :
                      ojt.status === 'terminated' ? 'Terminated' : 'Pending',
              startDate: ojt.start_date,
              endDate: ojt.end_date,
              actualEndDate: ojt.actual_end_date,
              supervisor: ojt.supervisor_name || 'Not assigned'
            })
          }
        })
        
        // Map application data
        applicationsData.forEach(app => {
          if (app.student_id) {
            applicationMap.set(app.student_id, {
              status: app.status === 'accepted' ? 'Accepted' :
                      app.status === 'pending' ? 'Pending' :
                      app.status === 'under_review' ? 'Under Review' :
                      app.status === 'declined' ? 'Rejected' :
                      app.status === 'completed' ? 'Completed' : 'Pending',
              documentsSubmitted: app.documents ? Object.keys(app.documents).length : 0,
              documents: app.documents ? Object.entries(app.documents).map(([key, value]) => ({
                name: `${key.replace('_', ' ')}.pdf`,
                url: value || '#'
              })) : [],
              applicationId: app.id,
              createdAt: app.created_at,
              updatedAt: app.updated_at
            })
          }
        })
        
        // Transform all students data to match our UI structure
        const transformedApplications = studentsData.map((student) => {
          const ojtInfo = ojtMap.get(student.student_id) || {
            company: 'Not assigned',
            status: 'Not started',
            startDate: null,
            endDate: null,
            actualEndDate: null,
            supervisor: 'Not assigned'
          }
          
          const appInfo = applicationMap.get(student.student_id) || {
            status: 'No Application',
            documentsSubmitted: 0,
            documents: [],
            applicationId: null,
            createdAt: null,
            updatedAt: null
          }
          
          return {
            id: appInfo.applicationId || student.student_id,
            studentName: student.full_name || `${student.first_name} ${student.last_name}`,
            program: student.academic_program || student.department || 'Not specified',
            status: appInfo.status,
            ojtCompany: ojtInfo.company,
            ojtStatus: ojtInfo.status,
            ojtStartDate: ojtInfo.startDate,
            ojtEndDate: ojtInfo.endDate,
            ojtSupervisor: ojtInfo.supervisor,
            documentsSubmitted: appInfo.documentsSubmitted,
            totalDocuments: 5, // Standard required documents
            documents: appInfo.documents,
            studentId: student.student_id,
            email: student.email,
            phone: student.phone,
            address: student.address,
            createdAt: appInfo.createdAt || student.created_at,
            updatedAt: appInfo.updatedAt || student.updated_at
          }
        })
        
        setApplications(transformedApplications)
        console.log("✅ Applications and OJT data loaded successfully:", transformedApplications.length, "applications")
      } else {
        throw new Error("Failed to fetch data from API")
      }
    } catch (err) {
      console.error("❌ Error fetching applications:", err)
      setError(err.message || "Failed to load student applications")
    } finally {
      setLoading(false)
    }
  }

  const programs = useMemo(() => {
    const uniquePrograms = new Set(applications.map((app) => app.program))

    additionalPrograms.forEach((program) => {
      if (![...uniquePrograms].some((p) => p.toLowerCase() === program.toLowerCase())) {
        uniquePrograms.add(program)
      }
    })

    return ["all", ...Array.from(uniquePrograms)]
  }, [applications])

  const statuses = useMemo(() => {
    const uniqueStatuses = new Set(applications.map((app) => app.status))
    return ["all", ...Array.from(uniqueStatuses)]
  }, [applications])

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch = app.studentName.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesProgram = selectedProgram === "all" || app.program === selectedProgram
      const matchesStatus = selectedStatus === "all" || app.status === selectedStatus
      return matchesSearch && matchesProgram && matchesStatus
    })
  }, [applications, searchQuery, selectedProgram, selectedStatus])

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case "Accepted":
        return "default" // Customize variant as needed
      case "Rejected":
        return "destructive"
      case "Interview Scheduled":
        return "outline"
      case "Documents Submitted":
        return "secondary"
      case "Applied":
      default:
        return "default"
    }
  }

  const getOjtStatusBadgeVariant = (status) => {
    switch (status) {
      case "Completed":
        return "default" // Green
      case "In Progress":
        return "secondary" // Blue
      case "Terminated":
        return "destructive" // Red
      case "Not started":
        return "outline" // Gray
      case "Pending":
      default:
        return "outline"
    }
  }

  const handleViewDocuments = (studentName, documents) => {
    setCurrentStudentName(studentName)
    setCurrentStudentDocuments(documents)
    setIsModalOpen(true)
  }

  const handleViewStudent = (studentId) => {
    setViewingStudentId(studentId)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="h-screen flex flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading student applications...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show access denied if no user or invalid role
  if (!user) {
    return (
      <div className="h-screen flex flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600">You don't have permission to access this page.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">NU Lipa College Students On the Job Training Monitoring</h1>
              <button 
                onClick={fetchApplications} 
                disabled={loading}
                className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            )}

            {/* Status filter tabs */}
            <div className="flex space-x-2 mb-4">
              <button
                onClick={() => setSelectedStatus("all")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  selectedStatus === "all" ? "bg-gray-200 text-gray-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All Students
              </button>
              <button
                onClick={() => setSelectedStatus("Pending")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  selectedStatus === "Pending" ? "bg-yellow-200 text-yellow-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Clock size={16} className="inline mr-1" /> Pending
              </button>
              <button
                onClick={() => setSelectedStatus("Accepted")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  selectedStatus === "Accepted" ? "bg-green-200 text-green-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <CheckCircle size={16} className="inline mr-1" /> Accepted
              </button>
              <button
                onClick={() => setSelectedStatus("Rejected")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  selectedStatus === "Rejected" ? "bg-red-200 text-red-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <XCircle size={16} className="inline mr-1" /> Rejected
              </button>
              <button
                onClick={() => setSelectedStatus("No Application")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  selectedStatus === "No Application" ? "bg-gray-200 text-gray-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <AlertCircle size={16} className="inline mr-1" /> No Application
              </button>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-yellow-100 text-yellow-600 mr-3">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pending</p>
                    <p className="text-xl font-bold">{applications.filter((app) => app.status === "Pending").length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-green-100 text-green-600 mr-3">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Accepted</p>
                    <p className="text-xl font-bold">{applications.filter((app) => app.status === "Accepted").length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-red-100 text-red-600 mr-3">
                    <XCircle size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Rejected</p>
                    <p className="text-xl font-bold">{applications.filter((app) => app.status === "Rejected").length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-gray-100 text-gray-600 mr-3">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">No Application</p>
                    <p className="text-xl font-bold">{applications.filter((app) => app.status === "No Application").length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Search and filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Input
                placeholder="Search by student name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search student name"
                className="border-gray-300"
              />
              <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                <SelectTrigger aria-label="Filter by program" className="border-gray-300">
                  <SelectValue placeholder="Filter by Program" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {programs.map((program) => (
                    <SelectItem key={program} value={program}>
                      {program === "all" ? "All Programs" : program}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger aria-label="Filter by status" className="border-gray-300">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status === "all" ? "All Statuses" : status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Student Name</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Section</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">College Course</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">OJT Company</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Status</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((app) => (
                      <tr key={app.id} className="border-b border-gray-200">
                        <td className="p-3 text-sm">{app.studentName}</td>
                        <td className="p-3 text-sm">{app.program}</td>
                        <td className="p-3 text-sm">{app.program || "N/A"}</td>
                        <td className="p-3 text-sm">{app.ojtCompany || "Not assigned"}</td>
                        <td className="p-3 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            app.status === "Accepted" ? "bg-green-100 text-green-800" :
                            app.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                            app.status === "Rejected" ? "bg-red-100 text-red-800" :
                            app.status === "No Application" ? "bg-gray-100 text-gray-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {app.status === "Accepted" && <CheckCircle size={12} className="mr-1" />}
                            {app.status === "Pending" && <Clock size={12} className="mr-1" />}
                            {app.status === "Rejected" && <XCircle size={12} className="mr-1" />}
                            {app.status === "No Application" && <AlertCircle size={12} className="mr-1" />}
                            {app.status}
                          </span>
                        </td>
                        <td className="p-3 text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewStudent(app.id)}
                              className="text-green-500 hover:text-green-700"
                              title="View Student Details"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => handleViewDocuments(app.studentName, app.documents)}
                              className="text-blue-500 hover:text-blue-700"
                              title="View Documents"
                              disabled={app.documents.length === 0}
                            >
                              <FileText size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-gray-500">
                        No Student Applications found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* View Student Details Modal */}
      {viewingStudentId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Student Details</h2>
              <button
                onClick={() => setViewingStudentId(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {(() => {
                const app = applications.find(a => a.id === viewingStudentId)
                if (!app) return null
                
                return (
                  <div className="space-y-6">
                    {/* Personal Information */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Student Name</p>
                          <p className="font-medium">{app.studentName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="font-medium">{app.email || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Program</p>
                          <p className="font-medium">{app.program}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Student ID</p>
                          <p className="font-medium">{app.studentId}</p>
                        </div>
                      </div>
                    </div>

                    {/* Application Information */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Application Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Application Status</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            app.status === "Accepted" ? "bg-green-100 text-green-800" :
                            app.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                            app.status === "Rejected" ? "bg-red-100 text-red-800" :
                            app.status === "No Application" ? "bg-gray-100 text-gray-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {app.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Documents Submitted</p>
                          <p className="font-medium">{app.documentsSubmitted}/{app.totalDocuments}</p>
                        </div>
                      </div>
                    </div>

                    {/* OJT Information */}
                    <div className="bg-green-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">OJT Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">OJT Company</p>
                          <p className="font-medium">{app.ojtCompany}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">OJT Status</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            app.ojtStatus === "Completed" ? "bg-green-100 text-green-800" :
                            app.ojtStatus === "In Progress" ? "bg-blue-100 text-blue-800" :
                            app.ojtStatus === "Terminated" ? "bg-red-100 text-red-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {app.ojtStatus}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">OJT Supervisor</p>
                          <p className="font-medium">{app.ojtSupervisor}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Start Date</p>
                          <p className="font-medium">{app.ojtStartDate || 'Not set'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
            
            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={() => setViewingStudentId(null)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <DocumentViewerModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        studentName={currentStudentName}
        documents={currentStudentDocuments}
      />
    </div>
  )
}
