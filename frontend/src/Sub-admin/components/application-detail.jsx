"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { DocumentViewer } from "../../components/DocumentViewer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "../components/ui/separator"
import { ArrowLeft, FileText, Download, Eye, User, GraduationCap, Building, Calendar, Star, MessageSquare, CheckCircle, XCircle, Clock } from 'lucide-react'


const getStatusColor = (status) => {
  switch (status) {
    case "pending": return "bg-yellow-100 text-yellow-800"
    case "under-review": return "bg-blue-100 text-blue-800"
    case "approved": return "bg-green-100 text-green-800"
    case "rejected": return "bg-red-100 text-red-800"
    default: return "bg-gray-100 text-gray-800"
  }
}

const getStatusText = (status) => {
  switch (status) {
    case "pending": return "Pending"
    case "under-review": return "Under Review"
    case "approved": return "Approved"
    case "rejected": return "Rejected"
    default: return status
  }
}

export function ApplicationDetail({ application, onBack, onStatusUpdate }) {
  const [reviewStatus, setReviewStatus] = useState(application.status)
  const [reviewNotes, setReviewNotes] = useState(application.application_notes || "")
  const [rating, setRating] = useState("3")
  const [showDocumentViewer, setShowDocumentViewer] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleStatusUpdate = async () => {
    if (!onStatusUpdate) {
      console.error("onStatusUpdate function not provided")
      return
    }

    setLoading(true)
    try {
      await onStatusUpdate(application.id, reviewStatus, reviewNotes)
      // Success feedback is handled in the parent component
    } catch (error) {
      console.error("Failed to update application status:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDocumentView = (document) => {
    if (document?.url) {
      window.open(document.url, '_blank', 'noopener,noreferrer')
    } else {
      alert(`${document?.name || 'Document'} is not available`)
    }
  }

  const handleDocumentDownload = async (document) => {
    if (!document?.url) {
      alert(`${document?.name || 'Document'} is not available`)
      return
    }

    try {
      const response = await fetch(document.url)
      if (!response.ok) throw new Error('Failed to download file')
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = document.name || 'document'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading document:', error)
      alert('Failed to download document')
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Applications
          </Button>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src="/placeholder.svg" alt={application.student_name} />
                <AvatarFallback>
                  {application.student_name?.split(' ').map(n => n[0]).join('') || '??'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{application.student_name}</h1>
                <p className="text-gray-600">{application.student_email}</p>
                <div className="flex items-center gap-4 mt-2">
                  <Badge className={getStatusColor(application.status)}>
                    {getStatusText(application.status)}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    Applied: {new Date(application.application_date).toLocaleDateString()}
                  </span>
                  <span className="text-sm text-gray-500">
                    Student ID: {application.student_number}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Student Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Student Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Program</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <GraduationCap className="h-4 w-4 text-gray-400" />
                          <span>{application.program}</span>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Department</Label>
                        <div className="mt-1">{application.department || 'N/A'}</div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">School</Label>
                        <div className="mt-1">{application.school_name || 'N/A'}</div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Phone</Label>
                        <div className="mt-1">{application.student_phone || 'N/A'}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Internship Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building className="h-5 w-5" />
                      Internship Application
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Position</Label>
                        <div className="mt-1 font-semibold">{application.internship?.title}</div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Company</Label>
                        <div className="mt-1">{application.internship?.company_name}</div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Location</Label>
                        <div className="mt-1">{application.internship?.location || 'N/A'}</div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Application Date</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{new Date(application.application_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Submitted Documents</CardTitle>
                        <CardDescription>
                          Review all documents submitted by the student
                        </CardDescription>
                      </div>
                      <Button 
                        onClick={() => setShowDocumentViewer(true)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View All Documents
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {application.documents && application.documents.length > 0 ? (
                        application.documents.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <FileText className="h-6 w-6 text-blue-600" />
                              <div>
                                <div className="font-medium text-sm">
                                  {doc.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {doc.size ? `${(doc.size / 1024).toFixed(1)} KB` : ''} • 
                                  {new Date(doc.uploaded_at).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDocumentView(doc)}
                                className="h-8 px-2"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDocumentDownload(doc)}
                                className="h-8 px-2"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-2 text-center py-8 text-gray-500">
                          <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                          <p>No documents submitted</p>
                        </div>
                      )}
                    </div>
                    
                    {application.documents && application.documents.length > 0 && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600">
                          <strong>Documents Summary:</strong> {application.documents_count} of {application.total_documents_required} required documents submitted
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="evaluation" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application Evaluation</CardTitle>
                    <CardDescription>
                      Provide your assessment of this application
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="rating">Overall Rating</Label>
                      <Select value={rating} onValueChange={setRating}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5 - Excellent</SelectItem>
                          <SelectItem value="4">4 - Good</SelectItem>
                          <SelectItem value="3">3 - Average</SelectItem>
                          <SelectItem value="2">2 - Below Average</SelectItem>
                          <SelectItem value="1">1 - Poor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Review Notes</Label>
                      <Textarea
                        id="notes"
                        placeholder="Enter your evaluation notes, feedback, and recommendations..."
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        className="min-h-[120px]"
                      />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Decision</Label>
                      <Select value={reviewStatus} onValueChange={setReviewStatus}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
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
                    </div>

                    <Button 
                      onClick={handleStatusUpdate} 
                      className="w-full"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        'Update Application Status'
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application History</CardTitle>
                    <CardDescription>
                      Timeline of all activities for this application
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-full bg-blue-100 p-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">Application Submitted</div>
                          <div className="text-sm text-gray-500">
                            Student submitted all required documents
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(application.appliedDate).toLocaleDateString()} at 2:30 PM
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="rounded-full bg-yellow-100 p-2">
                          <Clock className="h-4 w-4 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">Review Started</div>
                          <div className="text-sm text-gray-500">
                            Application moved to review queue
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(Date.now() - 86400000).toLocaleDateString()} at 9:15 AM
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve Application
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject Application
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Request More Info
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Star className="h-4 w-4 mr-2" />
                  Flag for Review
                </Button>
              </CardContent>
            </Card>

            {/* Application Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Application Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Documents</span>
                    <span className="font-medium">4/4 Complete</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">GPA Requirement</span>
                    <span className="font-medium text-green-600">✓ Met (3.5+)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Program Match</span>
                    <span className="font-medium text-green-600">✓ Relevant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Year Standing</span>
                    <span className="font-medium text-green-600">✓ Eligible</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
    </div>

    {/* Document Viewer Modal */}
    <DocumentViewer
      isOpen={showDocumentViewer}
      onClose={() => setShowDocumentViewer(false)}
      documents={application.documents || []}
      studentName={application.student_name}
    />
  </div>
  )
}
