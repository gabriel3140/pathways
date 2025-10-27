"use client"

import { CardDescription } from "@/components/ui/card"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, Users, BookOpen, Building2, Clock } from "lucide-react"


const mockStudents = [
  {
    id: "1",
    name: "Alice Johnson",
    email: "alice.johnson@university.edu",
    studentId: "CS2021001",
    program: "Computer Science",
    year: 3,
    gpa: 3.8,
  },
  {
    id: "2",
    name: "Bob Smith",
    email: "bob.smith@university.edu",
    studentId: "MD2021002",
    program: "Medicine",
    year: 4,
    gpa: 3.6,
  },
  {
    id: "3",
    name: "Carol Davis",
    email: "carol.davis@university.edu",
    studentId: "EE2021003",
    program: "Engineering",
    year: 3,
    gpa: 3.9,
  },
]

const mockPartners = [
  {
    id: "1",
    name: "TechCorp Solutions",
    industry: "Software Development",
    contactPerson: "John Manager",
    email: "john@techcorp.com",
    phone: "(555) 123-4567",
  },
  {
    id: "2",
    name: "HealthCare Inc.",
    industry: "Healthcare",
    contactPerson: "Dr. Smith",
    email: "drsmith@healthcareinc.com",
    phone: "(555) 789-0123",
  },
  {
    id: "3",
    name: "InnovateLab",
    industry: "Research & Development",
    contactPerson: "Sarah Director",
    email: "sarah@innovatelab.com",
    phone: "(555) 987-6543",
  },
]

const mockInternships = [
  {
    id: "1",
    studentId: "1",
    partnerId: "1",
    title: "Frontend Developer Intern",
    description: "Developing React applications and improving user interfaces",
    startDate: "2024-06-01",
    endDate: "2024-08-31",
    status: "active",
    hoursCompleted: 280,
    totalHours: 400,
    field: "technology",
  },
  {
    id: "2",
    studentId: "2",
    partnerId: "2",
    title: "Clinical Research Intern",
    description: "Assisting with patient data collection and clinical trial coordination",
    startDate: "2024-07-01",
    endDate: "2024-09-30",
    status: "active",
    hoursCompleted: 150,
    totalHours: 300,
    field: "medical",
  },
  {
    id: "3",
    studentId: "3",
    partnerId: "3",
    title: "Research Assistant",
    description: "Assisting with machine learning research projects",
    startDate: "2024-05-15",
    endDate: "2024-08-15",
    status: "completed",
    hoursCompleted: 400,
    totalHours: 400,
    field: "research",
  },
]

const mockProgressReports = [
  {
    id: "1",
    internshipId: "1",
    reportDate: "2024-07-15",
    tasksCompleted: ["Implemented user authentication", "Created dashboard components"],
    skillsLearned: ["React Hooks", "TypeScript"],
    challenges: "Learning new testing frameworks",
    achievements: "Successfully deployed feature to production",
    supervisorNotes: "Excellent progress, shows initiative",
    rating: 4,
  },
  {
    id: "2",
    internshipId: "2",
    reportDate: "2024-07-01",
    tasksCompleted: ["Data preprocessing", "Model training"],
    skillsLearned: ["Python", "Statistical Analysis"],
    challenges: "Understanding complex algorithms",
    achievements: "Improved model accuracy by 15%",
    supervisorNotes: "Strong analytical skills",
    rating: 5,
  },
]

const mockPartnerFeedback = [
  {
    id: "1",
    internshipId: "1",
    partnerId: "1",
    feedbackDate: "2024-07-20",
    performanceRating: 4,
    technicalSkills: 4,
    communicationSkills: 5,
    professionalism: 5,
    comments: "Alice has been an excellent intern. She learns quickly and communicates well with the team.",
    wouldRecommend: true,
  },
  {
    id: "2",
    internshipId: "3",
    partnerId: "3",
    feedbackDate: "2024-08-15",
    performanceRating: 5,
    technicalSkills: 5,
    communicationSkills: 4,
    professionalism: 5,
    comments: "Carol exceeded expectations. Her research contributions were valuable to our project.",
    wouldRecommend: true,
  },
]


const exportToCSV = (data, filename) => {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          if (typeof value === "string" && value.includes(",")) {
            return `"${value}"`
          }
          return value
        })
        .join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const generateProgressReport = (internships, students, partners, reports) => {
  return internships.map((internship) => {
    const student = students.find((s) => s.id === internship.studentId)
    const partner = partners.find((p) => p.id === internship.partnerId)
    const report = reports.find((r) => r.internshipId === internship.id)

    return {
      "Student Name": student?.name || "Unknown",
      "Student ID": student?.studentId || "Unknown",
      "Partner Company": partner?.name || "Unknown",
      "Internship Title": internship.title,
      Field: internship.field,
      Status: internship.status,
      "Hours Completed": internship.hoursCompleted,
      "Total Hours": internship.totalHours,
      "Progress %": Math.round((internship.hoursCompleted / internship.totalHours) * 100),
      "Start Date": internship.startDate,
      "End Date": internship.endDate,
      "Latest Rating": report?.rating || "N/A",
      "Supervisor Notes": report?.supervisorNotes || "No notes available",
    }
  })
}

