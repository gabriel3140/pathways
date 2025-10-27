"use client"

import { useState, useEffect } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Button } from "@/components/ui/button"
import { getApiBase } from "@/lib/apiBase"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {Dialog,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle,} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { RefreshCw, Search, Filter, Users, Building2, MapPin, Calendar, Star, AlertCircle, CheckCircle, XCircle } from "lucide-react"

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
    
    if (userToken && (userType === "admin" || userType === "ojt-coordinator")) {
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

export default function InternshipOversightModule() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [matchingData, setMatchingData] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [students, setStudents] = useState([])
  const [openDialog, setOpenDialog] = useState(false)
  const [currentStudent, setCurrentStudent] = useState(null)
  const [selectedOpportunityId, setSelectedOpportunityId] = useState("")
  const [overrideReason, setOverrideReason] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")
  const [lastUpdated, setLastUpdated] = useState(null)

  // Authentication check
  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    const userType = localStorage.getItem('user_type')
    const userToken = localStorage.getItem('user_token')
    const displayName = localStorage.getItem('display_name')
    
    console.log('Matching Module - localStorage data:', { userData, userType, userToken, displayName })
    
    if (!userToken || !userData) {
      console.log('Matching Module - No authentication data found, redirecting to login')
      window.location.href = '/login'
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData)
      console.log('Matching Module - parsed user:', parsedUser)
      
      // Check if user has Admin or OJT Coordinator role
      if (userType !== 'admin' && userType !== 'ojt-coordinator' && 
          parsedUser.role !== 'Admin' && parsedUser.role !== 'OJT Coordinator') {
        console.log('Matching Module - Invalid role, redirecting to login')
        window.location.href = '/login'
        return
      }
      
      setUser({
        ...parsedUser,
        name: displayName || parsedUser.name || 'Admin'
      })
    } catch (error) {
      console.error('Matching Module - Error parsing user data:', error)
      window.location.href = '/login'
      return
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch data when user is authenticated
  useEffect(() => {
    if (user) {
      fetchMatchingData()
      fetchExistingOverrides()
    }
  }, [user])

  // Fetch existing overrides to show current status
  const fetchExistingOverrides = async () => {
    try {
      console.log("🔄 Fetching existing overrides...")
      const response = await fetchJSON(`${API_BASE}/api/matching/overrides`)
      
      if (response.status === 'success') {
        console.log("📊 Existing overrides:", response.data)
        
        // Update matching data with existing overrides
        setMatchingData((prev) => 
          prev.map((match) => {
            const existingOverride = response.data.find(
              override => override.student_id === match.student.id
            )
            
            if (existingOverride && existingOverride.status === 'active') {
              return {
                ...match,
                status: "overridden",
                manualOpportunity: {
                  id: existingOverride.override_opportunity.id,
                  title: existingOverride.override_opportunity.title,
                  company: existingOverride.override_opportunity.company,
                },
                overrideReason: existingOverride.override_reason,
                overrideId: existingOverride.id,
                overrideDate: existingOverride.dates.override_date
              }
            }
            return match
          })
        )
      }
    } catch (err) {
      console.warn("⚠️ Could not fetch existing overrides:", err.message)
      // Don't set error here as this is not critical
    }
  }

  // Fetch all matching data
  const fetchMatchingData = async () => {
    try {
      setLoading(true)
      setError("")
      
      console.log("🔄 Fetching matching data...")
      
      // Fetch students
      const studentsResponse = await fetchJSON(`${API_BASE}/api/students`)
      console.log("📊 Students data:", studentsResponse)
      
      // Fetch opportunities
      const opportunitiesResponse = await fetchJSON(`${API_BASE}/api/immersion-opportunities/authenticated`)
      console.log("🏢 Opportunities data:", opportunitiesResponse)
      
      if ((studentsResponse.ok || studentsResponse.status === 'success') && 
          (opportunitiesResponse.ok || opportunitiesResponse.status === 'success')) {
        console.log("✅ Both API calls successful, processing data...")
        console.log("👥 Students count:", (studentsResponse.data || []).length)
        console.log("🏢 Opportunities count:", (opportunitiesResponse.data || []).length)
        
        setStudents(studentsResponse.data || [])
        setOpportunities(opportunitiesResponse.data || [])
        
        // Generate matching data for each student
        const matchingResults = []
        
        for (const student of studentsResponse.data || []) {
          try {
            console.log(`🎯 Processing student: ${student.student_id} - ${student.first_name} ${student.last_name}`)
            
            // Get matches for this student
            const matchesResponse = await fetchJSON(`${API_BASE}/api/immersion-opportunities/student-matches?student_id=${student.student_id}&limit=5`)
            console.log(`🎯 Matches for student ${student.student_id}:`, matchesResponse)
            
            if (matchesResponse.status === 'success' && matchesResponse.data && matchesResponse.data.length > 0) {
              const topMatch = matchesResponse.data[0] // Get the best match
              
              if (topMatch && topMatch.opportunity) {
                console.log(`✅ Found match for ${student.student_id}:`, topMatch.opportunity.title)
                
                matchingResults.push({
                  id: `match_${student.student_id}`,
                  student: {
                    id: student.student_id,
                    name: `${student.first_name} ${student.last_name}`,
                    major: student.academic_program || student.department,
                    department: student.department,
                    email: student.email,
                    phone: student.phone,
                    preferred_roles: student.preferred_industries || [],
                    preferred_locations: student.preferred_locations || [],
                    technical_skills: student.technical_skills || [],
                    soft_skills: student.soft_skills || []
                  },
                  recommendedOpportunity: {
                    id: topMatch.opportunity.id,
                    title: topMatch.opportunity.title || topMatch.opportunity.position,
                    company: topMatch.opportunity.partner?.name || topMatch.opportunity.company_name,
                    industry: topMatch.opportunity.industry,
                    location: topMatch.opportunity.location,
                    description: topMatch.opportunity.description,
                    requirements: topMatch.opportunity.requirements,
                    available_slots: topMatch.opportunity.available_slots,
                    duration: topMatch.opportunity.duration,
                    start_date: topMatch.opportunity.start_date,
                    end_date: topMatch.opportunity.end_date
                  },
                  matchScore: topMatch.match_score,
                  status: "recommended",
                  createdAt: new Date().toISOString()
                })
              } else {
                console.warn(`⚠️ No valid opportunity found for student ${student.student_id}`)
              }
            } else {
              console.warn(`⚠️ No matches found for student ${student.student_id}`)
            }
          } catch (matchError) {
            console.warn(`❌ Failed to get matches for student ${student.student_id}:`, matchError)
          }
        }
        
        console.log(`✅ Generated ${matchingResults.length} matches from ${(studentsResponse.data || []).length} students`)
        setMatchingData(matchingResults)
        setLastUpdated(new Date().toLocaleTimeString())
        console.log("✅ Matching data loaded successfully:", matchingResults.length, "matches")
      } else {
        console.error("❌ API calls failed:", { studentsResponse, opportunitiesResponse })
        throw new Error("Failed to fetch data from API")
      }
    } catch (err) {
      console.error("❌ Error fetching matching data:", err)
      setError(err.message || "Failed to load matching data")
    } finally {
      setLoading(false)
    }
  }

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading matching data...</p>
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

  // Handles validating a recommendation
  const handleValidate = async (id) => {
    try {
      setIsProcessing(true)
      setError("")
      
      // Find the match to validate
      const match = matchingData.find(m => m.id === id)
      if (!match) {
        setError("Match not found")
        return
      }

      console.log("🔄 Validating match for student:", match.student.name)
      
      // Call API to validate the match
      const validationData = {
        student_id: match.student.id,
        opportunity_id: match.status === "overridden" && match.manualOpportunity 
          ? match.manualOpportunity.id 
          : match.recommendedOpportunity.id,
        validation_type: match.status === "overridden" ? "override" : "recommendation",
        validation_reason: "Validated by OJT Coordinator",
        override_id: match.overrideId || null
      }

      console.log("📤 Sending validation data:", validationData)

      const response = await fetchJSON(`${API_BASE}/api/matching/validate`, {
        method: 'POST',
        body: JSON.stringify(validationData)
      })

      if (response.status === 'success') {
        console.log("✅ Match validated successfully:", response.data)
        
        // Update local state
        setMatchingData((prev) =>
          prev.map((match) => (match.id === id ? { ...match, status: "validated" } : match))
        )
        
        // Show success message
        alert(`Match validated successfully for ${match.student.name}`)
      } else {
        throw new Error(response.message || "Failed to validate match")
      }
    } catch (err) {
      console.error("❌ Error validating recommendation:", err)
      setError(err.message || "Failed to validate recommendation")
    } finally {
      setIsProcessing(false)
    }
  }

  // Handles cancelling an override
  const handleCancelOverride = async (match) => {
    if (!match.overrideId) {
      setError("No override ID found")
      return
    }

    try {
      setIsProcessing(true)
      setError("")
      
      console.log("🔄 Cancelling override:", match.overrideId)
      
      const response = await fetchJSON(`${API_BASE}/api/matching/overrides/${match.overrideId}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({
          reason: "Cancelled by coordinator"
        })
      })

      if (response.status === 'success') {
        console.log("✅ Override cancelled successfully")
        
        // Update local state to remove override
        setMatchingData((prev) =>
          prev.map((m) =>
            m.id === match.id
              ? { 
                  ...m, 
                  status: "recommended", 
                  manualOpportunity: null,
                  overrideReason: null,
                  overrideId: null,
                  overrideDate: null
                }
              : m
          )
        )
      } else {
        throw new Error(response.message || "Failed to cancel override")
      }
    } catch (err) {
      console.error("❌ Error cancelling override:", err)
      setError(err.message || "Failed to cancel override")
    } finally {
      setIsProcessing(false)
    }
  }

  // Prepares the dialog for overriding a recommendation
  const handleOverrideClick = (match) => {
    setCurrentStudent(match)
    setSelectedOpportunityId(match.recommendedOpportunity.id)
    setOverrideReason("")
    setOpenDialog(true)
  }

  // Confirms and applies the override
  const handleConfirmOverride = async () => {
    if (currentStudent && selectedOpportunityId) {
      try {
        setIsProcessing(true)
        setError("")
        
        const newOpportunity = opportunities.find((opp) => opp.id === selectedOpportunityId)
        if (!newOpportunity) {
          setError("Selected opportunity not found")
          return
        }

        // Validate that we're not overriding with the same opportunity
        if (selectedOpportunityId === currentStudent.recommendedOpportunity.id) {
          setError("Cannot override with the same opportunity")
          return
        }

        console.log("🔄 Creating override for student:", currentStudent.student.name)
        console.log("📤 Original opportunity:", currentStudent.recommendedOpportunity.title)
        console.log("📤 New opportunity:", newOpportunity.title || newOpportunity.position)
        
        // Call API to save override
        const overrideData = {
          student_id: currentStudent.student.id,
          original_opportunity_id: currentStudent.recommendedOpportunity.id,
          override_opportunity_id: selectedOpportunityId,
          override_reason: overrideReason || "Manual override by OJT Coordinator",
          original_match_score: currentStudent.matchScore,
          override_match_score: 0, // We'll calculate this later if needed
        }

        console.log("📤 Sending override data:", overrideData)

        const response = await fetchJSON(`${API_BASE}/api/matching/override`, {
          method: 'POST',
          body: JSON.stringify(overrideData)
        })

        if (response.status === 'success') {
          console.log("✅ Override saved successfully:", response.data)
          
          // Update local state
          setMatchingData((prev) =>
            prev.map((match) =>
              match.id === currentStudent.id
                ? { 
                    ...match, 
                    status: "overridden", 
                    manualOpportunity: {
                      id: newOpportunity.id,
                      title: newOpportunity.title || newOpportunity.position,
                      company: newOpportunity.partner?.name || newOpportunity.company_name,
                      industry: newOpportunity.industry,
                      location: newOpportunity.location
                    }, 
                    overrideReason,
                    overrideId: response.data.id,
                    overrideDate: response.data.dates.override_date
                  }
                : match
            )
          )
          
          setOpenDialog(false)
          setCurrentStudent(null)
          setSelectedOpportunityId("")
          setOverrideReason("")
          
          // Show success message
          alert(`Override created successfully for ${currentStudent.student.name}`)
          
          console.log("✅ Override applied and saved for student:", currentStudent.student.name)
        } else {
          throw new Error(response.message || "Failed to save override")
        }
      } catch (err) {
        console.error("❌ Error applying override:", err)
        setError(err.message || "Failed to apply override")
      } finally {
        setIsProcessing(false)
      }
    }
  }

  // Determines the badge variant based on recommendation status
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case "validated":
        return "default"
      case "overridden":
        return "destructive"
      case "recommended":
      default:
        return "outline"
    }
  }

  // Get match score color
  const getMatchScoreColor = (score) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    if (score >= 40) return "text-orange-600"
    return "text-red-600"
  }

  // Filter matching data
  const filteredMatchingData = matchingData.filter((match) => {
    const matchesSearch = 
      match.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.student.major.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.recommendedOpportunity.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.recommendedOpportunity.title.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === "all" || match.status === filterStatus
    
    return matchesSearch && matchesStatus
  })

  return (
    <div className="h-screen flex flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
    <div className="container mx-auto py-8 px-4">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Student-Opportunity Matching Oversight</h1>
          <p className="text-muted-foreground">
            Monitor and manage system-generated student-opportunity matches. Override placements as needed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={fetchMatchingData} 
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Available Opportunities</p>
                <p className="text-2xl font-bold">{opportunities.length}</p>
              </div>
              <Building2 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Matches</p>
                <p className="text-2xl font-bold">{matchingData.length}</p>
              </div>
              <Star className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Last Updated</p>
                <p className="text-sm font-bold">{lastUpdated || 'Never'}</p>
              </div>
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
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

      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search students, companies, or opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="recommended">Recommended</SelectItem>
              <SelectItem value="validated">Validated</SelectItem>
              <SelectItem value="overridden">Overridden</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Matching Data Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMatchingData.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No matches found</h3>
            <p className="text-gray-600">
              {matchingData.length === 0 
                ? "No student-opportunity matches available. Click 'Refresh Data' to load matches."
                : "No matches match your current search criteria. Try adjusting your filters."
              }
            </p>
          </div>
        ) : (
          filteredMatchingData.map((match) => (
            <Card key={match.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{match.student.name}</span>
                  <Badge variant={getStatusBadgeVariant(match.status)}>
                    {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                  </Badge>
                </CardTitle>
                <CardDescription>{match.student.major}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-3">
                  {/* Match Score */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Match Score:</span>
                    <span className={`font-bold ${getMatchScoreColor(match.matchScore)}`}>
                      {match.matchScore}%
                    </span>
                  </div>

                  {/* Recommended Opportunity */}
                  <div>
                    <p className="text-sm font-medium mb-1">Recommended Opportunity:</p>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="font-semibold text-sm">{match.recommendedOpportunity.title}</p>
                      <p className="text-sm text-gray-600">{match.recommendedOpportunity.company}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{match.recommendedOpportunity.location}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Building2 className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{match.recommendedOpportunity.industry}</span>
                      </div>
                    </div>
                  </div>

                  {/* Manual Override Info */}
                  {match.status === "overridden" && match.manualOpportunity && (
                    <div>
                      <p className="text-sm font-medium text-red-600 mb-1">Manual Placement:</p>
                      <div className="bg-red-50 p-3 rounded-lg">
                        <p className="font-semibold text-sm">{match.manualOpportunity.title}</p>
                        <p className="text-sm text-gray-600">{match.manualOpportunity.company}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <MapPin className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{match.manualOpportunity.location}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Override Reason */}
                  {match.status === "overridden" && match.overrideReason && (
                    <div>
                      <p className="text-sm font-medium">Override Reason:</p>
                      <p className="text-sm text-gray-600 italic">{match.overrideReason}</p>
                    </div>
                  )}

                  {/* Student Details */}
                  <div className="text-xs text-gray-500">
                    <p>Email: {match.student.email}</p>
                    <p>Phone: {match.student.phone || 'Not provided'}</p>
                    <p>Department: {match.student.department}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2 pt-4">
                {match.status === "recommended" && (
                  <>
                    <Button 
                      onClick={() => handleValidate(match.id)} 
                      disabled={isProcessing}
                      className="bg-green-600 hover:bg-green-700 flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Validate
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleOverrideClick(match)}
                      disabled={isProcessing}
                      className="flex-1"
                    >
                      Override
                    </Button>
                  </>
                )}
                
                {match.status === "overridden" && (
                  <>
                    <Button 
                      onClick={() => handleValidate(match.id)} 
                      disabled={isProcessing}
                      className="bg-green-600 hover:bg-green-700 flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Validate Override
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleCancelOverride(match)}
                      disabled={isProcessing}
                      className="flex-1"
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Cancel Override
                    </Button>
                  </>
                )}
                
                {match.status === "validated" && (
                  <Button 
                    disabled
                    className="bg-gray-400 flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Validated
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Override Recommendation Dialog */}
      {currentStudent && (
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogContent className="bg-white sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Override Recommendation</DialogTitle>
              <DialogDescription>
                Manually assign an opportunity for {currentStudent.student.name}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="student-name">Student</Label>
                <Input id="student-name" value={currentStudent.student.name} readOnly />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="current-opportunity">Current Recommended Opportunity</Label>
                <Input 
                  id="current-opportunity" 
                  value={`${currentStudent.recommendedOpportunity.title} - ${currentStudent.recommendedOpportunity.company}`} 
                  readOnly 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-opportunity">Select New Opportunity</Label>
                <Select onValueChange={setSelectedOpportunityId} value={selectedOpportunityId}>
                  <SelectTrigger id="new-opportunity">
                    <SelectValue placeholder="Select an opportunity" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {opportunities.map((opportunity) => (
                      <SelectItem key={opportunity.id} value={opportunity.id}>
                        {opportunity.title || opportunity.position} - {opportunity.partner?.name || opportunity.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="override-reason">Reason for Override (Optional)</Label>
                <Textarea
                  id="override-reason"
                  placeholder="Explain why this recommendation is being overridden."
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenDialog(false)} disabled={isProcessing}>
                Cancel
              </Button>
              <Button 
                className="bg-gray-600 hover:bg-gray-700" 
                onClick={handleConfirmOverride} 
                disabled={!selectedOpportunityId || isProcessing}
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Confirm Override'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
    </div>
    </div>
  )
}
