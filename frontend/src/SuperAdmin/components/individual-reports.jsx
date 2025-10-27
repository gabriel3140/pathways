"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { TrendingUp, Building2, Calendar, MapPin, Star, Clock, CheckCircle, XCircle, Eye, Download } from "lucide-react"

// Mock data for individual reports
const monthlyReportData = {
  period: "January 2024",
  totalMatches: 67,
  successRate: 88.1,
  avgMatchScore: 87.5,
  topPerformingIndustries: [
    { name: "Technology", matches: 23, successRate: 91.3 },
    { name: "Finance", matches: 18, successRate: 88.9 },
    { name: "Healthcare", matches: 12, successRate: 83.3 },
  ],
  weeklyTrends: [
    { week: "Week 1", matches: 15, success: 13 },
    { week: "Week 2", matches: 18, success: 16 },
    { week: "Week 3", matches: 16, success: 14 },
    { week: "Week 4", matches: 18, success: 16 },
  ],
}

const partnerInsights = [
  {
    id: 1,
    name: "TechCorp Inc.",
    logo: "/abstract-tech-logo.png",
    industry: "Technology",
    totalPositions: 12,
    filledPositions: 10,
    avgMatchScore: 92.3,
    successRate: 83.3,
    preferredSkills: ["React", "Python", "Machine Learning"],
    location: "San Francisco, CA",
    rating: 4.8,
  },
  {
    id: 2,
    name: "DataFlow Solutions",
    logo: "/data-company-logo.png",
    industry: "Technology",
    totalPositions: 8,
    filledPositions: 7,
    avgMatchScore: 89.1,
    successRate: 87.5,
    preferredSkills: ["SQL", "Python", "Analytics"],
    location: "New York, NY",
    rating: 4.6,
  },
  {
    id: 3,
    name: "FinanceFirst",
    logo: "/finance-company-logo.png",
    industry: "Finance",
    totalPositions: 6,
    filledPositions: 5,
    avgMatchScore: 85.7,
    successRate: 83.3,
    preferredSkills: ["Excel", "Financial Modeling", "Risk Analysis"],
    location: "Chicago, IL",
    rating: 4.4,
  },
]

const detailedMatches = [
  {
    id: 1,
    student: {
      name: "Sarah Johnson",
      avatar: "/student-avatar.png",
      major: "Computer Science",
      gpa: 3.8,
      skills: ["React", "Node.js", "Python"],
    },
    company: {
      name: "TechCorp Inc.",
      position: "Software Engineering Intern",
      department: "Frontend Development",
    },
    matchDetails: {
      overallScore: 92,
      skillMatch: 95,
      locationMatch: 88,
      cultureMatch: 90,
      compensationMatch: 85,
    },
    status: "successful",
    appliedDate: "2024-01-10",
    matchedDate: "2024-01-15",
    startDate: "2024-02-01",
  },
  {
    id: 2,
    student: {
      name: "Michael Chen",
      avatar: "/male-student-avatar.png",
      major: "Data Science",
      gpa: 3.9,
      skills: ["Python", "SQL", "Machine Learning"],
    },
    company: {
      name: "DataFlow Solutions",
      position: "Data Science Intern",
      department: "Analytics Team",
    },
    matchDetails: {
      overallScore: 88,
      skillMatch: 92,
      locationMatch: 85,
      cultureMatch: 87,
      compensationMatch: 88,
    },
    status: "pending",
    appliedDate: "2024-01-12",
    matchedDate: "2024-01-14",
    startDate: "2024-02-15",
  },
]

// Custom Progress component
const Progress = ({ value, className }) => (
  <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
    <div
      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
)

