"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Search, FileText, CheckCircle, Clock, XCircle, AlertTriangle } from "lucide-react"
import { DocumentDetailModal } from "./document-detail-modal"
import { mockDocuments } from "@/lib/mock-data"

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

export function DocumentStatusOverview({ selectedProgram }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Filter documents based on program, search term, and status
  const filteredDocuments = mockDocuments.filter((doc) => {
    const matchesProgram = selectedProgram === "all" || doc.program === selectedProgram
    const matchesSearch =
      doc.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.document_type.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "all" || doc.validation_status === statusFilter || doc.endorsement_status === statusFilter

    return matchesProgram && matchesSearch && matchesStatus
  })

  const getStatusBadge = (status, type) => {
    const Icon = statusIcons[status]
    return (
      <Badge variant={statusColors[status]} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {status.replace("_", " ")}
      </Badge>
    )
  }

  const handleViewDocument = (document) => {
    setSelectedDocument(document)
    setIsModalOpen(true)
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
              <SelectContent>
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
                      <Button variant="ghost" size="sm" onClick={() => handleViewDocument(doc)}>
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

      {/* Document Detail Modal */}
      <DocumentDetailModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} document={selectedDocument} />
    </div>
  )
}
