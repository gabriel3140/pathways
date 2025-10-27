"use client"

import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Studentsnavbar from "../components/studentsnavbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Star, Building, User, Calendar, Clock, CheckCircle, AlertCircle, Eye, Lock } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getApiBase } from "@/lib/apiBase"

// Custom RadioGroup with toggleable selection
function RadioGroup({ value, onValueChange, children }) {
  const clonedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child
    if (child.type.displayName === "RadioGroupItem") {
      const isSelected = child.props.value === value
      return React.cloneElement(child, {
        checked: isSelected,
        onClick: () => {
          if (isSelected) {
            onValueChange("") // Deselect if clicked again
          } else {
            onValueChange(child.props.value)
          }
        },
        name: child.props.name || "radio-group",
      })
    }
    return child
  })
  return <div>{clonedChildren}</div>
}

// Custom RadioGroupItem component
function RadioGroupItem({ value, checked, onClick, id, name }) {
  return (
    <input
      type="radio"
      id={id || value}
      value={value}
      checked={checked}
      onChange={() => {}} // no-op to suppress React warning
      onClick={onClick}
      name={name}
      className="cursor-pointer"
      style={{ marginRight: 8 }}
    />
  )
}
RadioGroupItem.displayName = "RadioGroupItem"

// Custom Checkbox component
function Checkbox({ id, checked, onCheckedChange }) {
  return (
    <input
      type="checkbox"
      id={id}
      checked={checked}
      onChange={(e) => onCheckedChange(e.target.checked)}
      className="cursor-pointer"
      style={{ width: 16, height: 16 }}
    />
  )
}

const experienceAreas = [
  { name: "Work Environment", category: "Environment" },
  { name: "Supervisor Support", category: "Support" },
  { name: "Team Collaboration", category: "Support" },
  { name: "Learning Opportunities", category: "Learning" },
  { name: "Skill Development", category: "Learning" },
  { name: "Career Guidance", category: "Learning" },
  { name: "Training Quality", category: "Learning" },
  { name: "Company Culture", category: "Environment" },
  { name: "Communication", category: "Environment" },
  { name: "Work-Life Balance", category: "Environment" },
  { name: "Innovation & Creativity", category: "Environment" },
  { name: "Diversity & Inclusion", category: "Environment" }
]

const companyQuestions = [
  {
    id: "overall_experience",
    question: "How would you rate your overall internship experience?",
    options: ["Excellent", "Very Good", "Good", "Fair", "Poor"]
  },
  {
    id: "meets_expectations",
    question: "Did your internship experience meet your expectations?",
    options: ["Exceeded Expectations", "Met Expectations", "Somewhat Met", "Below Expectations", "Far Below Expectations"]
  },
  {
    id: "workload_balance",
    question: "How was the workload balance during your internship?",
    options: ["Perfect Balance", "Mostly Balanced", "Sometimes Heavy", "Often Heavy", "Always Overwhelming"]
  },
  {
    id: "supervisor_availability",
    question: "How available was your supervisor for guidance and support?",
    options: ["Always Available", "Mostly Available", "Sometimes Available", "Rarely Available", "Never Available"]
  },
  {
    id: "company_reputation",
    question: "How would you rate the company's reputation and professionalism?",
    options: ["Excellent", "Very Good", "Good", "Fair", "Poor"]
  }
]

const recommendationQuestions = [
  {
    id: "recommend_company",
    question: "Would you recommend this company to other students?",
    options: ["Highly Recommend", "Recommend", "Neutral", "Would Not Recommend", "Strongly Disrecommend"]
  },
  {
    id: "future_opportunities",
    question: "Would you be interested in future opportunities with this company?",
    options: ["Definitely Yes", "Probably Yes", "Maybe", "Probably No", "Definitely No"]
  },
  {
    id: "refer_friends",
    question: "Would you refer friends or classmates to this company?",
    options: ["Definitely Yes", "Probably Yes", "Maybe", "Probably No", "Definitely No"]
  }
]

