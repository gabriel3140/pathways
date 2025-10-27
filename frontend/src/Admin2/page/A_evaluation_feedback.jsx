"use client"

import { useState, useEffect } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Search, Filter, MoreHorizontal, Star, Calendar, User, Building2, Download, RefreshCw, AlertCircle } from "lucide-react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu"
import { getApiBase } from "@/lib/apiBase"

// API Configuration via helper
const API_BASE = getApiBase().replace(/\/$/, "").replace(/\/api$/, "")

// Helper function for authenticated API calls
async function fetchJSON(url, options = {}) {
    const userToken = localStorage.getItem("user_token");
    const userType = localStorage.getItem("user_type");
    
    const headers = {
        Accept: "application/json",
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
    };
    
    if (userToken && userType === "admin") {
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

export default function EvaluationFeedbackModule() {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")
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
      
      const data = await fetchJSON(`${API_BASE}/api/evaluation-review/`)
      
      if (data.success) {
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

  const filteredEvaluations = evaluations.filter(
    (evaluation) => {
      const studentName = evaluation.student_name || 
                         evaluation.student?.full_name ||
                         (evaluation.student?.first_name && evaluation.student?.last_name ? 
                          `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                         evaluation.full_name ||
                         (evaluation.first_name && evaluation.last_name ? 
                          `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                         evaluation.student_id ||
                         "Unknown Student";
      
      return studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
             evaluation.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
             evaluation.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
             evaluation.id.toString().includes(searchTerm);
    }
  )

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
      />
    ))
  }

  const getStatusBadge = (hasStudentEvaluation, hasPartnerEvaluation) => {
    if (hasStudentEvaluation && hasPartnerEvaluation) {
      return "bg-green-500/10 text-green-400 border-green-500/20"
    } else if (hasPartnerEvaluation && !hasStudentEvaluation) {
      return "bg-blue-500/10 text-blue-400 border-blue-500/20"
    } else if (hasStudentEvaluation && !hasPartnerEvaluation) {
      return "bg-purple-500/10 text-purple-400 border-purple-500/20"
    } else {
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="min-h-screen bg-background p-6 w-full">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex flex-col space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Evaluation & Feedback Module</h1>
                  <p className="text-muted-foreground mt-1">
                    Monitor completed OJT programs and student evaluations
                  </p>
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

              {/* Search and Filter Bar */}
              <div className="flex items-center space-x-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search by name, company, or student ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-card border-border"
                  />
                </div>
              </div>
              
              {error && (
                <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-md">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <Card className="bg-card border-border p-4 flex flex-col items-center justify-center">
                <CardTitle className="text-xl font-semibold">Total Completed OJTs</CardTitle>
                <p className="text-3xl font-bold text-foreground">{statistics?.total_completed_ojts || 0}</p>
              </Card>
              <Card className="bg-card border-border p-4 flex flex-col items-center justify-center">
                <CardTitle className="text-xl font-semibold">Partner Evaluations</CardTitle>
                <p className="text-3xl font-bold text-foreground">{statistics?.total_partner_evaluations || 0}</p>
              </Card>
              <Card className="bg-card border-border p-4 flex flex-col items-center justify-center">
                <CardTitle className="text-xl font-semibold">Student Evaluations</CardTitle>
                <p className="text-3xl font-bold text-foreground">{statistics?.total_student_evaluations || 0}</p>
              </Card>
              <Card className="bg-card border-border p-4 flex flex-col items-center justify-center">
                <CardTitle className="text-xl font-semibold">Average Partner Rating</CardTitle>
                <p className="text-3xl font-bold text-foreground">
                  {statistics?.average_partner_rating ? statistics.average_partner_rating.toFixed(1) : '0.0'}/5
                </p>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-card">
                <TabsTrigger value="all" className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4" />
                  <span>All Evaluations</span>
                </TabsTrigger>
                <TabsTrigger value="complete" className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Complete</span>
                </TabsTrigger>
                <TabsTrigger value="partner-only" className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Partner Only</span>
                </TabsTrigger>
                <TabsTrigger value="pending" className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Pending</span>
                </TabsTrigger>
              </TabsList>

              {/* All Evaluations Tab */}
              <TabsContent value="all" className="space-y-4">
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {loading ? (
                    <div className="col-span-full flex items-center justify-center py-8">
                      <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                      <span>Loading evaluations...</span>
                    </div>
                  ) : filteredEvaluations.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-8 text-gray-500">
                      <Building2 className="w-12 h-12 mb-4 opacity-50" />
                      <p>No evaluations found</p>
                    </div>
                  ) : (
                    filteredEvaluations.map((evaluation) => (
                    <Card key={evaluation.id} className="bg-card border-border">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div>
                                <CardTitle className="text-lg text-foreground">
                                  {evaluation.student_name || 
                                   evaluation.student?.full_name ||
                                   (evaluation.student?.first_name && evaluation.student?.last_name ? 
                                    `${evaluation.student.first_name} ${evaluation.student.last_name}` : null) ||
                                   evaluation.full_name ||
                                   (evaluation.first_name && evaluation.last_name ? 
                                    `${evaluation.first_name} ${evaluation.last_name}` : null) ||
                                   evaluation.student_id ||
                                   "Unknown Student"}
                                </CardTitle>
                                <p className="text-sm text-muted-foreground">{evaluation.company_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                              <Badge className={getStatusBadge(evaluation.has_student_evaluation, evaluation.has_partner_evaluation)}>
                                {evaluation.has_student_evaluation && evaluation.has_partner_evaluation ? 'Complete' : 
                                 evaluation.has_partner_evaluation ? 'Partner Only' :
                                 evaluation.has_student_evaluation ? 'Student Only' : 'Pending'}
                              </Badge>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-popover border-border">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Download Report</DropdownMenuItem>
                                  <DropdownMenuItem>Contact Student</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">Completed:</span>
                              <span className="text-sm text-foreground">{new Date(evaluation.completed_date).toLocaleDateString()}</span>
                            </div>
                          <div className="flex items-center space-x-2">
                              <span className="text-sm text-muted-foreground">Program:</span>
                              <span className="text-sm text-foreground">{evaluation.program}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                              <span className="text-sm text-muted-foreground">Hours:</span>
                              <span className="text-sm text-foreground">{evaluation.hours_completed}/{evaluation.required_hours}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">ID:</span>
                              <span className="text-sm text-foreground font-mono">#{evaluation.id}</span>
                          </div>
                        </div>
                          {evaluation.partner_evaluation && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground">Partner Rating:</span>
                            <div className="flex items-center space-x-1">
                                  {renderStars(evaluation.partner_evaluation.average_skills_rating)}
                                  <span className="text-sm text-foreground ml-2">{evaluation.partner_evaluation.average_skills_rating}/5</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground">Recommendation:</span>
                                <Badge variant="secondary">{evaluation.partner_evaluation.would_recommend}</Badge>
                              </div>
                            </div>
                          )}
                          {evaluation.student_evaluation && (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground">Student Rating:</span>
                                <div className="flex items-center space-x-1">
                                  {renderStars(evaluation.student_evaluation.average_experience_rating)}
                                  <span className="text-sm text-foreground ml-2">{evaluation.student_evaluation.average_experience_rating}/5</span>
                          </div>
                        </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground">Recommendation:</span>
                                <Badge variant="secondary">{evaluation.student_evaluation.would_recommend}</Badge>
                              </div>
                        </div>
                          )}
                      </CardContent>
                    </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Complete Tab */}
              <TabsContent value="complete" className="space-y-4">
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {filteredEvaluations.filter(e => e.has_student_evaluation).map((evaluation) => (
                    <Card key={evaluation.id} className="bg-card border-border">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div>
                              <CardTitle className="text-lg text-foreground">{evaluation.student_name}</CardTitle>
                              <p className="text-sm text-muted-foreground">{evaluation.company_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusBadge(evaluation.has_student_evaluation)}>Complete</Badge>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-popover border-border">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Download Report</DropdownMenuItem>
                                <DropdownMenuItem>Contact Student</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Completed:</span>
                            <span className="text-sm text-foreground">{new Date(evaluation.completed_date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">Program:</span>
                            <span className="text-sm text-foreground">{evaluation.program}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">Student Rating:</span>
                          <div className="flex items-center space-x-1">
                              {renderStars(evaluation.student_evaluation.average_experience_rating)}
                              <span className="text-sm text-foreground ml-2">{evaluation.student_evaluation.average_experience_rating}/5</span>
                          </div>
                        </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">Recommendation:</span>
                            <Badge variant="secondary">{evaluation.student_evaluation.would_recommend}</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Pending Tab */}
              <TabsContent value="pending" className="space-y-4">
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {filteredEvaluations.filter(e => !e.has_student_evaluation).map((evaluation) => (
                    <Card key={evaluation.id} className="bg-card border-border">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div>
                              <CardTitle className="text-lg text-foreground">{evaluation.student_name}</CardTitle>
                              <p className="text-sm text-muted-foreground">{evaluation.company_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusBadge(evaluation.has_student_evaluation)}>Pending</Badge>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-popover border-border">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Contact Student</DropdownMenuItem>
                                <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Completed:</span>
                            <span className="text-sm text-foreground">{new Date(evaluation.completed_date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">Program:</span>
                            <span className="text-sm text-foreground">{evaluation.program}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">Hours:</span>
                            <span className="text-sm text-foreground">{evaluation.hours_completed}/{evaluation.required_hours}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">ID:</span>
                            <span className="text-sm text-foreground font-mono">#{evaluation.id}</span>
                          </div>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-yellow-800">
                            <AlertCircle className="h-4 w-4" />
                            <span className="text-sm font-medium">Waiting for Student Evaluation</span>
                          </div>
                          <p className="text-sm text-yellow-700 mt-1">
                            Student has not yet submitted their evaluation of the company experience.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
