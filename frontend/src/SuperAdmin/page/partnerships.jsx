"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"
import { X, Upload, FileText, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useNavigate } from "react-router-dom"

// Configure axios base URL
import { getApiBase } from "@/lib/apiBase"
const API_BASE_URL = getApiBase()
axios.defaults.baseURL = API_BASE_URL

// Date formatting utility functions
const formatDate = (dateString) => {
  if (!dateString) return "N/A"

  try {
    // Parse the ISO date string and format it
    const date = new Date(dateString)

    // Check if date is valid
    if (isNaN(date.getTime())) return "Invalid Date"

    // Format as readable date
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }) // This gives "Jun 3, 2025"
  } catch (error) {
    console.error("Error formatting date:", error)
    return "Invalid Date"
  }
}

// Format date for HTML date inputs (YYYY-MM-DD)
const formatDateForInput = (dateString) => {
  if (!dateString) return ""

  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return ""

    // Return YYYY-MM-DD format for HTML date inputs
    return date.toISOString().split("T")[0]
  } catch (error) {
    console.error("Error formatting date for input:", error)
    return ""
  }
}

// Built-in Alert components
const Alert = ({ children, className = "" }) => (
  <div className={`p-4 rounded-md border ${className}`} role="alert">
    {children}
  </div>
)

const AlertDescription = ({ children, className = "" }) => <div className={`text-sm ${className}`}>{children}</div>

