"use client"

import React, { useState, useEffect } from "react"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function PartnersPage() {
  const [partners, setPartners] = useState([
    {
      id: "1",
      companyName: "Global Solutions Inc.",
      contactPerson: "Alice Smith",
      contactEmail: "alice.smith@globalsolutions.com",
      source: "linkedin",
      status: "pending",
      submissionDate: "2025-07-20T10:00:00Z",
      notes: "Follow up on their AI integration capabilities.",
    },
    {
      id: "2",
      companyName: "Tech Innovations Ltd.",
      contactPerson: "Bob Johnson",
      contactEmail: "bob.j@techinnovations.co",
      source: "manual",
      status: "approved",
      submissionDate: "2025-07-18T14:30:00Z",
      notes: "Ready for onboarding, sent initial documents.",
    },
    {
      id: "3",
      companyName: "Creative Marketing Agency",
      contactPerson: "Carol White",
      contactEmail: "carol.w@creativemkt.net",
      source: "jobstreet",
      status: "onboarding",
      submissionDate: "2025-07-15T09:15:00Z",
      notes: "Currently setting up API access.",
    },
    {
      id: "4",
      companyName: "Data Analytics Hub",
      contactPerson: "David Green",
      contactEmail: "david.g@datahub.io",
      source: "linkedin",
      status: "rejected",
      submissionDate: "2025-07-10T11:45:00Z",
      notes: "Does not meet minimum revenue requirements.",
    },
    {
      id: "5",
      companyName: "Cloud Services Pro",
      contactPerson: "Eve Black",
      contactEmail: "eve.b@cloudpro.com",
      source: "manual",
      status: "pending",
      submissionDate: "2025-07-22T16:00:00Z",
      notes: "Potential for large-scale infrastructure projects.",
    },
  ])

  const [selectedPartner, setSelectedPartner] = useState(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    const storedPartners = localStorage.getItem("partners")
    if (storedPartners) {
      setPartners(JSON.parse(storedPartners))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("partners", JSON.stringify(partners))
  }, [partners])

  const updatePartnerStatus = (id, newStatus) => {
    setPartners((prevPartners) =>
      prevPartners.map((partner) => (partner.id === id ? { ...partner, status: newStatus } : partner)),
    )
  }

  const handleEditChange = (e) => {
    if (selectedPartner) {
      setSelectedPartner({
        ...selectedPartner,
        [e.target.name]: e.target.value,
      })
    }
  }

  const handleEditSelectChange = (name, value) => {
    if (selectedPartner) {
      setSelectedPartner({
        ...selectedPartner,
        [name]: value,
      })
    }
  }

  const saveEditedPartner = () => {
    if (selectedPartner) {
      setPartners((prevPartners) =>
        prevPartners.map((partner) => (partner.id === selectedPartner.id ? selectedPartner : partner)),
      )
      setIsEditDialogOpen(false)
    }
  }

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case "pending":
        return "default"        // gray or default
      case "approved":
        return "success"        // green badge
      case "rejected":
        return "destructive"    // red badge
      case "onboarding":
        return "secondary"      // blue or other
      default:
        return "default"
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="container mx-auto py-8 px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Partner Onboarding</h1>
            <Button className="bg-gray-200" onClick={() => (window.location.href = "/partners/new")}>
              Add New Partner
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Partners</CardTitle>
              <CardDescription>Manage and review all external partner companies.</CardDescription>
            </CardHeader>
            <CardContent>
              {partners.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No partners found. Add a new partner to get started!
                </p>
              ) : (
                <div className="grid gap-4">
                  {partners.map((partner) => (
                    <Card
                      key={partner.id}
                      className="flex flex-col md:flex-row items-start md:items-center justify-between p-4"
                    >
                      <div className="grid gap-1 flex-grow">
                        <h3 className="font-semibold text-lg">{partner.companyName}</h3>
                        <p className="text-sm text-muted-foreground">
                          Contact: {partner.contactPerson} ({partner.contactEmail})
                        </p>
                        <p className="text-sm text-muted-foreground">Source: {partner.source}</p>
                        <p className="text-sm text-muted-foreground">
                          Submitted: {format(new Date(partner.submissionDate), "PPP")}
                        </p>
                      </div>
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-2 mt-3 md:mt-0">
                        <Badge variant={getStatusBadgeVariant(partner.status)} className="capitalize">
                          {partner.status}
                        </Badge>

                        <Dialog open={isEditDialogOpen && selectedPartner?.id === partner.id} onOpenChange={setIsEditDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedPartner(partner)
                                setIsEditDialogOpen(true)
                              }}
                            >
                              View Details
                            </Button>
                          </DialogTrigger>

                          <DialogContent className="bg-white sm:max-w-[600px]">
                            <DialogHeader>
                              <DialogTitle>Partner Details</DialogTitle>
                              <DialogDescription>
                                View and manage details for {selectedPartner?.companyName}.
                              </DialogDescription>
                            </DialogHeader>

                            {selectedPartner && (
                              <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="companyName" className="text-right">
                                    Company Name
                                  </Label>
                                  <Input
                                    id="companyName"
                                    name="companyName"
                                    value={selectedPartner.companyName}
                                    onChange={handleEditChange}
                                    className="col-span-3"
                                  />
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="contactPerson" className="text-right">
                                    Contact Person
                                  </Label>
                                  <Input
                                    id="contactPerson"
                                    name="contactPerson"
                                    value={selectedPartner.contactPerson}
                                    onChange={handleEditChange}
                                    className="col-span-3"
                                  />
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="contactEmail" className="text-right">
                                    Contact Email
                                  </Label>
                                  <Input
                                    id="contactEmail"
                                    name="contactEmail"
                                    value={selectedPartner.contactEmail}
                                    onChange={handleEditChange}
                                    className="col-span-3"
                                  />
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="source" className="text-right">
                                    Source
                                  </Label>
                                  <Select
                                    value={selectedPartner.source}
                                    onValueChange={(value) => handleEditSelectChange("source", value)}
                                  >
                                    <SelectTrigger className="col-span-3">
                                      <SelectValue placeholder="Select source" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="manual">Manual</SelectItem>
                                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                                      <SelectItem value="jobstreet">JobStreet</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="status" className="text-right">
                                    Status
                                  </Label>
                                  <Select
                                    value={selectedPartner.status}
                                    onValueChange={(value) => handleEditSelectChange("status", value)}
                                  >
                                    <SelectTrigger className="col-span-3">
                                      <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending ">Pending</SelectItem>
                                      <SelectItem value="approved">Approved</SelectItem>
                                      <SelectItem classNmae="text-black"value="rejected">Rejected</SelectItem>
                                      <SelectItem value="onboarding">Onboarding</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="notes" className="text-right">
                                    Notes
                                  </Label>
                                  <Textarea
                                    id="notes"
                                    name="notes"
                                    value={selectedPartner.notes || ""}
                                    onChange={handleEditChange}
                                    className="col-span-3 min-h-[80px]"
                                  />
                                </div>
                              </div>
                            )}

                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                Cancel
                              </Button>
                              <Button className="bg-blue-600 text-white"variant="outline"onClick={saveEditedPartner}>Save changes</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        {partner.status === "pending" && (
                          <>
                            <Button
                            className="bg-green-500 text-black"
                              variant="secondary"
                              size="sm"
                              onClick={() => updatePartnerStatus(partner.id, "approved")}
                            >
                              Approve
                            </Button>
                            <Button
                            className="bg-red-500 text-black"
                              variant="destructive"
                              size="sm"
                              onClick={() => updatePartnerStatus(partner.id, "rejected")}
                            >
                              Reject
                            </Button>
                          </>
                        )}

                        {partner.status === "approved" && (
                          <Button
                            size="sm"
                            className="bg-gray-500 text-white hover:bg-gray-600"
                            onClick={() => updatePartnerStatus(partner.id, "onboarding")}
                          >
                            Start Onboarding
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
