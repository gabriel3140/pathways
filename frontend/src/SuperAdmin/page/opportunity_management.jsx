"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { 
  CheckCircle, 
  XCircle, 
  Eye, 
  Clock, 
  Building2, 
  Calendar,
  AlertTriangle,
  CheckCircle2,
  X,
  FileText,
  Users,
  MapPin,
  Mail,
  Phone,
  Trash2
} from "lucide-react"

// API Configuration
import { getApiBase } from "@/lib/apiBase"
const API_BASE = getApiBase()

// API Helper Functions
const fetchAPI = async (endpoint, options = {}) => {
  try {
    // Get authentication token from localStorage
    const token = localStorage.getItem('user_token');
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('API Error:', error)
    throw error
  }
}

const luzonLocations = [
  "Metro Manila",
  "Quezon City",
  "Caloocan",
  "Manila",
  "Pasig",
  "Makati",
  "Taguig",
  "San Juan",
  "Marikina",
  "Paranaque",
  "Parañaque",
  "Las Piñas",
  "Muntinlupa",
  "Cavite",
  "Laguna",
  "Batangas",
  "Bulacan",
  "Pampanga",
  "Zambales",
  "Bataan",
  "Nueva Ecija",
  "Tarlac",
  "Pangasinan",
  "La Union",
  "Ilocos Norte",
  "Ilocos Sur",
  "Ifugao",
  "Lipa City",
  "Batangas City",
  "Cavite City",
  "Laguna",
  "Rizal",
  "Antipolo",
  "Cainta",
  "Taytay",
  "Binangonan",
  "Angono",
  "Rodriguez",
  "San Mateo",
  "Tanay",
  "Pililla",
  "Jala-jala",
  "Cardona",
  "Morong",
  "Baras",
  "Teresa",
  "San Jose del Monte",
  "Meycauayan",
  "Marilao",
  "Obando",
  "Paombong",
  "Hagonoy",
  "Calumpit",
  "Pulilan",
  "Plaridel",
  "Bustos",
  "Baliuag",
  "San Ildefonso",
  "San Rafael",
  "Angat",
  "Norzagaray",
  "Doña Remedios Trinidad",
  "Malolos",
  "Guiguinto",
  "Balagtas",
  "Santa Maria",
  "Pandi"
]

function isLocationInLuzon(location) {
  if (!location) return false;
  
  // Normalize location for better matching
  const normalizedLocation = location.toLowerCase()
    .replace(/city/g, '')
    .replace(/municipality/g, '')
    .replace(/mun/g, '')
    .trim();
  
  return luzonLocations.some((place) => {
    const normalizedPlace = place.toLowerCase()
      .replace(/city/g, '')
      .replace(/municipality/g, '')
      .replace(/mun/g, '')
      .trim();
    
    return normalizedLocation.includes(normalizedPlace) || 
           normalizedPlace.includes(normalizedLocation);
  })
}

