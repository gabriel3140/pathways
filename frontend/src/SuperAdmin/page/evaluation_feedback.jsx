"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, XCircle, Clock, MessageSquare, Star, User, Building, Calendar, FileText, Download, RefreshCw, AlertCircle } from "lucide-react"

// API Configuration
import { getApiBase } from "@/lib/apiBase"
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '')

// Helper function for authenticated API calls
async function fetchJSON(url, options = {}) {
    const userToken = localStorage.getItem("user_token");
    const userType = localStorage.getItem("user_type");
    
    const headers = {
        Accept: "application/json",
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
    };
    
    if (userToken && userType === "superadmin") {
        const authToken = userToken.startsWith("Bearer ") ? userToken : `Bearer ${userToken}`;
        headers["Authorization"] = authToken;
    }
    
    const res = await fetch(url, {
        ...options,
        headers,
    });
    
    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
    
    if (!res.ok) {
        throw new Error(data?.message || `HTTP ${res.status}`);
    }
    return data;
}

export default function AdminReviewInterface() {
  const [selectedReview, setSelectedReview] = useState(null)
  const [reviewNotes, setReviewNotes] = useState("")
  const [reviewDecision, setReviewDecision] = useState("")
  const [evaluations, setEvaluations] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [exporting, setExporting] = useState(false)

  // Load evaluations on component mount
  useEffect(() => {
    fetchEvaluations()
    fetchStatistics()
  }, [])

  const fetchEvaluations = async () => {
    try {
      setLoading(true)
      setError("")
      
      console.log("Fetching evaluations from:", `${API_BASE}/api/evaluation-review/`)
      const data = await fetchJSON(`${API_BASE}/api/evaluation-review/`)
      
      console.log("Evaluation API Response:", data)
      
      if (data.success) {
        console.log("Evaluations data:", data.data)
        setEvaluations(data.data)
      } else {
        setError(data.message || "Failed to fetch evaluations")
      }
    } catch (err) {
      console.error("Error fetching evaluations:", err)
      setError("Failed to load evaluations. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fetchStatistics = async () => {
    try {
      const data = await fetchJSON(`${API_BASE}/api/evaluation-review/statistics`)
      
      if (data.success) {
        setStatistics(data.data)
      }
    } catch (err) {
      console.error("Error fetching statistics:", err)
    }
  }

  const handleExport = async () => {
    try {
      setExporting(true)
      
      const data = await fetchJSON(`${API_BASE}/api/evaluation-review/export`)
      
      if (data.success) {
        // Convert data to CSV and download
        const csvContent = data.data.map(row => 
          row.map(field => `"${field}"`).join(',')
        ).join('\n')
        
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = data.filename
        link.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (err) {
      console.error("Error exporting evaluations:", err)
      setError("Failed to export evaluations")
    } finally {
      setExporting(false)
    }
  }

  const handleApprove = (reviewId) => {
    console.log(`Approved review ${reviewId}`)
    // Handle approval logic
  }

  const handleReject = (reviewId) => {
    console.log(`Rejected review ${reviewId}`)
    // Handle rejection logic
  }

  const handleRequestRevision = (reviewId) => {
    console.log(`Requested revision for review ${reviewId}`)
    // Handle revision request logic
  }

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return <Badge className="bg-red-100 text-red-800">High Priority</Badge>
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-800">Medium Priority</Badge>
      case "low":
        return <Badge className="bg-green-100 text-green-800">Low Priority</Badge>
      default:
        return <Badge variant="secondary">{priority}</Badge>
    }
  }

  const getStatusBadge = (hasStudentEvaluation, hasPartnerEvaluation) => {
    if (hasStudentEvaluation && hasPartnerEvaluation) {
        return (
        <Badge className="bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Complete
          </Badge>
        )
    } else if (hasPartnerEvaluation && !hasStudentEvaluation) {
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <FileText className="w-3 h-3 mr-1" />
          Partner Evaluated
          </Badge>
        )
    } else if (hasStudentEvaluation && !hasPartnerEvaluation) {
        return (
        <Badge className="bg-purple-100 text-purple-800">
          <User className="w-3 h-3 mr-1" />
          Student Evaluated
          </Badge>
        )
    } else {
        return (
        <Badge className="bg-yellow-100 text-yellow-800">
          <Clock className="w-3 h-3 mr-1" />
          Pending Evaluations
          </Badge>
        )
    }
  }

  if (selectedReview) {
    return (
      <div className="flex flex-col h-screen">
        <Header />
        <div className="flex flex-1 min-h-0">
          <Sidebar />
          <main className="flex-1 flex flex-col min-h-0 w-full bg-gray-50 p-6 overflow-auto">
            <Card className="flex-1 flex flex-col w-full h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Review Details - {selectedReview.type}
                    </CardTitle>
                    <CardDescription>
                      Submitted by {selectedReview.submittedBy} on {selectedReview.submittedDate}
                    </CardDescription>
                  </div>
                  <Button variant="outline" onClick={() => setSelectedReview(null)}>
                    Back to List
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col space-y-6 flex-1 w-full overflow-auto">
                {/* Review Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-gray-50 rounded-lg">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span className="font-medium">Student:</span>
                      <span>
                        {selectedReview.student_name || 
                         selectedReview.student?.full_name ||
                         (selectedReview.student?.first_name && selectedReview.student?.last_name ? 
                          `${selectedReview.student.first_name} ${selectedReview.student.last_name}` : null) ||
                         selectedReview.full_name ||
                         (selectedReview.first_name && selectedReview.last_name ? 
                          `${selectedReview.first_name} ${selectedReview.last_name}` : null) ||
                         selectedReview.student_id ||
                         "Unknown Student"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      <span className="font-medium">Company:</span>
                      <span>{selectedReview.company_name || selectedReview.companyName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span className="font-medium">Submitted:</span>
                      <span>{selectedReview.submittedDate}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4" />
                      <span className="font-medium">Overall Rating:</span>
                      <span>{selectedReview.overallRating}/5</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Status:</span>
                      {getStatusBadge(selectedReview.status)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Priority:</span>
                      {getPriorityBadge(selectedReview.priority)}
                    </div>
                  </div>
                </div>

                {/* Mock evaluation content */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Evaluation Content</h3>
                  <div className="p-5 border rounded-lg bg-white">
                    <p className="text-sm text-gray-600 mb-6">
                      This is a mock representation of the evaluation content. In a real implementation, this would display
                      the actual form responses, ratings, and comments.
                    </p>
                    <div className="space-y-3">
                      <div>
                        <span className="font-medium">Technical Skills:</span> 4/5
                      </div>
                      <div>
                        <span className="font-medium">Communication:</span> 5/5
                      </div>
                      <div>
                        <span className="font-medium">Problem Solving:</span> 4/5
                      </div>
                      <div>
                        <span className="font-medium">Comments:</span>
                        <p className="mt-1 text-sm">
                          "The intern demonstrated excellent technical skills and was able to contribute meaningfully to our
                          projects. They showed great initiative and were always willing to learn new technologies."
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin Review Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Admin Review</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reviewDecision">Review Decision</Label>
                      <Select value={reviewDecision} onValueChange={setReviewDecision}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select decision" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="approve">Approve</SelectItem>
                          <SelectItem value="reject">Reject</SelectItem>
                          <SelectItem value="request-revision">Request Revision</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reviewNotes">Review Notes</Label>
                      <Textarea
                        id="reviewNotes"
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Add notes about your review decision..."
                        rows={4}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-4 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => handleRequestRevision(selectedReview.id)}
                    className="text-yellow-600 border-yellow-600 hover:bg-yellow-50"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Request Revision
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleReject(selectedReview.id)}
                    className="text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                  <Button onClick={() => handleApprove(selectedReview.id)} className="bg-green-600 hover:bg-green-700">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    )
  }

  // Default view when no review is selected:
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-0 w-full bg-gray-50 p-6 overflow-auto">
          <Card className="flex-1 flex flex-col w-full h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                    Evaluation Review Interface
              </CardTitle>
              <CardDescription>
                    Review completed OJT programs and student evaluations
              </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={fetchEvaluations}
                    disabled={loading}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  <Button 
                    onClick={handleExport}
                    disabled={exporting || evaluations.length === 0}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exporting ? 'Exporting...' : 'Export CSV'}
                  </Button>
                </div>
              </div>
              {error && (
                <div className="mt-2 flex items-center text-red-600 bg-red-50 p-3 rounded-md">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex-1 flex flex-col w-full h-full overflow-auto">
              <Tabs defaultValue="all" className="flex-1 flex flex-col w-full h-full space-y-4">
                <TabsList>
                  <TabsTrigger value="all">All Evaluations</TabsTrigger>
                  <TabsTrigger value="complete">Complete</TabsTrigger>
                  <TabsTrigger value="partner-only">Partner Only</TabsTrigger>
                  <TabsTrigger value="student-only">Student Only</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="flex-1 flex flex-col overflow-auto space-y-4">
                  <div className="flex-1 flex flex-col space-y-4 overflow-auto">
                    {loading ? (
                      <div className="flex items-center justify-center py-8">
                        <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                        <span>Loading evaluations...</span>
                      </div>
                    ) : evaluations.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                        <FileText className="w-12 h-12 mb-4 opacity-50" />
                        <p>No completed OJT programs found</p>
                      </div>
                    ) : (
                      evaluations.map((evaluation) => {
                        console.log("Evaluation data for", evaluation.id, ":", {
                          student_name: evaluation.student_name,
                          student: evaluation.student,
                          student_id: evaluation.student_id,
                          full_name: evaluation.full_name,
                          first_name: evaluation.first_name,
                          last_name: evaluation.last_name
                        })
                        
                        return (
                        <div key={evaluation.id} className="border rounded-lg p-4 hover:bg-gray-100 transition-colors flex-shrink-0">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold">
                                  {evaluation.student_name || 
                                   evaluation.student?.full_name ||
                                   (evaluation.student?.first_name && evaluation.student?.last_name ? 
                                    `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                                   evaluation.full_name ||
                                   (evaluation.first_name && evaluation.last_name ? 
                                    `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                                   evaluation.student_id ||
                                   "Unknown Student"}
                                </h3>
                                <Badge variant="outline">OJT #{evaluation.id}</Badge>
                              </div>
                              <p className="text-sm text-gray-600">
                                <Building className="inline w-4 h-4 mr-1" />
                                {evaluation.company_name} - {evaluation.position}
                              </p>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span>Completed: {new Date(evaluation.completed_date).toLocaleDateString()}</span>
                                <span>Program: {evaluation.program}</span>
                                <span>Hours: {evaluation.hours_completed}/{evaluation.required_hours}</span>
                                {evaluation.partner_evaluation && (
                                  <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 fill-blue-400 text-blue-400" />
                                    <span>Partner: {evaluation.partner_evaluation.average_skills_rating}/5</span>
                                  </div>
                                )}
                                {evaluation.student_evaluation && (
                                  <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span>Student: {evaluation.student_evaluation.average_experience_rating}/5</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {getStatusBadge(evaluation.has_student_evaluation, evaluation.has_partner_evaluation)}
                              <Button variant="outline" size="sm" onClick={() => setSelectedReview(evaluation)}>
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                        )
                      })
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="complete" className="flex-1 flex flex-col overflow-auto space-y-4">
                  <div className="flex-1 flex flex-col space-y-4 overflow-auto">
                    {evaluations.filter(e => e.has_student_evaluation && e.has_partner_evaluation).map((evaluation) => (
                      <div key={evaluation.id} className="border rounded-lg p-4 hover:bg-gray-100 transition-colors flex-shrink-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {evaluation.student_name || 
                                 evaluation.student?.full_name ||
                                 (evaluation.student?.first_name && evaluation.student?.last_name ? 
                                  `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                                 evaluation.full_name ||
                                 (evaluation.first_name && evaluation.last_name ? 
                                  `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                                 evaluation.student_id ||
                                 "Unknown Student"}
                              </h3>
                              <Badge variant="outline">OJT #{evaluation.id}</Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              <Building className="inline w-4 h-4 mr-1" />
                              {evaluation.company_name} - {evaluation.position}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>Completed: {new Date(evaluation.completed_date).toLocaleDateString()}</span>
                              <span>Program: {evaluation.program}</span>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-blue-400 text-blue-400" />
                                <span>Partner: {evaluation.partner_evaluation.average_skills_rating}/5</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span>Student: {evaluation.student_evaluation.average_experience_rating}/5</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {getStatusBadge(evaluation.has_student_evaluation, evaluation.has_partner_evaluation)}
                            <Button variant="outline" size="sm" onClick={() => setSelectedReview(evaluation)}>
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="partner-only" className="flex-1 flex flex-col overflow-auto space-y-4">
                  <div className="flex-1 flex flex-col space-y-4 overflow-auto">
                    {evaluations.filter(e => e.has_partner_evaluation && !e.has_student_evaluation).map((evaluation) => (
                      <div key={evaluation.id} className="border rounded-lg p-4 hover:bg-gray-100 transition-colors flex-shrink-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {evaluation.student_name || 
                                 evaluation.student?.full_name ||
                                 (evaluation.student?.first_name && evaluation.student?.last_name ? 
                                  `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                                 evaluation.full_name ||
                                 (evaluation.first_name && evaluation.last_name ? 
                                  `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                                 evaluation.student_id ||
                                 "Unknown Student"}
                              </h3>
                              <Badge variant="outline">OJT #{evaluation.id}</Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              <Building className="inline w-4 h-4 mr-1" />
                              {evaluation.company_name} - {evaluation.position}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>Completed: {new Date(evaluation.completed_date).toLocaleDateString()}</span>
                              <span>Program: {evaluation.program}</span>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-blue-400 text-blue-400" />
                                <span>Partner: {evaluation.partner_evaluation.average_skills_rating}/5</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {getStatusBadge(evaluation.has_student_evaluation, evaluation.has_partner_evaluation)}
                            <Button variant="outline" size="sm" onClick={() => setSelectedReview(evaluation)}>
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="student-only" className="flex-1 flex flex-col overflow-auto space-y-4">
                  <div className="flex-1 flex flex-col space-y-4 overflow-auto">
                    {evaluations.filter(e => e.has_student_evaluation && !e.has_partner_evaluation).map((evaluation) => (
                      <div key={evaluation.id} className="border rounded-lg p-4 hover:bg-gray-100 transition-colors flex-shrink-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {evaluation.student_name || 
                                 evaluation.student?.full_name ||
                                 (evaluation.student?.first_name && evaluation.student?.last_name ? 
                                  `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                                 evaluation.full_name ||
                                 (evaluation.first_name && evaluation.last_name ? 
                                  `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                                 evaluation.student_id ||
                                 "Unknown Student"}
                              </h3>
                              <Badge variant="outline">OJT #{evaluation.id}</Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              <Building className="inline w-4 h-4 mr-1" />
                              {evaluation.company_name} - {evaluation.position}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>Completed: {new Date(evaluation.completed_date).toLocaleDateString()}</span>
                              <span>Program: {evaluation.program}</span>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span>Student: {evaluation.student_evaluation.average_experience_rating}/5</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {getStatusBadge(evaluation.has_student_evaluation, evaluation.has_partner_evaluation)}
                            <Button variant="outline" size="sm" onClick={() => setSelectedReview(evaluation)}>
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="pending" className="flex-1 flex flex-col overflow-auto space-y-4">
                  <div className="flex-1 flex flex-col space-y-4 overflow-auto">
                    {evaluations.filter(e => !e.has_student_evaluation && !e.has_partner_evaluation).map((evaluation) => (
                      <div key={evaluation.id} className="border rounded-lg p-4 hover:bg-gray-100 transition-colors flex-shrink-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {evaluation.student_name || 
                                 evaluation.student?.full_name ||
                                 (evaluation.student?.first_name && evaluation.student?.last_name ? 
                                  `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                                 evaluation.full_name ||
                                 (evaluation.first_name && evaluation.last_name ? 
                                  `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                                 evaluation.student_id ||
                                 "Unknown Student"}
                              </h3>
                              <Badge variant="outline">OJT #{evaluation.id}</Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              <Building className="inline w-4 h-4 mr-1" />
                              {evaluation.company_name} - {evaluation.position}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>Completed: {new Date(evaluation.completed_date).toLocaleDateString()}</span>
                              <span>Program: {evaluation.program}</span>
                              <span>Hours: {evaluation.hours_completed}/{evaluation.required_hours}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {getStatusBadge(evaluation.has_student_evaluation, evaluation.has_partner_evaluation)}
                            <Button variant="outline" size="sm" onClick={() => setSelectedReview(evaluation)}>
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>


                <TabsContent value="analytics" className="space-y-4 overflow-auto">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Completed OJTs</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                          {statistics?.total_completed_ojts || 0}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Partner Evaluations</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                          {statistics?.total_partner_evaluations || 0}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Student Evaluations</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                          {statistics?.total_student_evaluations || 0}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Average Partner Rating</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                          {statistics?.average_partner_rating ? statistics.average_partner_rating.toFixed(1) : '0.0'}/5
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Average Student Rating</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">
                          {statistics?.average_student_rating ? statistics.average_student_rating.toFixed(1) : '0.0'}/5
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {statistics?.recommendation_breakdown && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Student Recommendation Breakdown</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {Object.entries(statistics.recommendation_breakdown).map(([recommendation, count]) => (
                            <div key={recommendation} className="flex justify-between items-center">
                              <span className="capitalize">{recommendation.replace('-', ' ')}</span>
                              <Badge variant="secondary">{count}</Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
