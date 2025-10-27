"use client"

import { useState } from "react"
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, FileText, Download, Eye, Filter, Users, GraduationCap } from "lucide-react"

// Mock college student data
const students = [
  {
    id: 1,
    name: "Gabriel Yamsuan",
    email: "yamsuan@students.nu-lipa.edu.ph",
    studentId: "COL001",
    course: "Information Technology",
    yearLevel: "4th Year",
    avatar: "/placeholder.svg?height=40&width=40",
    files: {
      resume: {
        name: "Gabriel_Resume.pdf",
        uploadDate: "2024-01-15",
        status: "approved",
        size: "245 KB",
      },
      letterOfIntent: {
        name: "Gabriel_Internship_Application_Letter.pdf",
        uploadDate: "2024-01-20",
        status: "pending",
        size: "180 KB",
      },
    },
    gwa: 92.5,
    status: "active",
  },
  {
    id: 2,
    name: "Juan Dela Cruz",
    email: "juan.delacruz@school.edu.ph",
    studentId: "COL002",
    course: "Business Administration",
    yearLevel: "2nd Year",
    avatar: "/placeholder.svg?height=40&width=40",
    files: {
      resume: {
        name: "Juan_DelaCruz_Resume.pdf",
        uploadDate: "2024-01-18",
        status: "approved",
        size: "320 KB",
      },
      letterOfIntent: null,
    },
    gwa: 88.3,
    status: "active",
  },
  {
    id: 4,
    name: "Carlos Mendoza",
    email: "carlos.mendoza@school.edu.ph",
    studentId: "COL004",
    course: "Information Technology",
    yearLevel: "4th Year",
    avatar: "/placeholder.svg?height=40&width=40",
    files: {
      resume: {
        name: "Carlos_Mendoza_Resume.pdf",
        uploadDate: "2024-01-25",
        status: "pending",
        size: "280 KB",
      },
      letterOfIntent: {
        name: "Carlos_Mendoza_Internship_Application_Letter.pdf",
        uploadDate: "2024-01-25",
        status: "approved",
        size: "200 KB",
      },
    },
    gwa: 90.8,
    status: "active",
  },
  {
    id: 6,
    name: "Axle Troy S. Antonio",
    email: "antonioas@student.nu-lipa.edu.ph",
    studentId: "2022-181630",
    course: "Information Technology",
    yearLevel: "4th year",
    avatar: "/marymediatrix.jpg?height=40&width=40",
    files: {
      resume: {
        name: "Miguel_Torres_Resume.pdf",
        uploadDate: "2024-02-01",
        status: "pending",
        size: "210 KB",
      },
      letterOfIntent: null,
    },
    gwa: 89.5,
    status: "active",
  },
  {
    id: 7,
    name: "Isabella Cruz",
    email: "isabella.cruz@school.edu.ph",
    studentId: "COL007",
    course: "Business Administration",
    yearLevel: "3rd Year",
    avatar: "/placeholder.svg?height=40&width=40",
    files: {
      resume: {
        name: "Isabella_Cruz_Resume.pdf",
        uploadDate: "2024-02-03",
        status: "approved",
        size: "195 KB",
      },
      letterOfIntent: {
        name: "Isabella_Cruz_Scholarship_Application_Letter.pdf",
        uploadDate: "2024-02-05",
        status: "pending",
        size: "165 KB",
      },
    },
    gwa: 91.7,
    status: "active",
  },
  {
    id: 8,
    name: "Rafael Santos",
    email: "rafael.santos@school.edu.ph",
    studentId: "COL008",
    course: "Psychology",
    yearLevel: "2nd Year",
    avatar: "/placeholder.svg?height=40&width=40",
    files: {
      resume: null,
      letterOfIntent: {
        name: "Rafael_Santos_Internship_Application_Letter.pdf",
        uploadDate: "2024-02-07",
        status: "rejected",
        size: "150 KB",
      },
    },
    gwa: 87.2,
    status: "active",
  },
]