export default function StudentEvaluationForm() {
  const navigate = useNavigate()
  const [studentData, setStudentData] = useState(null)
  const [partnerEvaluation, setPartnerEvaluation] = useState(null)
  const [ratings, setRatings] = useState({})
  const [companyRatings, setCompanyRatings] = useState({})
  const [recommendationRatings, setRecommendationRatings] = useState({})
  const [formData, setFormData] = useState({
    companyName: "",
    position: "",
    internshipPeriod: "",
    supervisorName: "",
    overallRating: "",
    wouldRecommend: "",
    experienceHighlights: "",
    challenges: "",
    learningOutcomes: "",
    suggestions: "",
    additionalComments: "",
    contactPermission: false,
    followUpInterest: false
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [canEvaluate, setCanEvaluate] = useState(false)

  // Load student data and check if evaluation is available
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user_data") || "{}")
    const studentId = userData.studentId
    
    if (!studentId) {
      setError("Student ID not found. Please log in again.")
      return
    }

    // Check if student has completed OJT and can evaluate
    checkEvaluationAvailability(studentId)
  }, [])

    const checkEvaluationAvailability = async (studentId) => {
    try {
      // Check if student can evaluate using the new API
      const API_BASE = getApiBase()
      const response = await fetch(`${API_BASE}/student-evaluations/check/${studentId}`)
      const data = await response.json()
      
      if (data.success && data.can_evaluate) {
        if (data.has_evaluated) {
          setError("You have already submitted an evaluation for this OJT program.")
          return
        }
        
        const latestOjt = data.latest_ojt
        setStudentData(latestOjt)
        setCanEvaluate(true)
        
        // Auto-populate form with OJT data
        setFormData(prev => ({
          ...prev,
          companyName: latestOjt.company_name || "",
          position: latestOjt.position || "",
          internshipPeriod: `${latestOjt.start_date ? new Date(latestOjt.start_date).toLocaleDateString() : ''} - ${latestOjt.actual_end_date ? new Date(latestOjt.actual_end_date).toLocaleDateString() : ''}`
        }))
        
        // Try to fetch partner evaluation if available
        fetchPartnerEvaluation(latestOjt.id)
      } else {
        setError(data.message || "You must complete an OJT program before you can evaluate the company.")
      }
    } catch (err) {
      console.error("Error checking evaluation availability:", err)
      setError("Failed to check evaluation availability. Please try again.")
    }
  }

  const fetchPartnerEvaluation = async (ojtId) => {
    try {
      // This would fetch the partner's evaluation of the student
      // For now, we'll simulate this
      console.log("Fetching partner evaluation for OJT ID:", ojtId)
      // In a real implementation, you'd call an API endpoint here
    } catch (err) {
      console.error("Error fetching partner evaluation:", err)
    }
  }

  const handleRatingChange = (area, rating) => {
    setRatings((prev) => ({ ...prev, [area]: rating }))
  }

  const handleCompanyRatingChange = (questionId, rating) => {
    setCompanyRatings((prev) => ({ ...prev, [questionId]: rating }))
  }

  const handleRecommendationRatingChange = (questionId, rating) => {
    setRecommendationRatings((prev) => ({ ...prev, [questionId]: rating }))
  }

  const StarRating = ({ area, rating, onChange }) => {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium min-w-[140px]">{area}</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="focus:outline-none"
            >
              <Star
                className={`w-5 h-5 ${
                  star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
        <span className="text-sm text-gray-500 ml-2">{rating > 0 && `${rating}/5`}</span>
      </div>
    )
  }

  const QuestionComponent = ({ question, rating, onChange }) => {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">{question.question}</Label>
        <RadioGroup
          value={rating}
          onValueChange={onChange}
        >
          <div className="grid grid-cols-1 gap-2">
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`${question.id}-${index}`} />
                <Label htmlFor={`${question.id}-${index}`} className="text-sm">{option}</Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    
    try {
      // Prepare evaluation data
      const evaluationData = {
        student_id: studentData?.student_id,
        company_name: formData.companyName,
        position: formData.position,
        internship_period: formData.internshipPeriod,
        supervisor_name: formData.supervisorName,
        start_date: studentData?.start_date || "",
        end_date: studentData?.actual_end_date || "",
        hours_completed: studentData?.hours_completed || 0,
        required_hours: studentData?.required_hours || 200,
        
        // Experience ratings
        experience_ratings: ratings,
        
        // Company questions
        company_ratings: companyRatings,
        
        // Recommendation questions
        recommendation_ratings: recommendationRatings,
        
        // Overall assessment
        overall_rating: formData.overallRating,
        would_recommend: formData.wouldRecommend,
        
        // Comments and feedback
        experience_highlights: formData.experienceHighlights,
        challenges: formData.challenges,
        learning_outcomes: formData.learningOutcomes,
        suggestions: formData.suggestions,
        additional_comments: formData.additionalComments,
        
        // Permissions
        contact_permission: formData.contactPermission,
        follow_up_interest: formData.followUpInterest,
        
        // Status
        status: "submitted"
      }
      
      console.log("Student Evaluation Submitted:", evaluationData)
      
      // Submit evaluation to API
      const API_BASE = getApiBase()
      const response = await fetch(`${API_BASE}/student-evaluations/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(evaluationData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        setSuccess(result.message || "Evaluation submitted successfully! Thank you for your feedback.")
        
        // Redirect back to student dashboard after a delay
        setTimeout(() => {
          navigate('/student-ongoing-ojt')
        }, 2000)
      } else {
        setError(result.message || "Failed to submit evaluation. Please try again.")
      }
      
    } catch (err) {
      console.error("Error submitting evaluation:", err)
      setError("Failed to submit evaluation. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (!canEvaluate) {
    return (
      <div className="flex h-screen flex-col">
        <Studentsnavbar />
        <main className="flex-1 overflow-auto p-6 bg-gray-50 min-w-0 flex items-center justify-center">
            <Card className="w-full max-w-md">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-yellow-100 rounded-full w-fit">
                  <Lock className="w-8 h-8 text-yellow-600" />
                </div>
                <CardTitle>Evaluation Not Available</CardTitle>
                <CardDescription>
                  You must complete an OJT program before you can evaluate the company.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  Complete your internship program and wait for your supervisor to mark it as completed.
                </p>
                <Button 
                  onClick={() => navigate('/student-ongoing-ojt')}
                  className="w-full"
                >
                  View My OJT Programs
                </Button>
              </CardContent>
            </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <Studentsnavbar />
      <main className="flex-1 overflow-auto p-6 bg-gray-50 min-w-0">
          {/* Error/Success Messages */}
          {error && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-700">{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert className="mb-6 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">{success}</AlertDescription>
            </Alert>
          )}

          {/* Company Information Card */}
          {studentData && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Company Information
                </CardTitle>
                <CardDescription>
                  Review your internship details before providing your evaluation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.company_name}</p>
                      <p className="text-xs text-gray-500">Company</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.position}</p>
                      <p className="text-xs text-gray-500">Position</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.start_date ? new Date(studentData.start_date).toLocaleDateString() : 'N/A'} - {studentData.actual_end_date ? new Date(studentData.actual_end_date).toLocaleDateString() : 'N/A'}</p>
                      <p className="text-xs text-gray-500">Duration</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.hours_completed || 0} / {studentData.required_hours || 200}</p>
                      <p className="text-xs text-gray-500">Hours Completed</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <div>
                      <p className="text-sm font-medium">Completed</p>
                      <p className="text-xs text-gray-500">Status</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="w-full max-w-none mx-auto" style={{ minWidth: 0 }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Company & Internship Experience Evaluation
              </CardTitle>
              <CardDescription>
                Please share your honest feedback about your internship experience and the company
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        value={formData.companyName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, companyName: e.target.value }))}
                        placeholder="Enter company name"
                        readOnly
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="position">Position/Role</Label>
                      <Input
                        id="position"
                        value={formData.position}
                        onChange={(e) => setFormData((prev) => ({ ...prev, position: e.target.value }))}
                        placeholder="Enter your position"
                        readOnly
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="internshipPeriod">Internship Period</Label>
                      <Input
                        id="internshipPeriod"
                        value={formData.internshipPeriod}
                        onChange={(e) => setFormData((prev) => ({ ...prev, internshipPeriod: e.target.value }))}
                        placeholder="e.g., June 2024 - August 2024"
                        readOnly
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supervisorName">Supervisor Name</Label>
                      <Input
                        id="supervisorName"
                        value={formData.supervisorName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, supervisorName: e.target.value }))}
                        placeholder="Enter supervisor's name"
                      />
                    </div>
                  </div>
                </div>

                {/* Experience Assessment */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Experience Assessment</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please rate your experience in the following areas (1 = Poor, 5 = Excellent)
                  </p>
                  
                  {/* Group experiences by category */}
                  {['Environment', 'Support', 'Learning'].map(category => (
                    <div key={category} className="space-y-3">
                      <h4 className="text-md font-medium text-gray-700">{category}</h4>
                      <div className="space-y-3 pl-4">
                        {experienceAreas.filter(area => area.category === category).map((area) => (
                          <StarRating
                            key={area.name}
                            area={area.name}
                            rating={ratings[area.name] || 0}
                            onChange={(rating) => handleRatingChange(area.name, rating)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Company Questions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Company Experience Questions</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please answer the following questions about your experience with the company
                  </p>
                  <div className="space-y-6">
                    {companyQuestions.map((question) => (
                      <QuestionComponent
                        key={question.id}
                        question={question}
                        rating={companyRatings[question.id] || ""}
                        onChange={(rating) => handleCompanyRatingChange(question.id, rating)}
                      />
                    ))}
                  </div>
                </div>

                {/* Overall Assessment */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Overall Assessment</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Overall Experience Rating</Label>
                      <RadioGroup
                        value={formData.overallRating}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, overallRating: value }))}
                      >
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="excellent" id="excellent" />
                            <Label htmlFor="excellent">Excellent - Exceeded all expectations</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="very-good" id="very-good" />
                            <Label htmlFor="very-good">Very Good - Met and exceeded most expectations</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="good" id="good" />
                            <Label htmlFor="good">Good - Met expectations consistently</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="fair" id="fair" />
                            <Label htmlFor="fair">Fair - Met basic expectations</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="poor" id="poor" />
                            <Label htmlFor="poor">Poor - Below expectations</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label>Would you recommend this company to other students?</Label>
                      <RadioGroup
                        value={formData.wouldRecommend}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, wouldRecommend: value }))}
                      >
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="highly-recommend" id="highly-recommend" />
                            <Label htmlFor="highly-recommend">Highly Recommend - Outstanding company</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="recommend" id="recommend" />
                            <Label htmlFor="recommend">Recommend - Good company for internships</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="neutral" id="neutral" />
                            <Label htmlFor="neutral">Neutral - Neither recommend nor discourage</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="not-recommend" id="not-recommend" />
                            <Label htmlFor="not-recommend">Would Not Recommend - Not suitable for students</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                </div>

                {/* Recommendation Questions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Future Opportunities</h3>
                  <div className="space-y-6">
                    {recommendationQuestions.map((question) => (
                      <QuestionComponent
                        key={question.id}
                        question={question}
                        rating={recommendationRatings[question.id] || ""}
                        onChange={(rating) => handleRecommendationRatingChange(question.id, rating)}
                      />
                    ))}
                  </div>
                </div>

                {/* Detailed Feedback */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Detailed Feedback</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="experienceHighlights">Experience Highlights</Label>
                      <Textarea
                        id="experienceHighlights"
                        value={formData.experienceHighlights}
                        onChange={(e) => setFormData((prev) => ({ ...prev, experienceHighlights: e.target.value }))}
                        placeholder="What were the best parts of your internship experience?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="challenges">Challenges Faced</Label>
                      <Textarea
                        id="challenges"
                        value={formData.challenges}
                        onChange={(e) => setFormData((prev) => ({ ...prev, challenges: e.target.value }))}
                        placeholder="What challenges did you face during your internship?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="learningOutcomes">Learning Outcomes</Label>
                      <Textarea
                        id="learningOutcomes"
                        value={formData.learningOutcomes}
                        onChange={(e) => setFormData((prev) => ({ ...prev, learningOutcomes: e.target.value }))}
                        placeholder="What did you learn and achieve during your internship?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="suggestions">Suggestions for Improvement</Label>
                      <Textarea
                        id="suggestions"
                        value={formData.suggestions}
                        onChange={(e) => setFormData((prev) => ({ ...prev, suggestions: e.target.value }))}
                        placeholder="What suggestions do you have for improving the internship program?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="additionalComments">Additional Comments</Label>
                      <Textarea
                        id="additionalComments"
                        value={formData.additionalComments}
                        onChange={(e) => setFormData((prev) => ({ ...prev, additionalComments: e.target.value }))}
                        placeholder="Any additional comments about your internship experience..."
                        rows={4}
                      />
                    </div>
                  </div>
                </div>

                {/* Permissions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Permissions</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="contactPermission"
                          checked={formData.contactPermission}
                          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, contactPermission: checked }))}
                        />
                        <Label htmlFor="contactPermission">I give permission for the company to contact me for follow-up questions</Label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="followUpInterest"
                          checked={formData.followUpInterest}
                          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, followUpInterest: checked }))}
                        />
                        <Label htmlFor="followUpInterest">I am interested in future opportunities with this company</Label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between gap-4 pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => navigate('/student-ongoing-ojt')}
                  >
                    Back to My OJT Programs
                  </Button>
                  <div className="flex gap-4">
                    <Button 
                      type="button" 
                      variant="outline"
                      disabled={loading}
                    >
                      Save Draft
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded"
                      disabled={loading}
                    >
                      {loading ? "Submitting..." : "Submit Evaluation"}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
      </main>
    </div>
  )
}