export default function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [postings, setPostings] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedPosting, setSelectedPosting] = useState(null)
  const [reviewNotes, setReviewNotes] = useState("")
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [matchFilter, setMatchFilter] = useState("all")
  const [studentMatches, setStudentMatches] = useState({})
  const [stats, setStats] = useState({})
  const [rejectionReason, setRejectionReason] = useState("")

  // Get user data from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    const userType = localStorage.getItem('user_type')
    const displayName = localStorage.getItem('display_name')
    
    console.log('Debug - localStorage data:', { userData, userType, displayName })
    
    if (userData) {
      const parsedUser = JSON.parse(userData)
      console.log('Debug - parsed user:', parsedUser)
      setUser({
        ...parsedUser,
        name: displayName || parsedUser.name || 'User'
      })
    } else {
      // Fallback for development/testing
      console.log('Debug - No user data found, using fallback')
      setUser({ name: "Super Admin", role: "Super Admin" })
    }
  }, [])

  // Fetch opportunities data
  useEffect(() => {
    if (user) {
      fetchOpportunities()
    }
  }, [user])

  const fetchOpportunities = async () => {
    try {
      setLoading(true)
      const [opportunitiesResponse, statsResponse] = await Promise.all([
        fetchAPI('/immersion-opportunities'),
        fetchAPI('/opportunity-approvals/statistics')
      ])
      
      console.log('API Response:', opportunitiesResponse) // Debug log
      
      // Handle different response structures
      let opportunities = []
      if (opportunitiesResponse.data) {
        opportunities = opportunitiesResponse.data
      } else if (Array.isArray(opportunitiesResponse)) {
        opportunities = opportunitiesResponse
      } else if (opportunitiesResponse.status === 'success' && opportunitiesResponse.data) {
        opportunities = opportunitiesResponse.data
      }
      
      console.log('Processed opportunities:', opportunities) // Debug log
      setPostings(opportunities)
      
      // Set statistics
      if (statsResponse.data) {
        setStats(statsResponse.data)
      }
    } catch (error) {
      console.error('Error fetching opportunities:', error)
      toast.error('Failed to fetch opportunities')
      setPostings([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // Content-based filtering for student matching
  const calculateStudentMatches = (opportunity) => {
    if (!opportunity.requirements || !opportunity.department) return 0
    
    // This is a simplified matching algorithm
    // In a real implementation, you would fetch student data and compare
    const requirements = Array.isArray(opportunity.requirements) 
      ? opportunity.requirements 
      : opportunity.requirements.split(',').map(r => r.trim())
    
    const department = opportunity.department
    const location = opportunity.location
    
    // Basic scoring based on common criteria
    let score = 0
    
    // Department matching (40% weight)
    if (department) score += 40
    
    // Requirements complexity (30% weight)
    if (requirements.length > 0) score += Math.min(30, requirements.length * 5)
    
    // Location in Luzon (20% weight)
    if (isLocationInLuzon(location)) score += 20
    
    // Type preference (10% weight)
    if (opportunity.type === 'hybrid' || opportunity.type === 'remote') score += 10
    
    return Math.min(100, score)
  }

  // Calculate matches for all opportunities
  useEffect(() => {
    if (postings.length > 0) {
      const matches = {}
      postings.forEach(posting => {
        matches[posting.id] = calculateStudentMatches(posting)
      })
      setStudentMatches(matches)
    }
  }, [postings])

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || (user.role !== "Super Admin" && user.role !== "AILPO")) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">Please log in as a Super Admin or AILPO to access this page.</p>
          <p className="text-sm text-gray-500 mt-2">Current role: {user?.role || 'Not logged in'}</p>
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

  const filteredPostings = postings.filter((posting) => {
    const matchesSearch =
      posting.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      posting.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      posting.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      posting.partner?.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || posting.approval_status === statusFilter
    const inLuzon = isLocationInLuzon(posting.location)
    
    // Content-based filtering for student matching
    const matchScore = studentMatches[posting.id] || 0
    const matchesFilter = matchFilter === "all" || 
      (matchFilter === "high" && matchScore >= 70) ||
      (matchFilter === "medium" && matchScore >= 40 && matchScore < 70) ||
      (matchFilter === "low" && matchScore < 40)
    
    
    return matchesSearch && matchesStatus && inLuzon && matchesFilter
  })

  const pendingPostings = postings.filter((p) => p.approval_status === "pending" && isLocationInLuzon(p.location))
  const approvedPostings = postings.filter((p) => p.approval_status === "approved" && isLocationInLuzon(p.location))
  const rejectedPostings = postings.filter((p) => p.approval_status === "rejected" && isLocationInLuzon(p.location))

  const handleApprove = async (postingId) => {
    try {
      setIsProcessing(true)
      await fetchAPI(`/opportunity-approvals/${postingId}/approve`, {
        method: 'POST',
        body: JSON.stringify({
          review_notes: reviewNotes,
          reviewer_role: user.role
        })
      })
      
      toast.success('Opportunity approved successfully')
      await fetchOpportunities() // Refresh data
    setIsReviewDialogOpen(false)
    setSelectedPosting(null)
    setReviewNotes("")
    } catch (error) {
      console.error('Error approving opportunity:', error)
      toast.error('Failed to approve opportunity')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async (postingId) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason')
      return
    }
    
    try {
      setIsProcessing(true)
      await fetchAPI(`/opportunity-approvals/${postingId}/reject`, {
        method: 'POST',
        body: JSON.stringify({
          review_notes: reviewNotes,
          rejection_reason: rejectionReason,
          reviewer_role: user.role
        })
      })
      
      toast.success('Opportunity rejected successfully')
      await fetchOpportunities() // Refresh data
    setIsReviewDialogOpen(false)
    setSelectedPosting(null)
    setReviewNotes("")
      setRejectionReason("")
    } catch (error) {
      console.error('Error rejecting opportunity:', error)
      toast.error('Failed to reject opportunity')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDelete = async (postingId) => {
    if (!window.confirm('Are you sure you want to delete this posting? This action cannot be undone.')) {
      return
    }
    
    try {
      setIsProcessing(true)
      await fetchAPI(`/immersion-opportunities/admin/${postingId}`, {
        method: 'DELETE'
      })
      
      toast.success('Opportunity deleted successfully')
      await fetchOpportunities() // Refresh data
    } catch (error) {
      console.error('Error deleting opportunity:', error)
      toast.error(error.message || 'Failed to delete opportunity')
    } finally {
      setIsProcessing(false)
    }
  }

  const openReviewDialog = (posting) => {
    setSelectedPosting(posting)
    setIsReviewDialogOpen(true)
    setReviewNotes("")
    setRejectionReason("")
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "approved":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 flex flex-col bg-gray-50 p-6">
          <div className="space-y-6 flex flex-col flex-grow w-full">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Opportunity Management</h1>
                <p className="text-gray-600">Review and manage internship postings</p>
              </div>
              <div className="text-sm text-gray-500">Welcome, {user.name}</div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Building2 className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Postings</p>
                      <p className="text-2xl font-bold text-gray-900">{postings.filter(p => isLocationInLuzon(p.location)).length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-lg">
                      <Clock className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Pending Review</p>
                      <p className="text-2xl font-bold text-yellow-600">{stats.total_pending || pendingPostings.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Approved</p>
                      <p className="text-2xl font-bold text-green-600">{stats.total_approved || approvedPostings.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-100 rounded-lg">
                      <X className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Rejected</p>
                      <p className="text-2xl font-bold text-red-600">{stats.total_rejected || rejectedPostings.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Users className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">High Match</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {postings.filter(p => (studentMatches[p.id] || 0) >= 70).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-100 rounded-lg">
                      <FileText className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">My Reviews</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {(stats.my_approved || 0) + (stats.my_rejected || 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <Card className="flex flex-col flex-grow">
              <CardHeader>
                <CardTitle>Posting Management</CardTitle>
                <CardDescription>Review, approve, or reject internship postings</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col flex-grow overflow-auto">
                <Tabs defaultValue="pending" className="flex flex-col flex-grow space-y-4">
                  <TabsList>
                    <TabsTrigger value="pending">Pending Review ({pendingPostings.length})</TabsTrigger>
                    <TabsTrigger value="all">All Postings</TabsTrigger>
                    <TabsTrigger value="approved">Approved</TabsTrigger>
                    <TabsTrigger value="rejected">Rejected</TabsTrigger>
                  </TabsList>

                  {/* Search and Filter */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Input
                      placeholder="Search postings..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1"
                    />
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full sm:w-48">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={matchFilter} onValueChange={setMatchFilter}>
                      <SelectTrigger className="w-full sm:w-48">
                        <SelectValue placeholder="Match quality" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Matches</SelectItem>
                        <SelectItem value="high">High Match (70%+)</SelectItem>
                        <SelectItem value="medium">Medium Match (40-69%)</SelectItem>
                        <SelectItem value="low">Low Match (&lt;40%)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <TabsContent value="pending" className="space-y-4">
                    {pendingPostings.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">No pending postings to review</div>
                    ) : (
                      <div className="space-y-4">
                        {pendingPostings.map((posting) => (
                          <Card key={posting.id} className="border-l-4 border-l-yellow-500">
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-semibold">{posting.position || posting.title}</h3>
                                    <Badge className={getStatusColor(posting.approval_status)}>{posting.approval_status}</Badge>
                                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                      {studentMatches[posting.id] || 0}% Match
                                    </Badge>
                                  </div>
                                  
                                  {/* AILPO Status Only */}
                                  <div className="flex items-center gap-2 mb-2 text-xs">
                                    <div className="flex items-center gap-1">
                                      <span className="text-gray-500">AILPO:</span>
                                      <span className="text-blue-600 text-xs">★</span>
                                      <Badge 
                                        className={
                                          posting.ailpo_approval?.status === 'approved' 
                                            ? 'bg-green-100 text-green-800 text-xs px-1 py-0'
                                            : posting.ailpo_approval?.status === 'rejected'
                                            ? 'bg-red-100 text-red-800 text-xs px-1 py-0'
                                            : 'bg-yellow-100 text-yellow-800 text-xs px-1 py-0'
                                        }
                                      >
                                        {posting.ailpo_approval?.status || 'pending'}
                                      </Badge>
                                    </div>
                                  </div>
                                  <p className="text-gray-600 mb-2">{posting.company_name || posting.partner?.company_name}</p>
                                  <p className="text-sm text-gray-500 mb-3">{posting.description}</p>
                                  <div className="flex flex-wrap gap-2 mb-3">
                                    <Badge variant="outline">{posting.location}</Badge>
                                    <Badge variant="outline">{posting.duration}</Badge>
                                    <Badge variant="outline">{posting.department}</Badge>
                                    <Badge variant="outline">{posting.strand}</Badge>
                                    <Badge variant="outline">{posting.available_slots}/{posting.slots} slots</Badge>
                                  </div>
                                  <p className="text-sm text-gray-500">
                                    Submitted: {new Date(posting.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex flex-col gap-2 ml-4">
                                  <Button onClick={() => openReviewDialog(posting)} variant="outline" size="sm">
                                    Review
                                  </Button>
                                  <Button 
                                    onClick={() => handleDelete(posting.id)} 
                                    variant="destructive" 
                                    size="sm"
                                    disabled={isProcessing}
                                    className="bg-red-600 hover:bg-red-700 flex items-center gap-1"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="all" className="space-y-4">
                    {filteredPostings.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">No postings found</div>
                    ) : (
                      <div className="space-y-4">
                        {filteredPostings.map((posting) => (
                          <Card key={posting.id}>
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-semibold">{posting.position || posting.title}</h3>
                                    <Badge className={getStatusColor(posting.approval_status)}>{posting.approval_status}</Badge>
                                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                      {studentMatches[posting.id] || 0}% Match
                                    </Badge>
                                  </div>
                                  
                                  {/* AILPO Status Only */}
                                  <div className="flex items-center gap-2 mb-2 text-xs">
                                    <div className="flex items-center gap-1">
                                      <span className="text-gray-500">AILPO:</span>
                                      <span className="text-blue-600 text-xs">★</span>
                                      <Badge 
                                        className={
                                          posting.ailpo_approval?.status === 'approved' 
                                            ? 'bg-green-100 text-green-800 text-xs px-1 py-0'
                                            : posting.ailpo_approval?.status === 'rejected'
                                            ? 'bg-red-100 text-red-800 text-xs px-1 py-0'
                                            : 'bg-yellow-100 text-yellow-800 text-xs px-1 py-0'
                                        }
                                      >
                                        {posting.ailpo_approval?.status || 'pending'}
                                      </Badge>
                                    </div>
                                  </div>
                                  <p className="text-gray-600 mb-2">{posting.company_name || posting.partner?.company_name}</p>
                                  <p className="text-sm text-gray-500 mb-3">{posting.description}</p>
                                  <div className="flex flex-wrap gap-2 mb-3">
                                    <Badge variant="outline">{posting.location}</Badge>
                                    <Badge variant="outline">{posting.duration}</Badge>
                                    <Badge variant="outline">{posting.department}</Badge>
                                    <Badge variant="outline">{posting.strand}</Badge>
                                    <Badge variant="outline">{posting.available_slots}/{posting.slots} slots</Badge>
                                  </div>
                                  <p className="text-sm text-gray-500">
                                    Submitted: {new Date(posting.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex flex-col gap-2 ml-4">
                                  {posting.approval_status === "pending" && (
                                    <Button onClick={() => openReviewDialog(posting)} variant="outline" size="sm">
                                      Review
                                    </Button>
                                  )}
                                  <Button 
                                    onClick={() => handleDelete(posting.id)} 
                                    variant="destructive" 
                                    size="sm"
                                    disabled={isProcessing}
                                    className="bg-red-600 hover:bg-red-700 flex items-center gap-1"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="approved" className="space-y-4">
                    {approvedPostings.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">No approved postings</div>
                    ) : (
                      <div className="space-y-4">
                        {approvedPostings.map((posting) => (
                          <Card key={posting.id} className="border-l-4 border-l-green-500">
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-semibold">{posting.position || posting.title}</h3>
                                    <Badge className={getStatusColor(posting.approval_status)}>{posting.approval_status}</Badge>
                                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                      {studentMatches[posting.id] || 0}% Match
                                    </Badge>
                                  </div>
                                  
                                  {/* AILPO Status Only */}
                                  <div className="flex items-center gap-2 mb-2 text-xs">
                                    <div className="flex items-center gap-1">
                                      <span className="text-gray-500">AILPO:</span>
                                      <span className="text-blue-600 text-xs">★</span>
                                      <Badge 
                                        className={
                                          posting.ailpo_approval?.status === 'approved' 
                                            ? 'bg-green-100 text-green-800 text-xs px-1 py-0'
                                            : posting.ailpo_approval?.status === 'rejected'
                                            ? 'bg-red-100 text-red-800 text-xs px-1 py-0'
                                            : 'bg-yellow-100 text-yellow-800 text-xs px-1 py-0'
                                        }
                                      >
                                        {posting.ailpo_approval?.status || 'pending'}
                                      </Badge>
                                    </div>
                                  </div>
                                  <p className="text-gray-600 mb-2">{posting.company_name || posting.partner?.company_name}</p>
                                  <p className="text-sm text-gray-500 mb-3">{posting.description}</p>
                                  <div className="flex flex-wrap gap-2 mb-3">
                                    <Badge variant="outline">{posting.location}</Badge>
                                    <Badge variant="outline">{posting.duration}</Badge>
                                    <Badge variant="outline">{posting.department}</Badge>
                                    <Badge variant="outline">{posting.strand}</Badge>
                                    <Badge variant="outline">{posting.available_slots}/{posting.slots} slots</Badge>
                                  </div>
                                  <p className="text-sm text-gray-500">
                                    Approved: {new Date(posting.updated_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex gap-2 ml-4">
                                  <Button 
                                    onClick={() => handleDelete(posting.id)} 
                                    variant="destructive" 
                                    size="sm"
                                    disabled={isProcessing}
                                    className="bg-red-600 hover:bg-red-700 flex items-center gap-1"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="rejected" className="space-y-4">
                    {rejectedPostings.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">No rejected postings</div>
                    ) : (
                      <div className="space-y-4">
                        {rejectedPostings.map((posting) => (
                          <Card key={posting.id} className="border-l-4 border-l-red-500">
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-semibold">{posting.position || posting.title}</h3>
                                    <Badge className={getStatusColor(posting.approval_status)}>{posting.approval_status}</Badge>
                                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                      {studentMatches[posting.id] || 0}% Match
                                    </Badge>
                                  </div>
                                  
                                  {/* AILPO Status Only */}
                                  <div className="flex items-center gap-2 mb-2 text-xs">
                                    <div className="flex items-center gap-1">
                                      <span className="text-gray-500">AILPO:</span>
                                      <span className="text-blue-600 text-xs">★</span>
                                      <Badge 
                                        className={
                                          posting.ailpo_approval?.status === 'approved' 
                                            ? 'bg-green-100 text-green-800 text-xs px-1 py-0'
                                            : posting.ailpo_approval?.status === 'rejected'
                                            ? 'bg-red-100 text-red-800 text-xs px-1 py-0'
                                            : 'bg-yellow-100 text-yellow-800 text-xs px-1 py-0'
                                        }
                                      >
                                        {posting.ailpo_approval?.status || 'pending'}
                                      </Badge>
                                    </div>
                                  </div>
                                  <p className="text-gray-600 mb-2">{posting.company_name || posting.partner?.company_name}</p>
                                  <p className="text-sm text-gray-500 mb-3">{posting.description}</p>
                                  <div className="flex flex-wrap gap-2 mb-3">
                                    <Badge variant="outline">{posting.location}</Badge>
                                    <Badge variant="outline">{posting.duration}</Badge>
                                    <Badge variant="outline">{posting.department}</Badge>
                                    <Badge variant="outline">{posting.strand}</Badge>
                                    <Badge variant="outline">{posting.available_slots}/{posting.slots} slots</Badge>
                                  </div>
                                  <p className="text-sm text-gray-500">
                                    Rejected: {new Date(posting.updated_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex gap-2 ml-4">
                                  <Button 
                                    onClick={() => handleDelete(posting.id)} 
                                    variant="destructive" 
                                    size="sm"
                                    disabled={isProcessing}
                                    className="bg-red-600 hover:bg-red-700 flex items-center gap-1"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Review Dialog */}
            <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
              <DialogContent className="bg-white max-w-2xl max-h-[90vh] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                  <DialogTitle>Review Posting</DialogTitle>
                  <DialogDescription>
                    Review the internship posting details and decide whether to approve or reject it.
                  </DialogDescription>
                </DialogHeader>

                {selectedPosting && (
                  <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                    <div>
                      <h3 className="text-lg font-semibold">{selectedPosting.position || selectedPosting.title}</h3>
                      <p className="text-gray-600">{selectedPosting.company_name || selectedPosting.partner?.company_name}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getStatusColor(selectedPosting.approval_status)}>
                          {selectedPosting.approval_status}
                        </Badge>
                        <Badge variant="outline" className="bg-blue-100 text-blue-800">
                          {studentMatches[selectedPosting.id] || 0}% Student Match
                        </Badge>
                      </div>
                      
                      {/* Individual Reviewer Statuses */}
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Review Progress</h4>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">AILPO:</span>
                              <span className="text-xs text-blue-600 font-medium">(Primary Approver)</span>
                            </div>
                            <Badge 
                              className={
                                selectedPosting.ailpo_approval?.status === 'approved' 
                                  ? 'bg-green-100 text-green-800'
                                  : selectedPosting.ailpo_approval?.status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }
                            >
                              {selectedPosting.ailpo_approval?.status || 'pending'}
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Approval Note */}
                        <div className="mt-3 p-2 bg-blue-50 rounded border border-blue-200">
                          <p className="text-xs text-blue-700">
                            <strong>Note:</strong> Only AILPO approval is required to approve this opportunity.
                          </p>
                        </div>
                        
                        {/* AILPO Review Notes */}
                        {selectedPosting.ailpo_approval?.review_notes && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <h5 className="text-xs font-medium text-gray-600 mb-2">AILPO Review Notes:</h5>
                            <div>
                              <span className="text-xs text-gray-700">{selectedPosting.ailpo_approval.review_notes}</span>
                            </div>
                          </div>
                        )}
                        
                        {/* AILPO Rejection Reason */}
                        {selectedPosting.ailpo_approval?.rejection_reason && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <h5 className="text-xs font-medium text-red-600 mb-2">AILPO Rejection Reason:</h5>
                    <div>
                              <span className="text-xs text-red-700">{selectedPosting.ailpo_approval.rejection_reason}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Submitted: {new Date(selectedPosting.created_at).toLocaleDateString()} at {new Date(selectedPosting.created_at).toLocaleTimeString()}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Company Name</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.company_name}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Position Title</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.position}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Company Department</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.department}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">School Department (Strand)</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.strand}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Duration</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.duration}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Available Slots</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.available_slots} / {selectedPosting.slots}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Start Date</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.start_date ? new Date(selectedPosting.start_date).toLocaleDateString() : 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">End Date</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.end_date ? new Date(selectedPosting.end_date).toLocaleDateString() : 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Location</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.location}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Contact Person</Label>
                        <p className="text-sm text-gray-600">{selectedPosting.contact_person}</p>
                      </div>
                    </div>

                    {/* Photo Display */}
                    {selectedPosting.photo && (
                      <div className="mt-4">
                        <Label className="text-sm font-medium">Opportunity Photo</Label>
                        <div className="mt-2">
                          <a 
                            href={`${API_BASE.replace(/\/$/, '').replace(/\/api$/, '')}${selectedPosting.photo.startsWith('/') ? selectedPosting.photo : '/' + selectedPosting.photo}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block cursor-pointer hover:opacity-80 transition-opacity"
                          >
                            <img 
                              src={`${API_BASE.replace(/\/$/, '').replace(/\/api$/, '')}${selectedPosting.photo.startsWith('/') ? selectedPosting.photo : '/' + selectedPosting.photo}`} 
                              alt="Opportunity Photo" 
                              className="max-w-full h-auto max-h-64 rounded border border-gray-300"
                              onError={(e) => {
                                // Show a placeholder if the image fails to load
                                e.target.onerror = null;
                                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5YzEzZTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBub3QgYXZhaWxhYmxlPC90ZXh0Pjwvc3ZnPg==';
                              }}
                            />
                          </a>
                          <p className="text-xs text-gray-500 mt-1">Click to view full image</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <Label className="text-sm font-medium">Description</Label>
                      <p className="text-sm text-gray-600 mt-1">{selectedPosting.description}</p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Requirements</Label>
                      <ul className="text-sm text-gray-600 mt-1 list-disc list-inside">
                        {Array.isArray(selectedPosting.requirements) 
                          ? selectedPosting.requirements.map((req, index) => (
                          <li key={index}>{req}</li>
                            ))
                          : selectedPosting.requirements?.split(',').map((req, index) => (
                              <li key={index}>{req.trim()}</li>
                            ))
                        }
                      </ul>
                    </div>

                    {selectedPosting.skills && (
                      <div>
                        <Label className="text-sm font-medium">Skills</Label>
                        <p className="text-sm text-gray-600 mt-1">{selectedPosting.skills}</p>
                      </div>
                    )}

                    {selectedPosting.benefits && (
                      <div>
                        <Label className="text-sm font-medium">Benefits</Label>
                        <p className="text-sm text-gray-600 mt-1">{selectedPosting.benefits}</p>
                      </div>
                    )}

                    {selectedPosting.preferred_roles && selectedPosting.preferred_roles.length > 0 && (
                      <div>
                        <Label className="text-sm font-medium">Preferred Roles</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedPosting.preferred_roles.map((role, index) => (
                            <Badge key={index} variant="outline" className="bg-blue-50 text-blue-700">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedPosting.preferred_locations && selectedPosting.preferred_locations.length > 0 && (
                      <div>
                        <Label className="text-sm font-medium">Preferred Locations</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedPosting.preferred_locations.map((location, index) => (
                            <Badge key={index} variant="outline" className="bg-green-50 text-green-700">
                              {location}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedPosting.email && (
                      <div>
                        <Label className="text-sm font-medium">Contact Information</Label>
                        <div className="space-y-1 mt-1">
                          <p className="text-sm text-gray-600">Email: {selectedPosting.email}</p>
                          {selectedPosting.phone && <p className="text-sm text-gray-600">Phone: {selectedPosting.phone}</p>}
                        </div>
                      </div>
                    )}

                    <div>
                      <Label htmlFor="review-notes">Review Notes (Optional)</Label>
                      <Textarea
                        id="review-notes"
                        placeholder="Add any notes about your decision..."
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="rejection-reason">Rejection Reason (Required for rejection)</Label>
                      <Textarea
                        id="rejection-reason"
                        placeholder="Explain why this opportunity is being rejected..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                  </div>
                )}

                <DialogFooter className="flex-shrink-0 border-t pt-4 mt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsReviewDialogOpen(false)}
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="bg-red-600 hover:bg-red-700" 
                    variant="destructive" 
                    onClick={() => handleReject(selectedPosting?.id)}
                    disabled={isProcessing || !rejectionReason.trim()}
                  >
                    {isProcessing ? "Rejecting..." : "Reject"}
                  </Button>
                  <Button 
                    onClick={() => handleApprove(selectedPosting?.id)} 
                    className="bg-green-600 hover:bg-green-700"
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Approving..." : "Approve"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  )
}
