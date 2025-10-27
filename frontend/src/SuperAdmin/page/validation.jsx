"use client"

import React from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import {FileText,Users,CheckCircle,Clock,AlertTriangle,TrendingUp,TrendingDown,Download,Eye,Search,XCircle,Filter,} from "lucide-react"

// Mock programs data
const mockPrograms = [
  { id: "all", name: "All Programs", code: "ALL" },
  { id: "IT", name: "Information Technology", code: "IT" },
  { id: "CS", name: "Computer Science", code: "CS" },
  { id: "ARCH", name: "Architecture", code: "ARCH" },
  { id: "CE", name: "Civil Engineering", code: "CE" },
  { id: "NURS", name: "Nursing", code: "NURS" },
  { id: "MT", name: "Medical Technology", code: "MT" },
  { id: "PSYC", name: "Psychology", code: "PSYC" },
  { id: "ACCT", name: "Accountancy", code: "ACCT" },
  { id: "FM", name: "Financial Management", code: "FM" },
  { id: "MM", name: "Marketing Management", code: "MM" },
  { id: "TOUR", name: "Tourism", code: "TOUR" },
]

// Mock statistics
const mockStats = {
  total_students: 156,
  total_documents: 624,
  pending_validations: 23,
  pending_endorsements: 18,
  compliance_rate: 87.5,
  overdue_documents: 12,
}

// Mock documents data
const mockDocuments = [
  {
    id: 1,
    student_name: "Emma Thompson",
    student_id: "IT2024001",
    program: "IT",
    document_type: "Resume",
    submission_date: "2024-02-15",
    validation_status: "approved",
    endorsement_status: "endorsed",
    validator: "Sarah Johnson",
    endorser: "Sarah Johnson",
    validation_date: "2024-02-16",
    endorsement_date: "2024-02-16",
    file_name: "emma_thompson_resume.pdf",
    file_size: 2048576,
  },
  {
    id: 2,
    student_name: "James Wilson",
    student_id: "CS2024002",
    program: "CS",
    document_type: "Letter of Intent",
    submission_date: "2024-02-20",
    validation_status: "needs_revision",
    endorsement_status: "pending",
    validator: "Sarah Johnson",
    validation_date: "2024-02-21",
    validation_notes:
      "Please revise the career objectives section to be more specific about your goals in computer science.",
    file_name: "james_wilson_letter_of_intent.pdf",
    file_size: 1536000,
  },
  {
    id: 3,
    student_name: "Sofia Garcia",
    student_id: "ARCH2024003",
    program: "ARCH",
    document_type: "Academic Transcript",
    submission_date: "2024-02-18",
    validation_status: "pending",
    endorsement_status: "pending",
    file_name: "sofia_garcia_transcript.pdf",
    file_size: 3072000,
  },
  {
    id: 4,
    student_name: "Ryan Brown",
    student_id: "CE2024004",
    program: "CE",
    document_type: "Reference Letters",
    submission_date: "2024-02-22",
    validation_status: "approved",
    endorsement_status: "endorsed",
    validator: "Sarah Johnson",
    endorser: "Sarah Johnson",
    validation_date: "2024-02-23",
    endorsement_date: "2024-02-23",
    file_name: "ryan_brown_references.pdf",
    file_size: 4096000,
  },
  {
    id: 5,
    student_name: "Ashley Davis",
    student_id: "NURS2024005",
    program: "NURS",
    document_type: "Resume",
    submission_date: "2024-03-01",
    validation_status: "approved",
    endorsement_status: "pending",
    validator: "Michael Chen",
    validation_date: "2024-03-02",
    file_name: "ashley_davis_resume.pdf",
    file_size: 1792000,
  },
  {
    id: 6,
    student_name: "Marcus Johnson",
    student_id: "MT2024006",
    program: "MT",
    document_type: "Resume",
    submission_date: "2024-02-25",
    validation_status: "rejected",
    endorsement_status: "not_endorsed",
    validator: "Sarah Johnson",
    endorser: "Sarah Johnson",
    validation_date: "2024-02-26",
    endorsement_date: "2024-02-26",
    validation_notes: "Resume does not meet formatting requirements. Please use the standard template provided.",
    file_name: "marcus_johnson_resume.pdf",
    file_size: 1024000,
  },
  {
    id: 7,
    student_name: "Isabella Martinez",
    student_id: "PSYC2024007",
    program: "PSYC",
    document_type: "Academic Transcript",
    submission_date: "2024-02-28",
    validation_status: "approved",
    endorsement_status: "endorsed",
    validator: "Michael Chen",
    endorser: "Michael Chen",
    validation_date: "2024-03-01",
    endorsement_date: "2024-03-01",
    file_name: "isabella_martinez_transcript.pdf",
    file_size: 2560000,
  },
  {
    id: 8,
    student_name: "Tyler Anderson",
    student_id: "ACCT2024008",
    program: "ACCT",
    document_type: "Post-Internship Report",
    submission_date: "2024-03-05",
    validation_status: "pending",
    endorsement_status: "pending",
    file_name: "tyler_anderson_report.pdf",
    file_size: 5120000,
  },
  {
    id: 9,
    student_name: "Maria Santos",
    student_id: "FM2024009",
    program: "FM",
    document_type: "Letter of Intent",
    submission_date: "2024-03-08",
    validation_status: "approved",
    endorsement_status: "endorsed",
    validator: "Dr. Patricia Lee",
    endorser: "Dr. Patricia Lee",
    validation_date: "2024-03-09",
    endorsement_date: "2024-03-09",
    file_name: "maria_santos_letter.pdf",
    file_size: 1800000,
  },
]

