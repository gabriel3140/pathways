"use client"

import { useState } from "react"
import Studentsnavbar from '../components/studentsnavbar'
import Footer from '../components/footer'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle, User, Building, Star, AlertCircle } from "lucide-react"

export function StudentAssessmentForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    studentName: "",
    studentId: "",
    email: "",
    program: "",
    companyName: "",
    department: "",
    supervisor: "",
    startDate: "",
    endDate: "",
    overallSatisfaction: "",
    learningObjectives: "",
    skillsDevelopment: "",
    workEnvironment: "",
    supervision: "",
    workload: "",
    relevanceToStudies: "",
    careerImpact: "",
    strengths: "",
    improvements: "",
    recommendations: "",
    additionalComments: "",
  })

  const [errors, setErrors] = useState({})

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    const requiredFields = [
      "studentName",
      "studentId",
      "email",
      "program",
      "companyName",
      "startDate",
      "endDate",
      "overallSatisfaction",
      "learningObjectives",
      "skillsDevelopment",
      "workEnvironment",
      "supervision",
      "workload",
      "relevanceToStudies",
      "careerImpact",
    ]

    requiredFields.forEach((field) => {
      if (!formData[field]) {
        newErrors[field] = "This field is required"
      }
    })

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate)
      const endDate = new Date(formData.endDate)
      if (endDate <= startDate) {
        newErrors.endDate = "End date must be after start date"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      alert("Please correct the errors in the form")
      return
    }

    setIsSubmitting(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))

      alert(
        "Assessment Submitted Successfully! Your internship assessment has been forwarded to the OJT Coordinator for validation.",
      )

      setFormData({
        studentName: "",
        studentId: "",
        email: "",
        program: "",
        companyName: "",
        department: "",
        supervisor: "",
        startDate: "",
        endDate: "",
        overallSatisfaction: "",
        learningObjectives: "",
        skillsDevelopment: "",
        workEnvironment: "",
        supervision: "",
        workload: "",
        relevanceToStudies: "",
        careerImpact: "",
        strengths: "",
        improvements: "",
        recommendations: "",
        additionalComments: "",
      })
    } catch (error) {
      alert("Submission Failed. There was an error submitting your assessment. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const ratingOptions = [
    { value: "excellent", label: "Excellent (5)" },
    { value: "very-good", label: "Very Good (4)" },
    { value: "good", label: "Good (3)" },
    { value: "fair", label: "Fair (2)" },
    { value: "poor", label: "Poor (1)" },
  ]

  const agreementOptions = [
    { value: "strongly-agree", label: "Strongly Agree" },
    { value: "agree", label: "Agree" },
    { value: "neutral", label: "Neutral" },
    { value: "disagree", label: "Disagree" },
    { value: "strongly-disagree", label: "Strongly Disagree" },
  ]

  const hasErrors = Object.keys(errors).length > 0

  return (
    <div className="flex flex-col min-h-screen">
      <Studentsnavbar />

      <div className="bg-yellow-400 py-2 w-full">
        <div className="container mx-auto px-4">
          <nav className="text-right space-x-8">
            <a href="/internship" className="hover:underline font-medium">
              Internship
            </a>
            <a href="/post_assessment" className="hover:underline font-medium">
              Assessment
            </a>
            <a href="/partners2" className="hover:underline font-medium">
              Industry Partners
            </a>
          </nav>
        </div>
      </div>

      {/* Responsive and full-width form container */}
      <div className="w-full px-4 md:px-8 lg:px-16 xl:px-32 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">Post-Internship Assessment</h1>
          <p className="text-gray-400 text-xl text-muted-foreground">
            Please complete this evaluation form to provide feedback about your internship experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {hasErrors && (
            <Card className="border-destructive bg-destructive/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="font-medium">Please correct the following errors:</span>
                </div>
                <ul className="mt-2 text-sm text-destructive space-y-1">
                  {Object.entries(errors).map(([field, error]) => (
                    <li key={field}>• {error}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Student Information Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Student Information
              </CardTitle>
              <CardDescription>
                Please provide your personal and academic details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name *</label>
                  <Input
                    placeholder="Enter your full name"
                    value={formData.studentName}
                    onChange={(e) => handleInputChange("studentName", e.target.value)}
                    className="w-full"
                  />
                  {errors.studentName && <p className="text-sm text-destructive">{errors.studentName}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Student ID *</label>
                  <Input
                    placeholder="Enter your student ID"
                    value={formData.studentId}
                    onChange={(e) => handleInputChange("studentId", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">Use uppercase letters and numbers only</p>
                  {errors.studentId && <p className="text-sm text-destructive">{errors.studentId}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address *</label>
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="w-full"
                  />
                  {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2 lg:col-span-1">
                  <label className="text-sm font-medium">Academic Program *</label>
                  <select
                    value={formData.program}
                    onChange={(e) => handleInputChange("program", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Select your program</option>
                    <option value="computer-science">Computer Science</option>
                    <option value="information-technology">Information Technology</option>
                    <option value="business-administration">Business Administration</option>
                    <option value="engineering">Engineering</option>
                    <option value="marketing">Marketing</option>
                    <option value="accounting">Accounting</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.program && <p className="text-sm text-destructive">{errors.program}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Internship Details Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5 text-primary" />
                Internship Details
              </CardTitle>
              <CardDescription>Provide information about your internship placement.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company/Organization *</label>
                  <Input
                    placeholder="Enter company name"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange("companyName", e.target.value)}
                    className="w-full"
                  />
                  {errors.companyName && <p className="text-sm text-destructive">{errors.companyName}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Department/Division</label>
                  <Input
                    placeholder="Enter department"
                    value={formData.department}
                    onChange={(e) => handleInputChange("department", e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Supervisor Name</label>
                  <Input
                    placeholder="Enter supervisor name"
                    value={formData.supervisor}
                    onChange={(e) => handleInputChange("supervisor", e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date *</label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">Must be within the last year</p>
                  {errors.startDate && <p className="text-sm text-destructive">{errors.startDate}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">End Date *</label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange("endDate", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">Must be after start date</p>
                  {errors.endDate && <p className="text-sm text-destructive">{errors.endDate}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assessment Questions Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                Internship Evaluation
              </CardTitle>
              <CardDescription>
                Please rate your internship experience using the dropdown options.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Overall Satisfaction *</label>
                  <select
                    value={formData.overallSatisfaction}
                    onChange={(e) => handleInputChange("overallSatisfaction", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate your overall satisfaction</option>
                    {ratingOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.overallSatisfaction && <p className="text-sm text-destructive">{errors.overallSatisfaction}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Achievement of Learning Objectives *</label>
                  <select
                    value={formData.learningObjectives}
                    onChange={(e) => handleInputChange("learningObjectives", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate learning objectives achievement</option>
                    {agreementOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.learningObjectives && <p className="text-sm text-destructive">{errors.learningObjectives}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Skills Development *</label>
                  <select
                    value={formData.skillsDevelopment}
                    onChange={(e) => handleInputChange("skillsDevelopment", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate skills development</option>
                    {ratingOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.skillsDevelopment && <p className="text-sm text-destructive">{errors.skillsDevelopment}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Work Environment *</label>
                  <select
                    value={formData.workEnvironment}
                    onChange={(e) => handleInputChange("workEnvironment", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate work environment</option>
                    {ratingOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.workEnvironment && <p className="text-sm text-destructive">{errors.workEnvironment}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Quality of Supervision *</label>
                  <select
                    value={formData.supervision}
                    onChange={(e) => handleInputChange("supervision", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate supervision quality</option>
                    {ratingOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.supervision && <p className="text-sm text-destructive">{errors.supervision}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Workload Appropriateness *</label>
                  <select
                    value={formData.workload}
                    onChange={(e) => handleInputChange("workload", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate workload appropriateness</option>
                    {agreementOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.workload && <p className="text-sm text-destructive">{errors.workload}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Relevance to Academic Studies *</label>
                  <select
                    value={formData.relevanceToStudies}
                    onChange={(e) => handleInputChange("relevanceToStudies", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate relevance to studies</option>
                    {ratingOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.relevanceToStudies && <p className="text-sm text-destructive">{errors.relevanceToStudies}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Impact on Career Goals *</label>
                  <select
                    value={formData.careerImpact}
                    onChange={(e) => handleInputChange("careerImpact", e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-colors file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="">Rate career impact</option>
                    {ratingOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.careerImpact && <p className="text-sm text-destructive">{errors.careerImpact}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Feedback Section */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Feedback</CardTitle>
              <CardDescription>
                Please provide detailed feedback about your internship experience.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-medium">What were the main strengths of your internship?</label>
                  <Textarea
                    placeholder="Describe the positive aspects of your internship experience..."
                    rows={3}
                    value={formData.strengths}
                    onChange={(e) => handleInputChange("strengths", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">{formData.strengths.length}/1000 characters</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">What areas could be improved?</label>
                  <Textarea
                    placeholder="Suggest areas for improvement..."
                    rows={3}
                    value={formData.improvements}
                    onChange={(e) => handleInputChange("improvements", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">{formData.improvements.length}/1000 characters</p>
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2">
                  <label className="text-sm font-medium">Would you recommend this internship to other students?</label>
                  <Textarea
                    placeholder="Explain your recommendation and reasons..."
                    rows={3}
                    value={formData.recommendations}
                    onChange={(e) => handleInputChange("recommendations", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">{formData.recommendations.length}/1000 characters</p>
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2">
                  <label className="text-sm font-medium">Additional Comments</label>
                  <Textarea
                    placeholder="Any other comments or feedback..."
                    rows={3}
                    value={formData.additionalComments}
                    onChange={(e) => handleInputChange("additionalComments", e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">{formData.additionalComments.length}/1000 characters</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center">
            <Button type="submit" size="lg" disabled={isSubmitting} className="bg-gray-200 min-w-48">
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Submit Assessment
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  )
}

export default StudentAssessmentForm
