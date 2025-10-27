"use client"

import { useState, useMemo } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { MoreHorizontal, ExternalLink, Search } from 'lucide-react'

const initialSubmissions = [
  {
    id: "sub001",
    studentName: "Alice Johnson",
    submissionType: "Feedback Form",
    dateSubmitted: "2024-07-20",
    status: "Pending",
    fileUrl: "/feedback-form-document.png"
  },
  {
    id: "sub002",
    studentName: "Bob Williams",
    submissionType: "Reflection Paper",
    dateSubmitted: "2024-07-18",
    status: "Approved",
    fileUrl: "/reflection-paper-document.png"
  },
  {
    id: "sub003",
    studentName: "Charlie Brown",
    submissionType: "Report",
    dateSubmitted: "2024-07-22",
    status: "Pending",
    fileUrl: "/placeholder-jzbed.png"
  },
  {
    id: "sub004",
    studentName: "Diana Miller",
    submissionType: "Feedback Form",
    dateSubmitted: "2024-07-19",
    status: "Needs Revision",
    fileUrl: "/feedback-form-document.png"
  },
  {
    id: "sub005",
    studentName: "Eve Davis",
    submissionType: "Reflection Paper",
    dateSubmitted: "2024-07-21",
    status: "Rejected",
    fileUrl: "/reflection-paper-document.png"
  },
  {
    id: "sub006",
    studentName: "Frank White",
    submissionType: "Report",
    dateSubmitted: "2024-07-23",
    status: "Pending",
    fileUrl: "/placeholder-jzbed.png"
  },
  {
    id: "sub007",
    studentName: "Grace Lee",
    submissionType: "Internship Report",
    dateSubmitted: "2024-07-24",
    status: "Pending",
    fileUrl: "/student-uploaded-report.png"
  },
]

export default function FeedbackValidationModule() {
  const [submissions, setSubmissions] = useState(initialSubmissions)
  const [searchTerm, setSearchTerm] = useState("")

  const handleAction = (id, action) => {
    setSubmissions((prevSubmissions) =>
      prevSubmissions.map((submission) =>
        submission.id === id ? { ...submission, status: action } : submission
      )
    )
    console.log(`Submission ${id} ${action.toLowerCase()}.`)
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case "Approved":
        return "default"
      case "Rejected":
        return "destructive"
      case "Pending":
        return "secondary"
      case "Needs Revision":
        return "outline"
      default:
        return "secondary"
    }
  }

  const filteredSubmissions = useMemo(() => {
    if (!searchTerm) {
      return submissions
    }
    const lowerCaseSearchTerm = searchTerm.toLowerCase()
    return submissions.filter((submission) =>
      submission.studentName.toLowerCase().includes(lowerCaseSearchTerm)
    )
  }, [submissions, searchTerm])

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
    <div className="flex-1 bg-gray-50 p-6 min-h-0 overflow-auto">
      <div className="mx-auto max-w-6xl py-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Post-Internship Feedback Validation
        </h1>
        <p className="mt-2 text-lg leading-8 ">
          Review and validate student-submitted feedback forms, reflection papers, and reports to ensure completeness and academic compliance.
        </p>

        <div className="relative mt-6 mb-8">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search by student name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-md border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            aria-label="Search student submissions"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubmissions.map((submission) => (
            <Card key={submission.id} className="flex flex-col bg-white shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-semibold">
                  {submission.studentName}
                </CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-white">
                    <DropdownMenuItem onClick={() => console.log(`Reviewing ${submission.id}`)}>
                      Review
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(submission.id, "Approved")}>
                      Approve
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(submission.id, "Rejected")}>
                      Reject
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(submission.id, "Needs Revision")}>
                      Request Revision
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="text-sm">
                  {submission.submissionType}
                </div>
                <div className="mt-1 text-sm">
                  Submitted: {submission.dateSubmitted}
                </div>
                <div className="mt-3">
                  <Badge variant={getStatusVariant(submission.status)}>{submission.status}</Badge>
                </div>
                <div className="mt-4">
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={submission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${submission.submissionType} by ${submission.studentName}`}
                    >
                      View File <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredSubmissions.length === 0 && (
            <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-8">
              No submissions found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
    </div>
  )
}
