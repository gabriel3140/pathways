"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { TrendingUp, TrendingDown, AlertTriangle, Clock } from "lucide-react"
import { mockProgramComplianceData } from "@/lib/mock-data"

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

export function ComplianceReporting({ selectedProgram }) {
  const filteredProgramData =
    selectedProgram === "all"
      ? mockProgramComplianceData
      : mockProgramComplianceData.filter((p) => p.program === selectedProgram)

  const overallCompliance = mockProgramComplianceData.reduce(
    (acc, program) => ({
      total_students: acc.total_students + program.total_students,
      compliant_students: acc.compliant_students + Math.round((program.compliance_rate / 100) * program.total_students),
    }),
    { total_students: 0, compliant_students: 0 }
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
            <div className="flex items-center justify-start space-x-2 mb-2">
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
              <span className="text-3xl font-bold !text-black" style={{ color: "black" }}>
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
