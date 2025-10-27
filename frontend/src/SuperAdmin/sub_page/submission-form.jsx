"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"

export function SubmissionForm({ onSubmit }) {
  const [requirements, setRequirements] = useState([])
  const [currentRequirement, setCurrentRequirement] = useState("")
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    duration: "",
    description: "",
    compensation: "",
  })

  const addRequirement = () => {
    if (currentRequirement.trim() && !requirements.includes(currentRequirement.trim())) {
      setRequirements([...requirements, currentRequirement.trim()])
      setCurrentRequirement("")
    }
  }

  const removeRequirement = (req) => {
    setRequirements(requirements.filter((r) => r !== req))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.title || !formData.company || !formData.description) {
      alert("Missing Information: Please fill in all required fields.")
      return
    }

    onSubmit({
      ...formData,
      requirements,
    })

    alert("Opportunity Submitted: Your internship opportunity has been submitted for review.")

    // Reset form
    setFormData({
      title: "",
      company: "",
      location: "",
      duration: "",
      description: "",
      compensation: "",
    })
    setRequirements([])
  }

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl text-blue-700 dark:text-blue-300">New Internship Opportunity</CardTitle>
        <CardDescription>Submit your internship opportunity for institutional review and approval</CardDescription>
      </CardHeader>
      <CardContent className="w-full">
        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Position Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Software Engineering Intern"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">Company Name *</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g., TechCorp Solutions"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., San Francisco, CA"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="e.g., 3 months"
              />
            </div>
            <div className="space-y-2">{/* Empty placeholder if spacing needed */}</div>
            <div className="space-y-2">{/* Empty placeholder if spacing needed */}</div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Job Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the role, responsibilities, and learning opportunities..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="compensation">Compensation</Label>
            <Input
              id="compensation"
              value={formData.compensation}
              onChange={(e) => setFormData({ ...formData, compensation: e.target.value })}
              placeholder="e.g., $25/hour, Unpaid with stipend"
            />
          </div>

          <div className="space-y-2">
            <Label>Requirements & Qualifications</Label>
            <div className="flex gap-2">
              <Input
                value={currentRequirement}
                onChange={(e) => setCurrentRequirement(e.target.value)}
                placeholder="Add a requirement..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
              />
              <Button type="button" onClick={addRequirement} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {requirements.map((req, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {req}
                  <X className="w-3 h-3 cursor-pointer hover:text-red-500" onClick={() => removeRequirement(req)} />
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline">
              Save Draft
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Submit for Review
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
