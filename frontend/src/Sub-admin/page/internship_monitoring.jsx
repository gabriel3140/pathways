"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Clock, TrendingUp, Users, Star, CheckCircle } from 'lucide-react'

// Custom Progress Component
const Progress = ({ value, className = "" }) => {
  return (
    <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${className}`}>
      <div
        className="h-full bg-blue-600 transition-all duration-300 ease-in-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

// Mock data
const students = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@students.nu-lipa.edu.ph",
    company: "TechCorp Inc.",
    supervisor: "John Smith",
    startDate: "2024-01-15",
    endDate: "2024-06-15",
    progress: 75,
    status: "active",
    evaluations: [
      { id: 1, date: "2024-02-15", rating: 4.5, feedback: "Excellent progress in first month" },
      { id: 2, date: "2024-03-15", rating: 4.2, feedback: "Good technical skills development" }
    ]
  },
  {
    id: 2,
    name: "Bob Wilson",
    email: "bob@students.nu-lipa.edu.ph",
    company: "DataSoft LLC",
    supervisor: "Sarah Davis",
    startDate: "2024-02-01",
    endDate: "2024-07-01",
    progress: 60,
    status: "active",
    evaluations: [
      { id: 3, date: "2024-03-01", rating: 3.8, feedback: "Shows potential, needs more guidance" }
    ]
  },
  {
    id: 3,
    name: "Carol Brown",
    email: "carol@students.nu-lipa.edu.ph",
    company: "InnovateLab",
    supervisor: "Mike Johnson",
    startDate: "2024-01-01",
    endDate: "2024-05-31",
    progress: 95,
    status: "completed",
    evaluations: [
      { id: 4, date: "2024-02-01", rating: 4.8, feedback: "Outstanding performance" },
      { id: 5, date: "2024-03-01", rating: 4.9, feedback: "Exceptional technical abilities" },
      { id: 6, date: "2024-04-01", rating: 5.0, feedback: "Ready for full-time position" }
    ]
  }
]

export default function InternshipMonitoring() {
  const [selectedStudent, setSelectedStudent] = useState(students[0])
  const [newEvaluation, setNewEvaluation] = useState({
    rating: "",
    feedback: "",
    technicalSkills: "",
    communication: "",
    teamwork: "",
    initiative: ""
  })

  const handleEvaluationSubmit = (e) => {
    e.preventDefault()
    // In a real app, this would submit to an API
    console.log("Submitting evaluation:", newEvaluation)
    // Reset form
    setNewEvaluation({
      rating: "",
      feedback: "",
      technicalSkills: "",
      communication: "",
      teamwork: "",
      initiative: ""
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active": return "bg-green-500"
      case "completed": return "bg-blue-500"
      case "pending": return "bg-yellow-500"
      default: return "bg-gray-500"
    }
  }

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500"
    if (progress >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="flex-1 bg-gray-50 p-6 min-h-0 overflow-auto">
          <div className="w-full h-full">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Internship Performance Monitoring</h1>
              <p className="text-gray-600 mt-2">Track student progress and manage evaluations from industry partners</p>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active Interns</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {students.filter(s => s.status === "active").length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Completed</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {students.filter(s => s.status === "completed").length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Star className="h-8 w-8 text-yellow-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                      <p className="text-2xl font-bold text-gray-900">4.5</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Avg Progress</p>
                      <p className="text-2xl font-bold text-gray-900">77%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
              {/* Student List */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Students</CardTitle>
                  <CardDescription>Select a student to view details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-[calc(100vh-320px)] overflow-auto">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          selectedStudent.id === student.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() => setSelectedStudent(student)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Avatar className="bg-gray-200 h-10 w-10">
                              <AvatarImage src={`/placeholder-40x40.png?height=40&width=40&text=${student.name.split(' ').map(n => n[0]).join('')}`} />
                              <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-gray-900">{student.name}</p>
                              <p className="text-sm text-gray-600">{student.company}</p>
                            </div>
                          </div>
                          <Badge className={`${getStatusColor(student.status)} text-white`}>
                            {student.status}
                          </Badge>
                        </div>
                        <div className="mt-3">
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{student.progress}%</span>
                          </div>
                          <Progress value={student.progress} className="h-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Student Details and Evaluation Form */}
              <div className="lg:col-span-2 flex flex-col h-full">
                <Tabs defaultValue="details" className="w-full flex flex-col h-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="details">Student Details</TabsTrigger>
                    <TabsTrigger value="evaluations">Evaluations</TabsTrigger>
                    <TabsTrigger value="new-evaluation">New Evaluation</TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="space-y-6 overflow-auto flex-1">
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Avatar className="bg-gray-200 h-12 w-12">
                            <AvatarImage src={`/placeholder-icon.png?height=48&width=48&text=${selectedStudent.name.split(' ').map(n => n[0]).join('')}`} />
                            <AvatarFallback>{selectedStudent.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="text-xl font-bold">{selectedStudent.name}</h3>
                            <p className="text-gray-600">{selectedStudent.email}</p>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label className="text-sm font-medium text-gray-600">Company</Label>
                            <p className="text-lg font-semibold">{selectedStudent.company}</p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-gray-600">Supervisor</Label>
                            <p className="text-lg font-semibold">{selectedStudent.supervisor}</p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-gray-600">Start Date</Label>
                            <p className="text-lg font-semibold flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              {selectedStudent.startDate}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-gray-600">End Date</Label>
                            <p className="text-lg font-semibold flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              {selectedStudent.endDate}
                            </p>
                          </div>
                        </div>
                        <div className="mt-6">
                          <Label className="text-sm font-medium text-gray-600">Overall Progress</Label>
                          <div className="mt-2">
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                              <span>Completion</span>
                              <span>{selectedStudent.progress}%</span>
                            </div>
                            <Progress value={selectedStudent.progress} className="h-3" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="evaluations" className="space-y-4 overflow-auto flex-1">
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle>Evaluation History</CardTitle>
                        <CardDescription>
                          {selectedStudent.evaluations.length} evaluations submitted
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {selectedStudent.evaluations.map((evaluation) => (
                            <div key={evaluation.id} className="border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center space-x-2">
                                  <Clock className="h-4 w-4 text-gray-500" />
                                  <span className="text-sm text-gray-600">{evaluation.date}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  <span className="font-semibold">{evaluation.rating}</span>
                                </div>
                              </div>
                              <p className="text-gray-800">{evaluation.feedback}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="new-evaluation" className="overflow-auto flex-1">
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle>Submit New Evaluation</CardTitle>
                        <CardDescription>
                          Evaluate {selectedStudent.name}'s performance
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleEvaluationSubmit} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="rating">Overall Rating</Label>
                              <Select value={newEvaluation.rating} onValueChange={(value) => setNewEvaluation({ ...newEvaluation, rating: value })}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select rating" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  <SelectItem value="5">5 - Excellent</SelectItem>
                                  <SelectItem value="4">4 - Good</SelectItem>
                                  <SelectItem value="3">3 - Average</SelectItem>
                                  <SelectItem value="2">2 - Below Average</SelectItem>
                                  <SelectItem value="1">1 - Poor</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="technical">Technical Skills</Label>
                              <Select value={newEvaluation.technicalSkills} onValueChange={(value) => setNewEvaluation({ ...newEvaluation, technicalSkills: value })}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Rate technical skills" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  <SelectItem value="5">5 - Excellent</SelectItem>
                                  <SelectItem value="4">4 - Good</SelectItem>
                                  <SelectItem value="3">3 - Average</SelectItem>
                                  <SelectItem value="2">2 - Below Average</SelectItem>
                                  <SelectItem value="1">1 - Poor</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="communication">Communication</Label>
                              <Select value={newEvaluation.communication} onValueChange={(value) => setNewEvaluation({ ...newEvaluation, communication: value })}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Rate communication" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  <SelectItem value="5">5 - Excellent</SelectItem>
                                  <SelectItem value="4">4 - Good</SelectItem>
                                  <SelectItem value="3">3 - Average</SelectItem>
                                  <SelectItem value="2">2 - Below Average</SelectItem>
                                  <SelectItem value="1">1 - Poor</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="teamwork">Teamwork</Label>
                              <Select value={newEvaluation.teamwork} onValueChange={(value) => setNewEvaluation({ ...newEvaluation, teamwork: value })}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Rate teamwork" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  <SelectItem value="5">5 - Excellent</SelectItem>
                                  <SelectItem value="4">4 - Good</SelectItem>
                                  <SelectItem value="3">3 - Average</SelectItem>
                                  <SelectItem value="2">2 - Below Average</SelectItem>
                                  <SelectItem value="1">1 - Poor</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="feedback">Detailed Feedback</Label>
                            <Textarea
                              id="feedback"
                              placeholder="Provide detailed feedback on the student's performance..."
                              value={newEvaluation.feedback}
                              onChange={(e) => setNewEvaluation({ ...newEvaluation, feedback: e.target.value })}
                              rows={4}
                            />
                          </div>
                          <Button type="submit" className="bg-gray-200 w-full">
                            Submit Evaluation
                          </Button>
                        </form>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
