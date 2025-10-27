"use client"

import { useState } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Building2, Star, ExternalLink, Filter, Users, TrendingUp, CheckCircle } from "lucide-react"

const mockPartners = [
  {
    id: 1,
    company_name: "TechCorp Solutions",
    industry: "Information Technology",
    description: "Leading software development company specializing in educational technology solutions",
    website_url: "https://techcorp.com",
    contact_email: "partnerships@techcorp.com",
    source: "LinkedIn",
    cbf_score: 0.92,
    status: "approved",
    created_at: "2024-01-15T10:00:00Z",
  },
  {
    id: 2,
    company_name: "EduTech Innovations",
    industry: "Education Technology",
    description: "Innovative learning management systems and educational software",
    website_url: "https://edutech.com",
    contact_email: "contact@edutech.com",
    source: "JobStreet",
    cbf_score: 0.88,
    status: "pending",
    created_at: "2024-01-20T14:30:00Z",
  },
  {
    id: 3,
    company_name: "Digital Learning Hub",
    industry: "E-Learning",
    description: "Online course platform and digital learning solutions",
    website_url: "https://digitallearning.com",
    contact_email: "info@digitallearning.com",
    source: "NU_Lipa",
    cbf_score: 0.85,
    status: "approved",
    created_at: "2024-01-10T09:15:00Z",
  },
  {
    id: 4,
    company_name: "Future Skills Academy",
    industry: "Professional Training",
    description: "Corporate training and skill development programs",
    website_url: "https://futureskills.com",
    contact_email: "partnerships@futureskills.com",
    source: "CBF_Engine",
    cbf_score: 0.91,
    status: "under_review",
    created_at: "2024-01-25T16:45:00Z",
  },
  {
    id: 5,
    company_name: "InnovateLab Inc",
    industry: "Research & Development",
    description: "Technology research and innovation laboratory",
    website_url: "https://innovatelab.com",
    contact_email: "collaborate@innovatelab.com",
    source: "LinkedIn",
    cbf_score: 0.79,
    status: "pending",
    created_at: "2024-01-18T11:20:00Z",
  },
]

export default function PartnerOversightModule() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sourceFilter, setSourceFilter] = useState("all")

  const filteredPartners = mockPartners.filter((partner) => {
    const matchesSearch =
      partner.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.industry.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || partner.status === statusFilter
    const matchesSource = sourceFilter === "all" || partner.source === sourceFilter

    return matchesSearch && matchesStatus && matchesSource
  })

  const stats = {
    total: mockPartners.length,
    pending: mockPartners.filter((p) => p.status === "pending").length,
    approved: mockPartners.filter((p) => p.status === "approved").length,
    underReview: mockPartners.filter((p) => p.status === "under_review").length,
    highScore: mockPartners.filter((p) => (p.cbf_score || 0) >= 0.85).length,
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "under_review":
        return "bg-blue-100 text-blue-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSourceColor = (source) => {
    switch (source) {
      case "LinkedIn":
        return "bg-blue-100 text-blue-800"
      case "JobStreet":
        return "bg-green-100 text-green-800"
      case "NU_Lipa":
        return "bg-purple-100 text-purple-800"
      case "CBF_Engine":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-balance mb-2">Partner Recommendation & External Oversight</h1>
          <p className="text-muted-foreground text-pretty">
            Monitor and manage industry partner recommendations with read-only access for Admins and approval authority
            for Super Admins.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Partners</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <TrendingUp className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approved}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Under Review</CardTitle>
              <Filter className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.underReview}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High CBF Score</CardTitle>
              <Star className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.highScore}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Input
                  placeholder="Search partners..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by source" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                    <SelectItem value="JobStreet">JobStreet</SelectItem>
                    <SelectItem value="NU_Lipa">NU Lipa</SelectItem>
                    <SelectItem value="CBF_Engine">CBF Engine</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Partners ({filteredPartners.length})</TabsTrigger>
            <TabsTrigger value="recommendations">
              Recommendations ({filteredPartners.filter((p) => (p.cbf_score || 0) >= 0.85).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPartners.map((partner) => (
                <Card key={partner.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-semibold text-balance">{partner.company_name}</CardTitle>
                          <p className="text-sm text-muted-foreground">{partner.industry}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Badge variant="outline" className={getSourceColor(partner.source)}>
                          {partner.source}
                        </Badge>
                        <Badge variant="outline" className={getStatusColor(partner.status)}>
                          {partner.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">{partner.description}</p>

                    {partner.cbf_score && (
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-orange-500" />
                        <span className="text-sm font-medium">CBF Score:</span>
                        <Badge variant="secondary">{(partner.cbf_score * 100).toFixed(0)}%</Badge>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-2">
                        {partner.website_url && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={partner.website_url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Website
                            </a>
                          </Button>
                        )}
                        {partner.contact_email && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={`mailto:${partner.contact_email}`}>Contact</a>
                          </Button>
                        )}
                      </div>

                      {partner.status === "pending" && (
                        <div className="text-xs text-muted-foreground">Awaiting Super Admin approval</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPartners
                .filter((partner) => (partner.cbf_score || 0) >= 0.85)
                .map((partner) => (
                  <Card key={partner.id} className="hover:shadow-md transition-shadow border-primary/20">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-semibold text-balance">{partner.company_name}</CardTitle>
                            <p className="text-sm text-muted-foreground">{partner.industry}</p>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          <Star className="h-3 w-3 mr-1" />
                          {(partner.cbf_score * 100).toFixed(0)}%
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{partner.description}</p>

                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm font-medium mb-1">Recommendation Reason:</p>
                        <p className="text-sm text-muted-foreground">
                          High CBF score indicates strong alignment with university programs and strategic objectives.
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t">
                        <div className="flex items-center gap-2">
                          {partner.website_url && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={partner.website_url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                Website
                              </a>
                            </Button>
                          )}
                        </div>
                        <Badge variant="outline" className={getStatusColor(partner.status)}>
                          {partner.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        </Tabs>

        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-blue-800">
              <CheckCircle className="h-5 w-5" />
              <p className="text-sm font-medium">
                Admin Access: You have read-only access to monitor partner recommendations. Final validation and
                approval remain under Super Admin authority.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
    </div>
  )
}
