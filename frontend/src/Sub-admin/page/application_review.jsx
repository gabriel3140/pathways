"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Search, FileText, User, Calendar, Filter, Loader2, AlertCircle, RefreshCw } from 'lucide-react'
import { ApplicationDetail } from "../components/application-detail"
import { getApiBase } from "@/lib/apiBase"
import { toast } from "sonner"

const getStatusColor = (status) => {
  switch (status) {
    case "pending": return "bg-yellow-100 text-yellow-800"
    case "under_review": 
    case "under-review": return "bg-blue-100 text-blue-800"
    case "accepted":
    case "approved": return "bg-green-100 text-green-800"
    case "declined":
    case "rejected": return "bg-red-100 text-red-800"
    case "interview_scheduled": return "bg-purple-100 text-purple-800"
    case "onboarding": return "bg-indigo-100 text-indigo-800"
    case "completed": return "bg-green-100 text-green-800"
    case "cancelled": return "bg-gray-100 text-gray-800"
    default: return "bg-gray-100 text-gray-800"
  }
}

const getStatusText = (status) => {
  switch (status) {
    case "pending": return "Pending"
    case "under_review":
    case "under-review": return "Under Review"
    case "accepted":
    case "approved": return "Approved"
    case "declined":
    case "rejected": return "Rejected"
    case "interview_scheduled": return "Interview Scheduled"
    case "onboarding": return "Onboarding"
    case "completed": return "Completed"
    case "cancelled": return "Cancelled"
    default: return status
  }
}

// API base URL
const API_BASE_URL = getApiBase()

export default function StudentApplicationReview() {
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [programFilter, setProgramFilter] = useState("all")
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [filterOptions, setFilterOptions] = useState({
    programs: [],
    statuses: [],
    partners: []
  })

  // Fetch applications from API
  const fetchApplications = async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      setError(null)

      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (statusFilter !== 'all') params.append('status', statusFilter)
      if (programFilter !== 'all') params.append('program', programFilter)

      const response = await fetch(`${API_BASE_URL}/monitoring/applications?${params}`)
      const data = await response.json()

      if (data.success) {
        setApplications(data.data || [])
        setFilterOptions(data.meta?.filter_options || {
          programs: [],
          statuses: [],
          partners: []
        })
      } else {
        throw new Error(data.message || 'Failed to fetch applications')
      }
    } catch (err) {
      console.error('Error fetching applications:', err)
      setError(err.message)
      toast.error('Failed to fetch applications')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Update application status
  const updateApplicationStatus = async (applicationId, status, notes = '', rejectionReason = '') => {
    try {
      const response = await fetch(`${API_BASE_URL}/monitoring/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          notes,
          rejection_reason: rejectionReason
        })
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Application status updated successfully')
        // Refresh applications list
        fetchApplications(true)
      } else {
        throw new Error(data.message || 'Failed to update application status')
      }
    } catch (err) {
      console.error('Error updating application status:', err)
      toast.error('Failed to update application status')
    }
  }

  // Initial load and when filters change
  useEffect(() => {
    fetchApplications()
  }, [searchTerm, statusFilter, programFilter])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== '') {
        fetchApplications()
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm])

  const filteredApplications = applications

  const statusCounts = {
    all: applications.length,
    pending: applications.filter(app => app.status === "pending").length,
    "under_review": applications.filter(app => app.status === "under_review").length,
    "under-review": applications.filter(app => app.status === "under_review").length,
    accepted: applications.filter(app => app.status === "accepted").length,
    approved: applications.filter(app => app.status === "accepted").length,
    declined: applications.filter(app => app.status === "declined").length,
    rejected: applications.filter(app => app.status === "declined").length,
    interview_scheduled: applications.filter(app => app.status === "interview_scheduled").length,
    onboarding: applications.filter(app => app.status === "onboarding").length,
    completed: applications.filter(app => app.status === "completed").length,
    cancelled: applications.filter(app => app.status === "cancelled").length
  }

  if (selectedApplication) {
    const application = applications.find(app => app.id === selectedApplication)
    if (application) {
      return (
        <ApplicationDetail 
          application={application} 
          onBack={() => setSelectedApplication(null)}
          onStatusUpdate={updateApplicationStatus}
        />
      )
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-grow bg-white p-6 min-h-0 overflow-auto">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Student Application Review</h1>
              <p className="mt-2 text-gray-600">Review and evaluate student internship applications</p>
            </div>

            {/* Stats Cards */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-gray-900">{statusCounts.all}</div>
                  <div className="text-sm text-gray-600">Total Applications</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</div>
                  <div className="text-sm text-gray-600">Pending</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-blue-600">{statusCounts["under_review"]}</div>
                  <div className="text-sm text-gray-600">Under Review</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-green-600">{statusCounts.accepted}</div>
                  <div className="text-sm text-gray-600">Accepted</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-red-600">{statusCounts.declined}</div>
                  <div className="text-sm text-gray-600">Declined</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-purple-600">{statusCounts.interview_scheduled}</div>
                  <div className="text-sm text-gray-600">Interview</div>
                </CardContent>
              </Card>
            </div>

            {/* Filters and Search */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Search students, emails, or programs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[140px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="under_review">Under Review</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="declined">Declined</SelectItem>
                        <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                        <SelectItem value="onboarding">Onboarding</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={programFilter} onValueChange={setProgramFilter}>
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="Program" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Programs</SelectItem>
                        {filterOptions.programs.map((program) => (
                          <SelectItem key={program} value={program}>{program}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => fetchApplications(true)}
                      disabled={refreshing}
                    >
                      {refreshing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error State */}
            {error && (
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-red-600">
                    <AlertCircle className="h-5 w-5" />
                    <div>
                      <h3 className="font-medium">Error loading applications</h3>
                      <p className="text-sm text-red-500">{error}</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => fetchApplications(true)}
                      className="ml-auto"
                    >
                      Retry
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Loading State */}
            {loading && !refreshing && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Loader2 className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-spin" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Loading applications...</h3>
                  <p className="text-gray-600">Please wait while we fetch the latest data.</p>
                </CardContent>
              </Card>
            )}

            {/* Applications List */}
            {!loading && !error && (
              <div className="grid gap-4">
                {filteredApplications.map((application) => (
                  <Card key={application.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src="/placeholder.svg" alt={application.student_name} />
                            <AvatarFallback>
                              {application.student_name?.split(' ').map(n => n[0]).join('') || '??'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-lg">{application.student_name}</h3>
                            <p className="text-gray-600">{application.student_email}</p>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                              <span>{application.program} • Student ID: {application.student_number}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="mb-2">
                            <Badge className={getStatusColor(application.status)}>
                              {getStatusText(application.status)}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-500 mb-2">
                            <div className="font-medium">{application.internship?.title}</div>
                            <div>{application.internship?.company_name}</div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
                            <Calendar className="h-3 w-3" />
                            Applied: {new Date(application.application_date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
                            <FileText className="h-3 w-3" />
                            Documents: {application.documents_count}/{application.total_documents_required}
                          </div>
                          <Button 
                            className="bg-gray-300"
                            onClick={() => setSelectedApplication(application.id)}
                            size="sm"
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            Review Application
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && filteredApplications.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
                  <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