// Custom Progress component

const CustomProgress = ({ value, className = "" }) => {
  return (
    <div className={`w-full bg-slate-200 rounded-full overflow-hidden ${className}`}>
      <div
        className="bg-gradient-to-r from-blue-500 to-purple-600 h-full transition-all duration-300 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export default function InternshipReportingModule() {
  const [activeView, setActiveView] = useState("overview")

  const totalInternships = mockInternships.length
  const activeInternships = mockInternships.filter((i) => i.status === "active").length
  const completedInternships = mockInternships.filter((i) => i.status === "completed").length
  const averageRating =
    mockProgressReports.reduce((sum, report) => sum + report.rating, 0) /
    mockProgressReports.length

  const handleExportProgress = () => {
    const timestamp = new Date().toISOString().split("T")[0]
    const progressData = generateProgressReport(
      mockInternships,
      mockStudents,
      mockPartners,
      mockProgressReports,
    )
    exportToCSV(progressData, `internship-progress-${timestamp}.csv`)
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        {/* Add flex-1 here to fill available space */}
        <div className="flex-1 min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="bg-white border-b shadow-sm">
            <div className="container mx-auto px-6 py-8">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Internship Reports
                  </h1>
                  <p className="text-lg text-slate-600">
                    Comprehensive reporting and insights for internship programs
                  </p>
                </div>
                <Button
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg shadow-lg"
                  onClick={handleExportProgress}
                >
                  <Download className="h-5 w-5 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          </div>

          <div className="container mx-auto px-6 py-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Users className="h-8 w-8 opacity-80" />
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1">{totalInternships}</div>
                  <p className="text-blue-100">Total Internships</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Clock className="h-8 w-8 opacity-80" />
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      Rate
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1">
                    {Math.round((completedInternships / totalInternships) * 100)}%
                  </div>
                  <p className="text-green-100">Completion Rate</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <BookOpen className="h-8 w-8 opacity-80" />
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      Score
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1">{averageRating.toFixed(1)}</div>
                  <p className="text-purple-100">Average Rating</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Building2 className="h-8 w-8 opacity-80" />
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      Partners
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1">{mockPartners.length}</div>
                  <p className="text-orange-100">Partner Companies</p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="internships" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 bg-white shadow-sm border">
                <TabsTrigger value="internships" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                  <Clock className="h-4 w-4 mr-2" />
                  Active Internships
                </TabsTrigger>
                <TabsTrigger value="students" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                  <Users className="h-4 w-4 mr-2" />
                  Students
                </TabsTrigger>
              </TabsList>

              <TabsContent value="internships" className="space-y-4">
                <div className="grid gap-6">
                  {mockInternships.map((internship) => {
                    const student = mockStudents.find((s) => s.id === internship.studentId)
                    const partner = mockPartners.find((p) => p.id === internship.partnerId)
                    const progressPercent = (internship.hoursCompleted / internship.totalHours) * 100

                    return (
                      <Card key={internship.id} className="shadow-md hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <CardTitle className="text-xl text-slate-800">{internship.title}</CardTitle>
                              <CardDescription className="text-base">
                                <span className="font-medium">{student?.name}</span> • {partner?.name}
                              </CardDescription>
                              <Badge
                                variant={internship.status === "active" ? "default" : "secondary"}
                                className={internship.status === "active" ? "bg-green-500" : ""}
                              >
                                {internship.status.toUpperCase()}
                              </Badge>
                            </div>
                            <div className="text-right space-y-1">
                              <div className="text-2xl font-bold text-blue-600">{Math.round(progressPercent)}%</div>
                              <div className="text-sm text-slate-500">Complete</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <CustomProgress value={progressPercent} className="h-3" />
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-slate-500">Hours:</span> {internship.hoursCompleted}/{internship.totalHours}
                            </div>
                            <div>
                              <span className="text-slate-500">Field:</span> {internship.field}
                            </div>
                            <div>
                              <span className="text-slate-500">Start:</span> {new Date(internship.startDate).toLocaleDateString()}
                            </div>
                            <div>
                              <span className="text-slate-500">End:</span> {new Date(internship.endDate).toLocaleDateString()}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </TabsContent>

              <TabsContent value="students" className="space-y-4">
                <div className="grid gap-6">
                  {mockStudents.map((student) => {
                    const studentInternships = mockInternships.filter((i) => i.studentId === student.id)
                    const activeInternship = studentInternships.find((i) => i.status === "active")

                    return (
                      <Card key={student.id} className="shadow-md">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-lg">{student.name}</CardTitle>
                              <CardDescription>
                                {student.program} • Year {student.year} • GPA: {student.gpa}
                              </CardDescription>
                            </div>
                            <Badge variant={activeInternship ? "default" : "secondary"}>
                              {activeInternship ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </CardHeader>
                        {activeInternship && (
                          <CardContent>
                            <div className="space-y-2">
                              <p className="font-medium">{activeInternship.title}</p>
                              <CustomProgress
                                value={(activeInternship.hoursCompleted / activeInternship.totalHours) * 100}
                                className="h-2"
                              />
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    )
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