export default function Partnerships() {
  const navigate = useNavigate()

  // State
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [showAddPartner, setShowAddPartner] = useState(false)
  const [showEditPartner, setShowEditPartner] = useState(false)
  const [editPartnerId, setEditPartnerId] = useState(null)

  // Form data
  const [addFormData, setAddFormData] = useState({
    name: "",
    industry: "",
    start_date: "",
    expiration_date: "",
    renewal_status: "",
    contract_file: null,
  })

  const [editFormData, setEditFormData] = useState({
    id: null,
    name: "",
    industry: "",
    start_date: "",
    expiration_date: "",
    renewal_status: "",
    contract_file: null,
  })

  // Constants
  const industries = [
    "Technology",
    "Healthcare",
    "Finance",
    "Manufacturing",
    "Retail",
    "Education",
    "Real Estate",
    "Protection",
    "Consulting",
    "Other",
  ]

  const renewalStatuses = ["Active", "Pending Renewal", "Expired", "Under Review", "Cancelled"]

  // Updated isNearExpiration function to handle ISO format better
  const isNearExpiration = (expirationDateStr) => {
    if (!expirationDateStr) return false

    try {
      const today = new Date()
      const expirationDate = new Date(expirationDateStr)

      // Reset time to start of day for accurate comparison
      today.setHours(0, 0, 0, 0)
      expirationDate.setHours(0, 0, 0, 0)

      const timeDiff = expirationDate.getTime() - today.getTime()
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24))

      return daysDiff <= 30 && daysDiff >= 0
    } catch (error) {
      console.error("Error checking expiration:", error)
      return false
    }
  }

  // Fetch partners
  const fetchPartners = async () => {
    try {
      setLoading(true)
      const response = await axios.get("/partners")
      if (response.data.success) {
        setPartners(response.data.data)
        setError(null)
      } else {
        setError("Failed to fetch partners")
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch partners")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPartners()
  }, [])

  // Add Partner Handlers
  const handleAddChange = (e) => {
    const { name, value } = e.target
    setAddFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddSelectChange = (name, value) => {
    setAddFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Please select a PDF file")
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB")
        return
      }
      setError(null)
      setAddFormData((prev) => ({ ...prev, contract_file: file }))
    }
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    setSubmitLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("name", addFormData.name)
      if (addFormData.industry) formData.append("industry", addFormData.industry)
      if (addFormData.start_date) formData.append("start_date", addFormData.start_date)
      if (addFormData.expiration_date) formData.append("expiration_date", addFormData.expiration_date)
      if (addFormData.renewal_status) formData.append("renewal_status", addFormData.renewal_status)
      if (addFormData.contract_file) formData.append("contract_file", addFormData.contract_file)

      const response = await axios.post("/partners", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      if (response.data.success) {
        setAddFormData({
          name: "",
          industry: "",
          start_date: "",
          expiration_date: "",
          renewal_status: "",
          contract_file: null,
        })
        setShowAddPartner(false)
        await fetchPartners()
      } else {
        setError(response.data.message || "Failed to add partner")
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to add partner"
      setError(errorMessage)
    } finally {
      setSubmitLoading(false)
    }
  }

  const removeAddFile = () => {
    setAddFormData((prev) => ({ ...prev, contract_file: null }))
  }

  // Updated openEditPartner function with proper date formatting
  const openEditPartner = (partner) => {
    setEditFormData({
      id: partner.id,
      name: partner.name || "",
      industry: partner.industry || "",
      start_date: formatDateForInput(partner.start_date),
      expiration_date: formatDateForInput(partner.expiration_date),
      renewal_status: partner.renewal_status || "",
      contract_file: null,
    })
    setEditPartnerId(partner.id)
    setShowEditPartner(true)
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleEditSelectChange = (name, value) => {
    setEditFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleEditFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Please select a PDF file")
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB")
        return
      }
      setError(null)
      setEditFormData((prev) => ({ ...prev, contract_file: file }))
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setSubmitLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("name", editFormData.name)
      if (editFormData.industry) formData.append("industry", editFormData.industry)
      if (editFormData.start_date) formData.append("start_date", editFormData.start_date)
      if (editFormData.expiration_date) formData.append("expiration_date", editFormData.expiration_date)
      if (editFormData.renewal_status) formData.append("renewal_status", editFormData.renewal_status)
      if (editFormData.contract_file) formData.append("contract_file", editFormData.contract_file)

      const response = await axios.put(`/partners/${editPartnerId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      if (response.data.success) {
        setShowEditPartner(false)
        setEditPartnerId(null)
        await fetchPartners()
      } else {
        setError(response.data.message || "Failed to update partner")
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update partner")
    } finally {
      setSubmitLoading(false)
    }
  }

  const removeEditFile = () => {
    setEditFormData((prev) => ({ ...prev, contract_file: null }))
  }

  // Delete Partner
  const handleDeletePartner = async (id) => {
    try {
      const response = await axios.delete(`/partners/${id}`)
      if (response.data.success) {
        await fetchPartners()
      } else {
        setError(response.data.message || "Failed to delete partner")
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete partner")
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen flex-col">
        <Header />
        <div className="flex flex-1">
          <SideBar />
          <main className="flex-1 p-4 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading partners...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <SideBar />
        <main className="flex-1 p-4">
          {error && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <div className="flex items-center">
                <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </div>
            </Alert>
          )}

          <Card className="w-full">
            <CardHeader>
              <CardTitle>Partner Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50/50 border-b">
                        <th className="h-12 px-4 text-left align-middle font-semibold text-slate-900">
                          Corporate Name
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-semibold text-slate-900">Industry Type</th>
                        <th className="h-12 px-4 text-left align-middle font-semibold text-slate-900">Start Date</th>
                        <th className="h-12 px-4 text-left align-middle font-semibold text-slate-900">
                          Expiration Date
                        </th>
                        <th className="h-12 px-4 text-left align-middle font-semibold text-slate-900">Status</th>
                        <th className="h-12 px-4 text-left align-middle font-semibold text-slate-900">Contract</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partners.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-gray-500">
                            No partners found. Add your first partner to get started.
                          </td>
                        </tr>
                      ) : (
                        partners.map((partner) => {
                          const isExpiringSoon = isNearExpiration(partner.expiration_date)
                          return (
                            <tr
                              key={partner.id}
                              className={`border-b hover:bg-slate-50/50 transition-colors ${isExpiringSoon ? "bg-red-50/30 border-l-4 border-l-red-500" : ""}`}
                            >
                              <td className="p-4 align-middle font-medium">{partner.name}</td>
                              <td className="p-4 align-middle">
                                {partner.industry ? (
                                  <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                    {partner.industry}
                                  </span>
                                ) : (
                                  <span className="text-slate-500">---</span>
                                )}
                              </td>
                              <td className="p-4 align-middle text-slate-600">{formatDate(partner.start_date)}</td>
                              <td
                                className={`p-4 align-middle font-medium ${isExpiringSoon ? "text-red-600" : "text-slate-600"}`}
                              >
                                {formatDate(partner.expiration_date)}
                              </td>
                              <td className="p-4 align-middle">
                                {partner.renewal_status ? (
                                  <span
                                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                                      isExpiringSoon
                                        ? "bg-red-100 text-red-800"
                                        : partner.renewal_status === "Active"
                                          ? "bg-green-100 text-green-800"
                                          : partner.renewal_status === "Expired"
                                            ? "bg-red-100 text-red-800"
                                            : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {partner.renewal_status}
                                  </span>
                                ) : (
                                  <span className="text-slate-500">---</span>
                                )}
                              </td>
                              <td className="p-4 align-middle">
                                {partner.contract_url ? (
                                  <a
                                    href={partner.contract_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                                  >
                                    <FileText className="h-4 w-4" />
                                    {partner.contract_filename || "View Contract"}
                                  </a>
                                ) : (
                                  <span className="text-slate-500">---</span>
                                )}
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add Partner Modal */}
          <Dialog open={showAddPartner} onOpenChange={setShowAddPartner}>
            <DialogContent className="bg-white max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-bold text-2xl">Add New Partner</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="add-name">Partner Name *</Label>
                    <Input
                      id="add-name"
                      name="name"
                      value={addFormData.name}
                      onChange={handleAddChange}
                      placeholder="Enter partner name"
                      required
                      disabled={submitLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-industry">Industry</Label>
                    <Select
                      value={addFormData.industry}
                      onValueChange={(value) => handleAddSelectChange("industry", value)}
                      disabled={submitLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map((industry) => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="add-start_date">Start Date</Label>
                    <Input
                      id="add-start_date"
                      name="start_date"
                      type="date"
                      value={addFormData.start_date}
                      onChange={handleAddChange}
                      disabled={submitLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-expiration_date">Expiration Date</Label>
                    <Input
                      id="add-expiration_date"
                      name="expiration_date"
                      type="date"
                      value={addFormData.expiration_date}
                      onChange={handleAddChange}
                      disabled={submitLoading}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-renewal_status">Renewal Status</Label>
                  <Select
                    value={addFormData.renewal_status}
                    onValueChange={(value) => handleAddSelectChange("renewal_status", value)}
                    disabled={submitLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select renewal status" />
                    </SelectTrigger>
                    <SelectContent>
                      {renewalStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-contract">Contract Document</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-center w-full">
                      <label
                        htmlFor="add-contract"
                        className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors ${submitLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-400" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PDF files only (Max: 10MB)</p>
                        </div>
                        <input
                          id="add-contract"
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleAddFileChange}
                          className="hidden"
                          disabled={submitLoading}
                        />
                      </label>
                    </div>
                    {addFormData.contract_file && (
                      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-900">{addFormData.contract_file.name}</span>
                          <span className="text-xs text-blue-600">
                            ({(addFormData.contract_file.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeAddFile}
                          className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
                          disabled={submitLoading}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddPartner(false)}
                    disabled={submitLoading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={submitLoading}>
                    {submitLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Adding...
                      </>
                    ) : (
                      "Add Partner"
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Partner Modal */}
          <Dialog open={showEditPartner} onOpenChange={setShowEditPartner}>
            <DialogContent className="bg-white max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-bold text-2xl">Edit Partner</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">Partner Name *</Label>
                    <Input
                      id="edit-name"
                      name="name"
                      value={editFormData.name}
                      onChange={handleEditChange}
                      placeholder="Enter partner name"
                      required
                      disabled={submitLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-industry">Industry</Label>
                    <Select
                      value={editFormData.industry}
                      onValueChange={(value) => handleEditSelectChange("industry", value)}
                      disabled={submitLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map((industry) => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-start_date">Start Date</Label>
                    <Input
                      id="edit-start_date"
                      name="start_date"
                      type="date"
                      value={editFormData.start_date}
                      onChange={handleEditChange}
                      disabled={submitLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-expiration_date">Expiration Date</Label>
                    <Input
                      id="edit-expiration_date"
                      name="expiration_date"
                      type="date"
                      value={editFormData.expiration_date}
                      onChange={handleEditChange}
                      disabled={submitLoading}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-renewal_status">Renewal Status</Label>
                  <Select
                    value={editFormData.renewal_status}
                    onValueChange={(value) => handleEditSelectChange("renewal_status", value)}
                    disabled={submitLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select renewal status" />
                    </SelectTrigger>
                    <SelectContent>
                      {renewalStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contract">Contract Document</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-center w-full">
                      <label
                        htmlFor="edit-contract"
                        className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors ${submitLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-400" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PDF files only (Max: 10MB)</p>
                        </div>
                        <input
                          id="edit-contract"
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleEditFileChange}
                          className="hidden"
                          disabled={submitLoading}
                        />
                      </label>
                    </div>
                    {editFormData.contract_file && (
                      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-900">{editFormData.contract_file.name}</span>
                          <span className="text-xs text-blue-600">
                            ({(editFormData.contract_file.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeEditFile}
                          className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
                          disabled={submitLoading}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowEditPartner(false)}
                    disabled={submitLoading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={submitLoading}>
                    {submitLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  )
}