export default function StudentMonitoringPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCourse, setFilterCourse] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedStudent, setSelectedStudent] = useState(null)

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCourse = filterCourse === "all" || student.course === filterCourse
    const matchesStatus = filterStatus === "all" || student.status === filterStatus

    return matchesSearch && matchesCourse && matchesStatus
  })

  const getStatusBadge = (status) => {
    const variants = {
      approved: "default",
      pending: "secondary",
      rejected: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  const FileViewer = ({ file, type }) => {
    if (!file) return <div className="text-muted-foreground">No file uploaded</div>

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-green-500" />
            <div>
              <p className="font-medium">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                Uploaded: {file.uploadDate} • Size: {file.size}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(file.status)}
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* PDF Viewer Placeholder */}
        <div className="border rounded-lg p-8 bg-muted/50 text-center">
          <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">PDF Preview</p>
          <p className="text-sm text-muted-foreground mt-2">{file.name}</p>
          <Button className="mt-4 border-blue-600 text-blue-600 hover:bg-blue-50" variant="outline">
            <Eye className="h-4 w-4 mr-2" />
            Open in Full Screen
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">College Student Monitoring</h1>
              <p className="text-muted-foreground">
                Monitor college student document submissions and internship application progress
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-2">
                <Users className="h-4 w-4" />
                {filteredStudents.length} Students
              </Badge>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{students.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resumes Submitted</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{students.filter((s) => s.files.resume).length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Letters Submitted</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{students.filter((s) => s.files.letterOfIntent).length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                <Filter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {students.reduce((acc, s) => {
                    const pendingFiles = [s.files.resume, s.files.letterOfIntent].filter(
                      (f) => f && f.status === "pending",
                    ).length
                    return acc + pendingFiles
                  }, 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search students..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={filterCourse} onValueChange={setFilterCourse}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Filter by course" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all">All Courses</SelectItem>
                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                    <SelectItem value="Business Administration">Business Administration</SelectItem>
                    <SelectItem value="Information Technology">Information Technology</SelectItem>
                    <SelectItem value="Psychology">Psychology</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Students List */}
          <div className="grid gap-4">
            {filteredStudents.map((student) => (
              <Card key={student.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="bg-gray-200">
                        <AvatarImage src={student.avatar || "/placeholder.svg"} alt={student.name} />
                        <AvatarFallback>
                          {student.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{student.name}</h3>
                        <p className="text-sm text-muted-foreground">{student.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{student.studentId}</Badge>
                          <Badge variant="secondary">{student.course}</Badge>
                          <Badge>{student.yearLevel}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex gap-2 mt-2">
                          <div className="text-xs">
                            Resume:{" "}
                            {student.files.resume ? (
                              getStatusBadge(student.files.resume.status)
                            ) : (
                              <Badge variant="outline">Not submitted</Badge>
                            )}
                          </div>
                          <div className="text-xs">
                            Letter:{" "}
                            {student.files.letterOfIntent ? (
                              getStatusBadge(student.files.letterOfIntent.status)
                            ) : (
                              <Badge variant="outline">Not submitted</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button onClick={() => setSelectedStudent(student)} className="bg-blue-600 hover:bg-blue-700">
                            <Eye className="h-4 w-4 mr-2" />
                            View Files
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle >Student Files - {student.name}</DialogTitle>
                            <DialogDescription>
                              View and manage student document submissions for internships and scholarships
                            </DialogDescription>
                          </DialogHeader>

                          <Tabs defaultValue="resume" className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                              <TabsTrigger value="resume">Resume</TabsTrigger>
                              <TabsTrigger value="letter">Letter of Intent</TabsTrigger>
                            </TabsList>
                            <TabsContent value="resume" className="space-y-4">
                              <FileViewer file={student.files.resume} type="resume" />
                            </TabsContent>
                            <TabsContent value="letter" className="space-y-4">
                              <FileViewer file={student.files.letterOfIntent} type="letter" />
                            </TabsContent>
                          </Tabs>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredStudents.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No students found</h3>
                <p className="text-muted-foreground">Try adjusting your search criteria or filters</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
