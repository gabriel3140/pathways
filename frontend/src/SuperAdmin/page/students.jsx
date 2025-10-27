"use client"

import { useState, useEffect, useMemo } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Pencil, Trash2, Eye, CheckCircle, Clock, XCircle, AlertCircle, RefreshCw, User, Mail, Phone, MapPin, Building, Calendar, Clock as ClockIcon, FileText, Search, ChevronDown } from "lucide-react"
import Deletestudent from "../sub_page/deletestudent"

// API Configuration
import { getApiBase } from "@/lib/apiBase"
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '')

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

function Students() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  
  const [deletingId, setDeletingId] = useState(null)
  const [viewingStudentId, setViewingStudentId] = useState(null)
  const [studentsList, setStudentsList] = useState([])
  const [activeTab, setActiveTab] = useState("all") // 'all', 'pending', 'approved', 'rejected'
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProgram, setSelectedProgram] = useState("All Programs")
  const [selectedStatus, setSelectedStatus] = useState("All Statuses")

  // Authentication check
  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    const userType = localStorage.getItem('user_type')
    const userToken = localStorage.getItem('user_token')
    const displayName = localStorage.getItem('display_name')
    
    console.log('SuperAdmin Students - localStorage data:', { userData, userType, userToken, displayName })
    
    if (!userToken || !userData) {
      console.log('SuperAdmin Students - No authentication data found, redirecting to login')
      window.location.href = '/login'
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData)
      console.log('SuperAdmin Students - parsed user:', parsedUser)
      
      // Check if user has SuperAdmin or AILPO role
      if (userType !== 'superadmin' && userType !== 'ailpo' && 
          parsedUser.role !== 'Super Admin' && parsedUser.role !== 'AILPO') {
        console.log('SuperAdmin Students - Invalid role, redirecting to login')
        window.location.href = '/login'
        return
      }
      
      setUser({
        ...parsedUser,
        name: displayName || parsedUser.name || 'Super Admin'
      })
    } catch (error) {
      console.error('SuperAdmin Students - Error parsing user data:', error)
      window.location.href = '/login'
      return
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch students when user is authenticated
  useEffect(() => {
    if (user) {
      fetchStudents()
    }
  }, [user])

  // Fetch students and OJT data from API
  const fetchStudents = async () => {
    try {
      setLoading(true)
      setError("")
      
      console.log("🔄 Fetching students and OJT data...")
      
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
              status: ojt.status === 'in_progress' ? 'approved' :
                      ojt.status === 'completed' ? 'approved' :
                      ojt.status === 'terminated' ? 'rejected' : 'pending',
              startDate: ojt.start_date,
              endDate: ojt.end_date,
              actualEndDate: ojt.actual_end_date,
              supervisor: ojt.supervisor_name || 'Not assigned',
              hours: ojt.total_hours || 0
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
        const transformedStudents = studentsData.map((student) => {
          const ojtInfo = ojtMap.get(student.student_id) || {
            company: 'Not assigned',
            status: 'pending',
            startDate: null,
            endDate: null,
            actualEndDate: null,
            supervisor: 'Not assigned',
            hours: 0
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
            id: student.student_id,
            name: `${student.last_name}, ${student.first_name}`,
            section: student.department || 'Not specified',
            course: student.academic_program || 'Not specified',
            address: student.address || 'Not provided',
            studentId: student.student_id,
            email: student.email,
            phone: student.phone,
            ojt: {
              company: ojtInfo.company,
              address: ojtInfo.company !== 'Not assigned' ? 'Company Address' : 'Not assigned',
              supervisor: ojtInfo.supervisor,
              status: ojtInfo.status,
              startDate: ojtInfo.startDate,
              endDate: ojtInfo.endDate,
              hours: ojtInfo.hours,
            },
            applicationStatus: appInfo.status,
            documentsSubmitted: appInfo.documentsSubmitted,
            documents: appInfo.documents,
            createdAt: appInfo.createdAt || student.created_at,
            updatedAt: appInfo.updatedAt || student.updated_at
          }
        })
        
        setStudentsList(transformedStudents)
        console.log("✅ Students and OJT data loaded successfully:", transformedStudents.length, "students")
      } else {
        throw new Error("Failed to fetch data from API")
      }
    } catch (err) {
      console.error("❌ Error fetching students:", err)
      setError(err.message || "Failed to load students")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = (id) => {
    setStudentsList((prev) => prev.filter((student) => student.id !== id))
    setDeletingId(null)
  }

  const handleRemoveStudent = async (studentId) => {
    try {
      setLoading(true)
      setError("")
      
      console.log("🔄 Removing student:", studentId)
      
      // Call API to remove student
      const response = await fetchJSON(`${API_BASE}/api/students/${studentId}`, {
        method: 'DELETE'
      })
      
      if (response.success || response.ok) {
        console.log("✅ Student removed successfully")
        
        // Update local state
        setStudentsList((prev) => prev.filter((student) => student.id !== studentId))
        
        // Show success message
        alert(`Student ${studentId} has been successfully removed.`)
      } else {
        throw new Error(response.message || "Failed to remove student")
      }
    } catch (err) {
      console.error("❌ Error removing student:", err)
      setError(err.message || "Failed to remove student")
      alert(`Error removing student: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleViewStudent = (studentId) => {
    setViewingStudentId(studentId)
  }

  const handleUpdateOjtStatus = (studentId, newStatus) => {
    setStudentsList((prev) =>
      prev.map((student) =>
        student.id === studentId ? { ...student, ojt: { ...student.ojt, status: newStatus } } : student,
      ),
    )
    setViewingOjtId(null)
  }

  const filteredStudents =
    activeTab === "all" ? studentsList : studentsList.filter((student) => student.applicationStatus === activeTab)

  // Get unique programs for dropdown
  const programs = useMemo(() => {
    const uniquePrograms = [...new Set(studentsList.map(student => student.course).filter(Boolean))]
    return ["All Programs", ...uniquePrograms]
  }, [studentsList])

  // Get unique statuses for dropdown
  const statuses = useMemo(() => {
    const uniqueStatuses = [...new Set(studentsList.map(student => student.applicationStatus).filter(Boolean))]
    return ["All Statuses", ...uniqueStatuses]
  }, [studentsList])

  // Apply search and filter logic
  const finalFilteredStudents = useMemo(() => {
    let filtered = filteredStudents

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply program filter
    if (selectedProgram !== "All Programs") {
      filtered = filtered.filter(student => student.course === selectedProgram)
    }

    // Apply status filter
    if (selectedStatus !== "All Statuses") {
      filtered = filtered.filter(student => student.applicationStatus === selectedStatus)
    }

    return filtered
  }, [filteredStudents, searchTerm, selectedProgram, selectedStatus])

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle size={12} className="mr-1" /> Approved
          </span>
        )
      case "pending":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock size={12} className="mr-1" /> Pending
          </span>
        )
      case "rejected":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircle size={12} className="mr-1" /> Rejected
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Not Set
          </span>
        )
    }
  }

  // Show loading state
  if (loading) {
    return (
      <div className="flex flex-col h-screen">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading students...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show access denied if no user or invalid role
  if (!user) {
    return (
      <div className="flex flex-col h-screen">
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
                onClick={fetchStudents} 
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
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "all" ? "bg-gray-200 text-gray-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All Students
              </button>
              <button
                onClick={() => setActiveTab("Pending")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "Pending" ? "bg-yellow-200 text-yellow-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Clock size={16} className="inline mr-1" /> Pending
              </button>
              <button
                onClick={() => setActiveTab("Accepted")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "Accepted" ? "bg-green-200 text-green-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <CheckCircle size={16} className="inline mr-1" /> Accepted
              </button>
              <button
                onClick={() => setActiveTab("Rejected")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "Rejected" ? "bg-red-200 text-red-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <XCircle size={16} className="inline mr-1" /> Rejected
              </button>
              <button
                onClick={() => setActiveTab("No Application")}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "No Application" ? "bg-gray-200 text-gray-800" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <AlertCircle size={16} className="inline mr-1" /> No Application
              </button>
            </div>

            {/* Stats cards */}
            {/* Display total students count */}
            <div className="mb-4 text-sm text-gray-600">
              Showing <span className="font-semibold text-gray-900">{finalFilteredStudents.length}</span> of <span className="font-semibold text-gray-900">{studentsList.length}</span> students
            </div>

            {/* Application Status Cards */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Application Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-center">
                    <div className="p-2 rounded-full bg-yellow-100 text-yellow-600 mr-3">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Pending</p>
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.applicationStatus === "Pending").length}</p>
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
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.applicationStatus === "Accepted").length}</p>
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
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.applicationStatus === "Rejected").length}</p>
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
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.applicationStatus === "No Application").length}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* OJT Status Cards */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">OJT Placement Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-center">
                    <div className="p-2 rounded-full bg-yellow-100 text-yellow-600 mr-3">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Pending</p>
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.ojt?.status === "pending").length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-center">
                    <div className="p-2 rounded-full bg-green-100 text-green-600 mr-3">
                      <CheckCircle size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Approved</p>
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.ojt?.status === "approved").length}</p>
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
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.ojt?.status === "rejected").length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-center">
                    <div className="p-2 rounded-full bg-gray-100 text-gray-600 mr-3">
                      <AlertCircle size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Not Assigned</p>
                      <p className="text-xl font-bold">{studentsList.filter((s) => s.ojt?.company === "Not assigned").length}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Search and filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search by student name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="relative">
                <select
                  value={selectedProgram}
                  onChange={(e) => setSelectedProgram(e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {programs.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
              </div>
              
              <div className="relative">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
              </div>

              {/* Clear Filters Button */}
              {(searchTerm || selectedProgram !== "All Programs" || selectedStatus !== "All Statuses") && (
                <button
                  onClick={() => {
                    setSearchTerm("")
                    setSelectedProgram("All Programs")
                    setSelectedStatus("All Statuses")
                  }}
                  className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Student Name</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Section</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">College Course</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Application Status</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">OJT Company</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">OJT Status</th>
                    <th className="bg-gray-100 text-left p-3 text-sm font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {finalFilteredStudents.length > 0 ? (
                    finalFilteredStudents.map((student) => (
                      <tr key={student.id} className="border-b border-gray-200">
                        <td className="p-3 text-sm">{student.name}</td>
                        <td className="p-3 text-sm">{student.section}</td>
                        <td className="p-3 text-sm">{student.course || "N/A"}</td>
                        <td className="p-3 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            student.applicationStatus === "Accepted" ? "bg-green-100 text-green-800" :
                            student.applicationStatus === "Pending" ? "bg-yellow-100 text-yellow-800" :
                            student.applicationStatus === "Rejected" ? "bg-red-100 text-red-800" :
                            student.applicationStatus === "No Application" ? "bg-gray-100 text-gray-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {student.applicationStatus === "Accepted" && <CheckCircle size={12} className="mr-1" />}
                            {student.applicationStatus === "Pending" && <Clock size={12} className="mr-1" />}
                            {student.applicationStatus === "Rejected" && <XCircle size={12} className="mr-1" />}
                            {student.applicationStatus === "No Application" && <AlertCircle size={12} className="mr-1" />}
                            {student.applicationStatus}
                          </span>
                        </td>
                        <td className="p-3 text-sm">{student.ojt?.company || "Not assigned"}</td>
                        <td className="p-3 text-sm">{getStatusBadge(student.ojt?.status)}</td>
                        <td className="p-3 text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewStudent(student.id)}
                              className="text-green-500 hover:text-green-700"
                              title="View Student Details"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => handleRemoveStudent(student.id)}
                              className="text-red-500 hover:text-red-700"
                              title="Remove Student"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-gray-500">
                        No students found with the selected filter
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
                const student = studentsList.find(s => s.id === viewingStudentId)
                if (!student) return null
                
                return (
                  <div className="space-y-6">
                    {/* Personal Information */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <User className="h-5 w-5 mr-2" />
                        Personal Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Student ID</p>
                            <p className="font-medium">{student.studentId}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Full Name</p>
                            <p className="font-medium">{student.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Email</p>
                            <p className="font-medium">{student.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Phone</p>
                            <p className="font-medium">{student.phone || 'Not provided'}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <MapPin className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Address</p>
                            <p className="font-medium">{student.address}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Academic Information */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <Building className="h-5 w-5 mr-2" />
                        Academic Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center">
                          <Building className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Section</p>
                            <p className="font-medium">{student.section}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Building className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Course</p>
                            <p className="font-medium">{student.course}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Application Information */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        Application Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Application Status</p>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              student.applicationStatus === "Accepted" ? "bg-green-100 text-green-800" :
                              student.applicationStatus === "Pending" ? "bg-yellow-100 text-yellow-800" :
                              student.applicationStatus === "Rejected" ? "bg-red-100 text-red-800" :
                              student.applicationStatus === "No Application" ? "bg-gray-100 text-gray-800" :
                              "bg-gray-100 text-gray-800"
                            }`}>
                              {student.applicationStatus}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Documents Submitted</p>
                            <p className="font-medium">{student.documentsSubmitted || 0}/5</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* OJT Information */}
                    <div className="bg-green-50 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <Calendar className="h-5 w-5 mr-2" />
                        On-the-Job Training Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center">
                          <Building className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">OJT Company</p>
                            <p className="font-medium">{student.ojt.company}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">OJT Supervisor</p>
                            <p className="font-medium">{student.ojt.supervisor}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">OJT Status</p>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              student.ojt.status === 'approved' ? 'bg-green-100 text-green-800' :
                              student.ojt.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {student.ojt.status === 'approved' ? 'Approved' :
                               student.ojt.status === 'pending' ? 'Pending' : 'Rejected'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">OJT Hours</p>
                            <p className="font-medium">{student.ojt.hours} hours</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">Start Date</p>
                            <p className="font-medium">{student.ojt.startDate || 'Not set'}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-500 mr-3" />
                          <div>
                            <p className="text-sm text-gray-500">End Date</p>
                            <p className="font-medium">{student.ojt.endDate || 'Not set'}</p>
                          </div>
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

      {/* Delete Student Modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Deletestudent
            student={studentsList.find((s) => s.id === deletingId)}
            onClose={() => setDeletingId(null)}
            onDelete={() => handleDelete(deletingId)}
          />
        </div>
      )}
    </div>
  )
}

export default Students