// Mock recent activity data
const mockRecentActivity = [
  {
    id: 1,
    student: "Emma Thompson",
    program: "IT",
    document: "Post-Internship Report",
    action: "Submitted",
    timestamp: "2 hours ago",
    status: "pending",
  },
  {
    id: 2,
    student: "James Wilson",
    program: "CS",
    document: "Letter of Intent",
    action: "Needs Revision",
    timestamp: "4 hours ago",
    status: "needs_revision",
  },
  {
    id: 3,
    student: "Sofia Garcia",
    program: "ARCH",
    document: "Resume",
    action: "Endorsed",
    timestamp: "6 hours ago",
    status: "endorsed",
  },
  {
    id: 4,
    student: "David Kim",
    program: "MM",
    document: "Resume",
    action: "Needs Revision",
    timestamp: "1 day ago",
    status: "needs_revision",
  },
]

// Mock compliance data for reporting
const mockProgramComplianceData = [
  {
    program: "IT",
    program_name: "Information Technology",
    total_students: 28,
    compliance_rate: 89.5,
    pending_validations: 4,
    overdue_documents: 2,
    trend: "up",
  },
  {
    program: "CS",
    program_name: "Computer Science",
    total_students: 32,
    compliance_rate: 92.1,
    pending_validations: 3,
    overdue_documents: 1,
    trend: "up",
  },
  {
    program: "ARCH",
    program_name: "Architecture",
    total_students: 24,
    compliance_rate: 85.2,
    pending_validations: 6,
    overdue_documents: 3,
    trend: "down",
  },
  {
    program: "CE",
    program_name: "Civil Engineering",
    total_students: 30,
    compliance_rate: 88.7,
    pending_validations: 5,
    overdue_documents: 2,
    trend: "up",
  },
  {
    program: "NURS",
    program_name: "Nursing",
    total_students: 35,
    compliance_rate: 94.8,
    pending_validations: 2,
    overdue_documents: 0,
    trend: "up",
  },
  {
    program: "MT",
    program_name: "Medical Technology",
    total_students: 22,
    compliance_rate: 78.3,
    pending_validations: 8,
    overdue_documents: 4,
    trend: "down",
  },
  {
    program: "PSYC",
    program_name: "Psychology",
    total_students: 26,
    compliance_rate: 91.2,
    pending_validations: 3,
    overdue_documents: 1,
    trend: "up",
  },
  {
    program: "ACCT",
    program_name: "Accountancy",
    total_students: 29,
    compliance_rate: 87.4,
    pending_validations: 5,
    overdue_documents: 2,
    trend: "stable",
  },
  {
    program: "FM",
    program_name: "Financial Management",
    total_students: 25,
    compliance_rate: 90.6,
    pending_validations: 3,
    overdue_documents: 1,
    trend: "up",
  },
  {
    program: "MM",
    program_name: "Marketing Management",
    total_students: 27,
    compliance_rate: 86.8,
    pending_validations: 4,
    overdue_documents: 2,
    trend: "stable",
  },
  {
    program: "TOUR",
    program_name: "Tourism",
    total_students: 20,
    compliance_rate: 93.5,
    pending_validations: 2,
    overdue_documents: 0,
    trend: "up",
  },
]

