"use client"

import { useState } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

function DocumentValidationEndorsement({ documentType, submittedBy, submissionDate, initialStatus, pdfUrl }) {
  const [status, setStatus] = useState(initialStatus)
  const [comments, setComments] = useState("")

  const handleApprove = () => {
    setStatus("Approved")
    console.log(`Document '${documentType}' Approved by ${submittedBy} with comments:`, comments)
  }

  const handleReject = () => {
    setStatus("Rejected")
    console.log(`Document '${documentType}' Rejected by ${submittedBy} with comments:`, comments)
  }

  const handleViewPdf = () => {
    if (pdfUrl) {
      window.open(pdfUrl, "_blank")
    } else {
      alert("PDF document not available")
    }
  }

  const isDecisionMade = status === "Approved" || status === "Rejected"

  return (
    <div className="w-full max-w-md bg-white rounded-md shadow p-6 flex flex-col justify-between">
      <div className="space-y-6">
        <div className="grid gap-2">
          <h3 className="text-lg font-semibold">Document Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Document Type:</p>
              <p className="font-medium">{documentType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Submitted By:</p>
              <p className="font-medium">{submittedBy}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Submission Date:</p>
              <p className="font-medium">{submissionDate}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Status:</p>
              <Badge
                className={
                  status === "Approved"
                    ? "bg-green-500 hover:bg-green-500/80"
                    : status === "Rejected"
                      ? "bg-red-500 hover:bg-red-500/80"
                      : "bg-yellow-500 hover:bg-yellow-500/80"
                }
              >
                {status}
              </Badge>
            </div>
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`comments-${documentType.replace(/\s/g, "-")}-${submittedBy.replace(/\s/g, "-")}`}>
            Comments / Reason for Endorsement
          </Label>
          <Textarea
            id={`comments-${documentType.replace(/\s/g, "-")}-${submittedBy.replace(/\s/g, "-")}`}
            placeholder="Add your comments here..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="min-h-[100px]"
            disabled={isDecisionMade}
          />
        </div>
      </div>
      <footer className="flex justify-between gap-2 pt-4">
        {/* View PDF button */}
        <Button className="bg-gray-300" onClick={handleViewPdf} variant="outline">
          View PDF
        </Button>
        <div className="flex gap-2">
          <Button onClick={handleReject} disabled={isDecisionMade} className="bg-red-500">
            Reject
          </Button>
          <Button onClick={handleApprove} disabled={isDecisionMade} className="bg-green-500 text-black">
            Approve
          </Button>
        </div>
      </footer>
    </div>
  )
}

export default function Page() {
  const documents = [
    {
      documentType: "Letter of Intent (LOI)",
      submittedBy: "Alice Johnson",
      submissionDate: "2025-07-28",
      initialStatus: "Pending Review",
      pdfUrl: "/pdfs/LOI_Alice_Johnson.pdf", // example path
    },
    {
      documentType: "Endorsement Form",
      submittedBy: "Bob Williams",
      submissionDate: "2025-07-29",
      initialStatus: "Approved",
      pdfUrl: "/pdfs/Endorsement_Bob_Williams.pdf",
    },
    {
      documentType: "Project Proposal",
      submittedBy: "Charlie Brown",
      submissionDate: "2025-07-30",
      initialStatus: "Pending Review",
      pdfUrl: "/pdfs/Proposal_Charlie_Brown.pdf",
    },
    {
      documentType: "Compliance Report",
      submittedBy: "Diana Prince",
      submissionDate: "2025-07-31",
      initialStatus: "Rejected",
      pdfUrl: "/pdfs/Compliance_Diana_Prince.pdf",
    },
    {
      documentType: "Security Audit Checklist",
      submittedBy: "Eve Adams",
      submissionDate: "2025-08-01",
      initialStatus: "Pending Review",
      pdfUrl: "/pdfs/SecurityAudit_Eve_Adams.pdf",
    },
  ]

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        {/* Content wrapper without card border */}
        <div className="flex flex-col flex-1 p-4 min-h-0 bg-gray-100 overflow-hidden">
          <div className="w-full max-w-6xl mx-auto flex flex-col flex-1 bg-white rounded-md shadow-sm">
            <header className="p-6 border-b">
              <h2 className="text-2xl font-semibold">Document Validation & Endorsement Module</h2>
              <p className="text-muted-foreground mt-1">
                Allows AILPO to verify and approve pre-deployment documents such as letters of intent, and endorsement forms.
              </p>
            </header>
            <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 flex-1 overflow-auto">
              {documents.map((doc, index) => (
                <DocumentValidationEndorsement
                  key={index}
                  documentType={doc.documentType}
                  submittedBy={doc.submittedBy}
                  submissionDate={doc.submissionDate}
                  initialStatus={doc.initialStatus}
                  pdfUrl={doc.pdfUrl}
                />
              ))}
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
