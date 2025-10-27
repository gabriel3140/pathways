"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Eye } from "lucide-react"


const mockEvaluations = [
  {
    id: "EVL-001",
    studentName: "John Doe",
    studentId: "2023-0001",
    companyName: "Tech Solutions Inc.",
    submittedBy: "Industry Partner",
    submissionDate: "2023-06-15",
    overallRating: 4.5,
    status: "reviewed",
  },
  {
    id: "EVL-002",
    studentName: "Jane Smith",
    studentId: "2023-0002",
    companyName: "Digital Innovations Co.",
    submittedBy: "Student",
    submissionDate: "2023-06-14",
    overallRating: 4.2,
    status: "reviewed",
  },
  {
    id: "EVL-003",
    studentName: "Michael Johnson",
    studentId: "2023-0003",
    companyName: "WebDev Solutions",
    submittedBy: "Industry Partner",
    submissionDate: "2023-06-16",
    overallRating: 3.8,
    status: "pending",
  },
  {
    id: "EVL-004",
    studentName: "Emily Williams",
    studentId: "2023-0004",
    companyName: "Creative Systems Ltd.",
    submittedBy: "Student",
    submissionDate: "2023-06-13",
    overallRating: 4.7,
    status: "pending",
  },
  {
    id: "EVL-005",
    studentName: "Robert Brown",
    studentId: "2023-0005",
    companyName: "Innovative Tech Corp.",
    submittedBy: "Industry Partner",
    submissionDate: "2023-06-12",
    overallRating: 4.0,
    status: "reviewed",
  },
]

export default function EvaluationsList(props) {
  const { type } = props
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Filter evaluations based on type, search query, and status
  const filteredEvaluations = mockEvaluations.filter((evaluation) => {
    // Filter by type
    if (type === "student" && evaluation.submittedBy !== "Student") return false
    if (type === "industry" && evaluation.submittedBy !== "Industry Partner") return false

    // Filter by search query
    if (
      searchQuery &&
      !evaluation.studentName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !evaluation.companyName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !evaluation.studentId.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false
    }

    // Filter by status
    if (statusFilter !== "all" && evaluation.status !== statusFilter) return false

    return true
  })

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student name, ID, or company..."
              className="pl-8 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
                <SelectItem value="reviewed">Reviewed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Evaluation ID</TableHead>
                <TableHead>Student</TableHead>
                <TableHead className="hidden md:table-cell">Company</TableHead>
                <TableHead className="hidden md:table-cell">Submitted By</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvaluations.length > 0 ? (
                filteredEvaluations.map((evaluation) => (
                  <TableRow key={evaluation.id}>
                    <TableCell className="font-medium">{evaluation.id}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{evaluation.studentName}</div>
                        <div className="text-xs text-muted-foreground">{evaluation.studentId}</div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{evaluation.companyName}</TableCell>
                    <TableCell className="hidden md:table-cell">{evaluation.submittedBy}</TableCell>
                    <TableCell className="hidden md:table-cell">{evaluation.submissionDate}</TableCell>
                    <TableCell>{evaluation.overallRating}/5.0</TableCell>
                    <TableCell>
                      <Badge variant={evaluation.status === "pending" ? "outline" : "default"}>
                        {evaluation.status === "pending" ? "Pending" : "Reviewed"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/evaluations/${evaluation.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">
                    No evaluations found matching your criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