// Component definitions
function ProgramFilter({ selectedProgram, onProgramChange }) {
  return (
    <div className="flex items-center gap-2">
      <Filter className="h-4 w-4 text-muted-foreground" />
      <Select value={selectedProgram} onValueChange={onProgramChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Filter by program" />
        </SelectTrigger>
        <SelectContent className="bg-white">
          {mockPrograms.map((program) => (
            <SelectItem key={program.id} value={program.id}>
              <div className="flex items-center gap-2">
                <span className="font-medium">{program.code}</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm">{program.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function DocumentStatusOverview({ selectedProgram }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const statusColors = {
    pending: "secondary",
    approved: "default",
    rejected: "destructive",
    needs_revision: "destructive",
    endorsed: "default",
    not_endorsed: "destructive",
  }

  const statusIcons = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle,
    needs_revision: AlertTriangle,
    endorsed: CheckCircle,
    not_endorsed: XCircle,
  }

  // Filter documents based on program, search term, and status
  const filteredDocuments = mockDocuments.filter((doc) => {
    const matchesProgram = selectedProgram === "all" || doc.program === selectedProgram
    const searchLower = searchTerm.toLowerCase()
    const matchesSearch =
      doc.student_name.toLowerCase().includes(searchLower) ||
      doc.student_id.toLowerCase().includes(searchLower) ||
      doc.document_type.toLowerCase().includes(searchLower)
    const matchesStatus =
      statusFilter === "all" || doc.validation_status === statusFilter || doc.endorsement_status === statusFilter

    return matchesProgram && matchesSearch && matchesStatus
  })

  const getStatusBadge = (status, type) => {
    const Icon = statusIcons[status]
    // Apply text-black for rejected, needs_revision, and not_endorsed
    const isBlackTextStatus = status === "needs_revision" || status === "rejected" || status === "not_endorsed"

    return (
      <Badge
        variant={statusColors[status]}
        className={`flex items-center gap-1 ${isBlackTextStatus ? "text-black" : ""}`}
      >
        <Icon className="h-3 w-3" />
        {status.replace("_", " ")}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Documents</p>
                <p className="text-2xl font-bold">{filteredDocuments.length}</p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Validation</p>
                <p className="text-2xl font-bold text-orange-600">
                  {filteredDocuments.filter((d) => d.validation_status === "pending").length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Needs Revision</p>
                <p className="text-2xl font-bold text-destructive">
                  {filteredDocuments.filter((d) => d.validation_status === "needs_revision").length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fully Endorsed</p>
                <p className="text-2xl font-bold text-primary">
                  {filteredDocuments.filter((d) => d.endorsement_status === "endorsed").length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Document Table */}
      <Card>
        <CardHeader>
          <CardTitle>Document Status Details</CardTitle>
          <CardDescription>
            Comprehensive view of all student document submissions and their validation/endorsement status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students or documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="needs_revision">Needs Revision</SelectItem>
                <SelectItem value="endorsed">Endorsed</SelectItem>
                <SelectItem value="not_endorsed">Not Endorsed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Validation Status</TableHead>
                  <TableHead>Endorsement Status</TableHead>
                  <TableHead>Validator</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{doc.student_name}</p>
                        <p className="text-sm text-muted-foreground">{doc.student_id}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{doc.program}</Badge>
                    </TableCell>
                    <TableCell>{doc.document_type}</TableCell>
                    <TableCell>{new Date(doc.submission_date).toLocaleDateString()}</TableCell>
                    <TableCell>{getStatusBadge(doc.validation_status, "validation")}</TableCell>
                    <TableCell>{getStatusBadge(doc.endorsement_status, "endorsement")}</TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{doc.validator || "Unassigned"}</span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredDocuments.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No documents found matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function ComplianceReporting({ selectedProgram }) {
  // Mock document type compliance data
  const documentTypeComplianceData = [
    { document_type: "Resume", submitted: 142, validated: 128, endorsed: 115, required: 156 },
    { document_type: "Letter of Intent", submitted: 138, validated: 125, endorsed: 118, required: 156 },
    { document_type: "Academic Transcript", submitted: 151, validated: 148, endorsed: 145, required: 156 },
    { document_type: "Post-Internship Report", submitted: 89, validated: 76, endorsed: 68, required: 156 },
    { document_type: "Supervisor Evaluation", submitted: 92, validated: 81, endorsed: 74, required: 156 },
    { document_type: "Reflection Essay", submitted: 85, validated: 72, endorsed: 65, required: 156 },
  ]

  const complianceChartData = mockProgramComplianceData.map((program) => ({
    name: program.program,
    compliance: program.compliance_rate,
    pending: (program.pending_validations / program.total_students) * 100,
  }))

  const statusDistributionData = [
    { name: "Fully Compliant", value: 68, color: "#059669" },
    { name: "Pending Review", value: 23, color: "#f59e0b" },
    { name: "Needs Attention", value: 12, color: "#ef4444" },
  ]

  const filteredProgramData =
    selectedProgram === "all"
      ? mockProgramComplianceData
      : mockProgramComplianceData.filter((p) => p.program === selectedProgram)

  const overallCompliance = mockProgramComplianceData.reduce(
    (acc, program) => ({
      total_students: acc.total_students + program.total_students,
      compliant_students: acc.compliant_students + Math.round((program.compliance_rate / 100) * program.total_students),
    }),
    { total_students: 0, compliant_students: 0 },
  )

  const overallComplianceRate = (overallCompliance.compliant_students / overallCompliance.total_students) * 100

  return (
    <div className="space-y-6">
      {/* Overall Compliance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Overall Compliance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl font-bold text-primary">{overallComplianceRate.toFixed(1)}%</span>
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <Progress value={overallComplianceRate} className="mb-2" />
            <p className="text-sm text-muted-foreground">
              {overallCompliance.compliant_students} of {overallCompliance.total_students} students compliant
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Critical Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl font-bold text-destructive">
                {mockProgramComplianceData.reduce((acc, p) => acc + p.overdue_documents, 0)}
              </span>
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground">Overdue documents requiring immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Pending Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl font-bold text-orange-600">
                {mockProgramComplianceData.reduce((acc, p) => acc + p.pending_validations, 0)}
              </span>
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <p className="text-sm text-muted-foreground">Documents awaiting admin validation</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance by Program Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance Rate by Program</CardTitle>
            <CardDescription>Comparison of document compliance across all programs</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={complianceChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="compliance" fill="#059669" name="Compliance Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Student Status Distribution</CardTitle>
            <CardDescription>Overall distribution of student compliance status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Program-wise Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Program Compliance Details</CardTitle>
          <CardDescription>Detailed breakdown of compliance metrics by program</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Program</TableHead>
                <TableHead>Total Students</TableHead>
                <TableHead>Compliance Rate</TableHead>
                <TableHead>Pending Validations</TableHead>
                <TableHead>Overdue Documents</TableHead>
                <TableHead>Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProgramData.map((program) => (
                <TableRow key={program.program}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{program.program}</p>
                      <p className="text-sm text-muted-foreground">{program.program_name}</p>
                    </div>
                  </TableCell>
                  <TableCell>{program.total_students}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={program.compliance_rate} className="w-16" />
                      <span className="text-sm font-medium">{program.compliance_rate}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={program.pending_validations > 5 ? "destructive" : "secondary"}>
                      {program.pending_validations}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={program.overdue_documents > 0 ? "destructive" : "default"}>
                      {program.overdue_documents}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {program.trend === "up" ? (
                      <TrendingUp className="h-4 w-4 text-primary" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Document Type Compliance */}
      <Card>
        <CardHeader>
          <CardTitle>Document Type Compliance</CardTitle>
          <CardDescription>Submission and validation rates by document type</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document Type</TableHead>
                <TableHead>Required</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Validated</TableHead>
                <TableHead>Endorsed</TableHead>
                <TableHead>Completion Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documentTypeComplianceData.map((doc) => {
                const completionRate = (doc.endorsed / doc.required) * 100
                return (
                  <TableRow key={doc.document_type}>
                    <TableCell className="font-medium">{doc.document_type}</TableCell>
                    <TableCell>{doc.required}</TableCell>
                    <TableCell>{doc.submitted}</TableCell>
                    <TableCell>{doc.validated}</TableCell>
                    <TableCell>{doc.endorsed}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={completionRate} className="w-16" />
                        <span className="text-sm font-medium">{completionRate.toFixed(1)}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

// Main Dashboard Component
export default function SuperAdminDashboard() {
  const [selectedProgram, setSelectedProgram] = useState("all")

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        {/* Main Content */}
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Document Validation & Endorsement Oversight</h1>
                <p className="text-muted-foreground mt-1">Monitor student document compliance across all programs</p>
              </div>

              <div className="flex items-center gap-3">
                <ProgramFilter selectedProgram={selectedProgram} onProgramChange={setSelectedProgram} />
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockStats.total_students}</div>
                  <p className="text-xs text-muted-foreground">Across all programs</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Validations</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{mockStats.pending_validations}</div>
                  <p className="text-xs text-muted-foreground">Awaiting admin review</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{mockStats.compliance_rate}%</div>
                  <p className="text-xs text-muted-foreground">Documents validated & endorsed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overdue Documents</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">{mockStats.overdue_documents}</div>
                  <p className="text-xs text-muted-foreground">Require immediate attention</p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Document Overview</TabsTrigger>
                <TabsTrigger value="compliance">Compliance Reports</TabsTrigger>
                <TabsTrigger value="activity">Recent Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <DocumentStatusOverview selectedProgram={selectedProgram} />
              </TabsContent>

              <TabsContent value="compliance" className="space-y-6">
                <ComplianceReporting selectedProgram={selectedProgram} />
              </TabsContent>

              <TabsContent value="activity" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest document submissions and status changes</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockRecentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="font-medium">{activity.student}</p>
                              <p className="text-sm text-muted-foreground">
                                {activity.program} • {activity.document}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Badge
                              variant={
                                activity.status === "endorsed"
                                  ? "default"
                                  : activity.status === "needs_revision" || activity.status === "not_endorsed"
                                  ? "destructive"
                                  : "secondary"
                              }
                              className={activity.status === "needs_revision" || activity.status === "not_endorsed" ? "text-black" : ""}
                            >
                              {activity.action}
                            </Badge>
                            <span className="text-sm text-muted-foreground">{activity.timestamp}</span>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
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
      </div>
    </div>
  )
}

const Progress = React.forwardRef(({ className, value = 0, max = 100, ...props }, ref) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <div
      ref={ref}
      className={`relative h-2 w-full overflow-hidden rounded-full bg-secondary ${className || ""}`}
      {...props}
    >
      <div
        className="h-full w-full flex-1 bg-primary transition-all duration-300 ease-in-out"
        style={{ transform: `translateX(-${100 - percentage}%)` }}
      />
    </div>
  )
})
Progress.displayName = "Progress"
