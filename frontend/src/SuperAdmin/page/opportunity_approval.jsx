"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, Users, FileText, CheckCircle, Clock, XCircle } from "lucide-react"
import { SubmissionForm } from "../sub_page/submission-form"
import { ReviewDashboard } from "../sub_page/review-dashboard"
import { StudentBrowser } from "../sub_page/student-browser"

// Mock data for demonstration
const mockOpportunities = [
  {
    id: 1,
    title: "Software Engineering Intern",
    company: "TechCorp Solutions",
    location: "Balintawak, Lipa City",
    type: "Full-time",
    duration: "3 months",
    status: "pending",
    submittedAt: "2024-01-15",
    description: "Join our engineering team to work on cutting-edge web applications.",
    requirements: ["Computer Science major", "JavaScript experience", "Problem-solving skills"],
  },
  {
    id: 2,
    title: "Marketing Analytics Intern",
    company: "DataDriven Inc",
    location: "SM City Lipa",
    type: "Part-time",
    duration: "6 months",
    status: "approved",
    submittedAt: "2024-01-10",
    description: "Analyze marketing campaigns and create data-driven insights.",
    requirements: ["Marketing or Analytics major", "Excel proficiency", "Communication skills"],
  },
  {
    id: 3,
    title: "UX Design Intern",
    company: "Creative Studios",
    location: "Remote",
    type: "Full-time",
    duration: "4 months",
    status: "rejected",
    submittedAt: "2024-01-08",
    description: "Design user interfaces for mobile and web applications.",
    requirements: ["Design major", "Figma experience", "Portfolio required"],
  },
]


export default function OpportunityApprovalModule() {
  const [opportunities, setOpportunities] = useState(mockOpportunities)
  const [userRole, setUserRole] = useState("admin")

  const stats = {
    total: opportunities.length,
    pending: opportunities.filter((o) => o.status === "pending").length,
    approved: opportunities.filter((o) => o.status === "approved").length,
    rejected: opportunities.filter((o) => o.status === "rejected").length,
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col bg-white overflow-auto">
          <div className="container mx-auto px-4 py-8 flex flex-col flex-1">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">
                    Opportunity Posting Approval
                  </h1>
                  <p className="text-lg text-gray-600">
                    Manage internship opportunities and ensure quality standards
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={userRole === "partner" ? "default" : "outline"}
                    onClick={() => setUserRole("partner")}
                    size="sm"
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Partner View
                  </Button>
                  <Button
                    variant={userRole === "admin" ? "default" : "outline"}
                    onClick={() => setUserRole("admin")}
                    size="sm"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Admin View
                  </Button>
                  <Button
                    variant={userRole === "student" ? "default" : "outline"}
                    onClick={() => setUserRole("student")}
                    size="sm"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Student View
                  </Button>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-white border-blue-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Total Opportunities
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-amber-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Pending Review</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-500" />
                      <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-green-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Approved</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-red-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Rejected</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-500" />
                      <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Main Content */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 flex-1 overflow-auto">
              {userRole === "partner" && (
                <div>
                  <h2 className="text-2xl font-semibold mb-4 text-gray-900">Submit New Opportunity</h2>
                  <SubmissionForm
                    onSubmit={(data) => {
                      const newOpportunity = {
                        id: opportunities.length + 1,
                        ...data,
                        status: "pending",
                        submittedAt: new Date().toISOString().split("T")[0],
                      }
                      setOpportunities([...opportunities, newOpportunity])
                    }}
                  />
                </div>
              )}

              {userRole === "admin" && (
                <div>
                  <h2 className="text-2xl font-semibold mb-4 text-gray-900">Review Dashboard</h2>
                  <ReviewDashboard
                    opportunities={opportunities}
                    onUpdateStatus={(id, status, feedback) => {
                      setOpportunities(
                        opportunities.map((opp) =>
                          opp.id === id ? { ...opp, status, feedback } : opp
                        )
                      )
                    }}
                  />
                </div>
              )}

              {userRole === "student" && (
                <div>
                  <h2 className="text-2xl font-semibold mb-4 text-gray-900">Browse Opportunities</h2>
                  <StudentBrowser opportunities={opportunities.filter((opp) => opp.status === "approved")} />
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