export function IndividualReports() {
  const [selectedReport, setSelectedReport] = useState("monthly")

  const getStatusIcon = (status) => {
    switch (status) {
      case "successful":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  const getStatusBadge = (status) => {
    const variants = {
      successful: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      failed: "bg-red-100 text-red-800 border-red-200",
    }

    return (
      <Badge variant="outline" className={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Report Type Selection */}
      <div className="flex items-center justify-between">
        <Tabs value={selectedReport} onValueChange={setSelectedReport} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="monthly">Monthly Summary</TabsTrigger>
            <TabsTrigger value="performance">Performance Analysis</TabsTrigger>
            <TabsTrigger value="partners">Partner Insights</TabsTrigger>
            <TabsTrigger value="detailed">Detailed Matches</TabsTrigger>
          </TabsList>

          <TabsContent value="monthly" className="space-y-6 mt-6">
            {/* Monthly Summary Report */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Monthly Summary Report
                  </CardTitle>
                  <CardDescription>Comprehensive overview for {monthlyReportData.period}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-primary">{monthlyReportData.totalMatches}</div>
                    <div className="text-sm text-muted-foreground">Total Matches</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{monthlyReportData.successRate}%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{monthlyReportData.avgMatchScore}</div>
                    <div className="text-sm text-muted-foreground">Avg Match Score</div>
                  </div>
                </div>

                {/* Weekly Trends */}
                <div>
                  <h4 className="font-semibold mb-4">Weekly Performance Trends</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={monthlyReportData.weeklyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="matches" stroke="hsl(var(--chart-1))" name="Total Matches" />
                      <Line type="monotone" dataKey="success" stroke="hsl(var(--chart-2))" name="Successful" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Top Performing Industries */}
                <div>
                  <h4 className="font-semibold mb-4">Top Performing Industries</h4>
                  <div className="space-y-3">
                    {monthlyReportData.topPerformingIndustries.map((industry, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{industry.name}</div>
                          <div className="text-sm text-muted-foreground">{industry.matches} matches</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-green-600">{industry.successRate}%</div>
                          <div className="text-xs text-muted-foreground">Success Rate</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6 mt-6">
            {/* Performance Analysis Report */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Performance Analysis Report
                </CardTitle>
                <CardDescription>Detailed analysis of matching algorithm performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold">Algorithm Performance Metrics</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Accuracy Rate</span>
                          <span>87.5%</span>
                        </div>
                        <Progress value={87.5} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Processing Speed</span>
                          <span>92.1%</span>
                        </div>
                        <Progress value={92.1} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>User Satisfaction</span>
                          <span>89.3%</span>
                        </div>
                        <Progress value={89.3} className="h-2" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-semibold">Key Performance Indicators</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm">Time to Match</span>
                        <Badge variant="outline">2.3 days avg</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm">Match Acceptance Rate</span>
                        <Badge variant="outline">84.2%</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm">Partner Satisfaction</span>
                        <Badge variant="outline">4.6/5.0</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="partners" className="space-y-6 mt-6">
            {/* Partner Insights Report */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Partner Insights Report
                </CardTitle>
                <CardDescription>Detailed analysis of industry partner performance and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {partnerInsights.map((partner) => (
                    <div key={partner.id} className="border rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={partner.logo || "/placeholder.svg"} alt={partner.name} />
                            <AvatarFallback>{partner.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-semibold">{partner.name}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline">{partner.industry}</Badge>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {partner.location}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{partner.rating}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="font-semibold">
                            {partner.filledPositions}/{partner.totalPositions}
                          </div>
                          <div className="text-xs text-muted-foreground">Positions Filled</div>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="font-semibold">{partner.avgMatchScore}</div>
                          <div className="text-xs text-muted-foreground">Avg Match Score</div>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="font-semibold">{partner.successRate}%</div>
                          <div className="text-xs text-muted-foreground">Success Rate</div>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <Progress
                            value={(partner.filledPositions / partner.totalPositions) * 100}
                            className="h-2 mb-1"
                          />
                          <div className="text-xs text-muted-foreground">Fill Rate</div>
                        </div>
                      </div>

                      <div>
                        <h5 className="font-medium mb-2">Preferred Skills</h5>
                        <div className="flex flex-wrap gap-2">
                          {partner.preferredSkills.map((skill, index) => (
                            <Badge key={index} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-6 mt-6">
            {/* Detailed Matches Report */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Detailed Match Analysis
                </CardTitle>
                <CardDescription>In-depth analysis of individual matching results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {detailedMatches.map((match) => (
                    <div key={match.id} className="border rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={match.student.avatar || "/placeholder.svg"} alt={match.student.name} />
                            <AvatarFallback>
                              {match.student.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-semibold">{match.student.name}</h4>
                            <div className="text-sm text-muted-foreground">
                              {match.student.major} • GPA: {match.student.gpa}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(match.status)}
                          {getStatusBadge(match.status)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h5 className="font-medium mb-3">Position Details</h5>
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Company:</span> {match.company.name}
                            </div>
                            <div>
                              <span className="font-medium">Position:</span> {match.company.position}
                            </div>
                            <div>
                              <span className="font-medium">Department:</span> {match.company.department}
                            </div>
                            <div>
                              <span className="font-medium">Start Date:</span> {match.startDate}
                            </div>
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium mb-3">Match Score Breakdown</h5>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm">Overall Score</span>
                              <Badge variant="outline" className="font-semibold">
                                {match.matchDetails.overallScore}%
                              </Badge>
                            </div>
                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span>Skill Match</span>
                                <span>{match.matchDetails.skillMatch}%</span>
                              </div>
                              <Progress value={match.matchDetails.skillMatch} className="h-1" />
                            </div>
                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span>Location Match</span>
                                <span>{match.matchDetails.locationMatch}%</span>
                              </div>
                              <Progress value={match.matchDetails.locationMatch} className="h-1" />
                            </div>
                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span>Culture Match</span>
                                <span>{match.matchDetails.cultureMatch}%</span>
                              </div>
                              <Progress value={match.matchDetails.cultureMatch} className="h-1" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4">
                        <h5 className="font-medium mb-2">Student Skills</h5>
                        <div className="flex flex-wrap gap-2">
                          {match.student.skills.map((skill, index) => (
                            <Badge key={index} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
