"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { CheckCircle, XCircle, Clock, Eye } from "lucide-react"

export function ReviewDashboard({ opportunities, onUpdateStatus }) {
  const [selectedOpportunity, setSelectedOpportunity] = useState(null)
  const [feedback, setFeedback] = useState("")
  const [activeTab, setActiveTab] = useState("pending")

  const handleApprove = (opportunity) => {
    onUpdateStatus(opportunity.id, "approved", feedback)
    alert(`Opportunity Approved: ${opportunity.title} at ${opportunity.company} has been approved.`)
    setFeedback("")
    setSelectedOpportunity(null)
  }

  const handleReject = (opportunity) => {
    if (!feedback.trim()) {
      alert("Feedback Required: Please provide feedback when rejecting an opportunity.")
      return
    }

    onUpdateStatus(opportunity.id, "rejected", feedback)
    alert(`Opportunity Rejected: ${opportunity.title} at ${opportunity.company} has been rejected.`)
    setFeedback("")
    setSelectedOpportunity(null)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />
      case "approved":
        return <CheckCircle className="w-4 h-4" />
      case "rejected":
        return <XCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  const filteredOpportunities = opportunities.filter((opp) => {
    if (activeTab === "all") return true
    return opp.status === activeTab
  })

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">
            Pending ({opportunities.filter((o) => o.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({opportunities.filter((o) => o.status === "approved").length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({opportunities.filter((o) => o.status === "rejected").length})
          </TabsTrigger>
          <TabsTrigger value="all">All ({opportunities.length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredOpportunities.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No opportunities found in this category.</p>
              </CardContent>
            </Card>
          ) : (
            filteredOpportunities.map((opportunity) => (
              <Card key={opportunity.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg text-blue-700 dark:text-blue-300">{opportunity.title}</CardTitle>
                      <CardDescription className="text-base font-medium">
                        {opportunity.company} • {opportunity.location}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(opportunity.status)}>
                      {getStatusIcon(opportunity.status)}
                      <span className="ml-1 capitalize">{opportunity.status}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Duration:</span>
                      <p>{opportunity.duration}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Submitted:</span>
                      <p>{new Date(opportunity.submittedAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-2">{opportunity.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {opportunity.requirements.slice(0, 3).map((req, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {req}
                        </Badge>
                      ))}
                      {opportunity.requirements.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{opportunity.requirements.length - 3} more
                        </Badge>
                      )}
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedOpportunity(opportunity)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Review
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-white max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="text-xl text-blue-700 dark:text-blue-300">
                            {opportunity.title}
                          </DialogTitle>
                          <DialogDescription className="text-base">
                            {opportunity.company} • {opportunity.location}
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6">
                          <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                            <div>
                              <Label className="text-sm font-medium">Duration</Label>
                              <p>{opportunity.duration}</p>
                            </div>
                            <div>
                              <Label className="text-sm font-medium">Compensation</Label>
                              <p>{opportunity.compensation || "Not specified"}</p>
                            </div>
                            <div>
                              <Label className="text-sm font-medium">Status</Label>
                              <Badge className={getStatusColor(opportunity.status)}>
                                {getStatusIcon(opportunity.status)}
                                <span className="ml-1 capitalize">{opportunity.status}</span>
                              </Badge>
                            </div>
                          </div>

                          <div>
                            <Label className="text-sm font-medium">Description</Label>
                            <p className="mt-1 text-gray-700 dark:text-gray-300">{opportunity.description}</p>
                          </div>

                          <div>
                            <Label className="text-sm font-medium">Requirements</Label>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {opportunity.requirements.map((req, index) => (
                                <Badge key={index} variant="outline">
                                  {req}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {opportunity.status === "pending" && (
                            <div className="space-y-4 border-t pt-4">
                              <div>
                                <Label htmlFor="feedback">Review Feedback</Label>
                                <Textarea
                                  id="feedback"
                                  value={feedback}
                                  onChange={(e) => setFeedback(e.target.value)}
                                  placeholder="Provide feedback for this opportunity..."
                                  rows={3}
                                />
                              </div>

                              <div className="flex justify-end gap-3">
                                <Button variant="destructive" className="bg-red-600 hover:bg-red-700" onClick={() => handleReject(opportunity)}>
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Reject
                                </Button>
                                <Button
                                  onClick={() => handleApprove(opportunity)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Approve
                                </Button>
                              </div>
                            </div>
                          )}

                          {opportunity.feedback && (
                            <div className="border-t pt-4">
                              <Label className="text-sm font-medium">Admin Feedback</Label>
                              <div className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                                <p className="text-gray-700 dark:text-gray-300">{opportunity.feedback}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
