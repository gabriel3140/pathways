"use client"

import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Star, Building, User, Calendar, Clock, CheckCircle, AlertCircle } from "lucide-react"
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

const skills = [
  { name: "Technical Skills", category: "Technical" },
  { name: "Communication", category: "Soft Skills" },
  { name: "Problem Solving", category: "Soft Skills" },
  { name: "Teamwork", category: "Soft Skills" },
  { name: "Initiative", category: "Work Ethic" },
  { name: "Adaptability", category: "Work Ethic" },
  { name: "Time Management", category: "Work Ethic" },
  { name: "Leadership", category: "Soft Skills" },
  { name: "Attention to Detail", category: "Work Ethic" },
  { name: "Professionalism", category: "Work Ethic" },
  { name: "Learning Ability", category: "Technical" },
  { name: "Creativity", category: "Soft Skills" }
]

const performanceQuestions = [
  {
    id: "work_quality",
    question: "How would you rate the overall quality of work produced by the intern?",
    options: ["Exceptional", "Very Good", "Good", "Satisfactory", "Needs Improvement"]
  },
  {
    id: "meets_deadlines",
    question: "How well did the intern meet project deadlines?",
    options: ["Always", "Mostly", "Sometimes", "Rarely", "Never"]
  },
  {
    id: "follows_instructions",
    question: "How well did the intern follow instructions and guidelines?",
    options: ["Excellent", "Very Good", "Good", "Fair", "Poor"]
  },
  {
    id: "independence",
    question: "How independently did the intern work?",
    options: ["Very Independent", "Mostly Independent", "Moderately Independent", "Needs Guidance", "Requires Constant Supervision"]
  },
  {
    id: "attendance",
    question: "How was the intern's attendance and punctuality?",
    options: ["Excellent", "Very Good", "Good", "Fair", "Poor"]
  }
]

export default function PartnerEvaluationForm() {
  const navigate = useNavigate()
  const [studentData, setStudentData] = useState(null)
  const [ratings, setRatings] = useState({})
  const [performanceRatings, setPerformanceRatings] = useState({})
  const [formData, setFormData] = useState({
    studentName: "",
    studentId: "",
    companyName: "",
    supervisorName: "",
    supervisorTitle: "",
    internshipPeriod: "",
    overallRating: "",
    wouldRecommend: "",
    comments: "",
    improvements: "",
    futureOpportunities: false,
    strengths: "",
    challenges: "",
    learningOutcomes: "",
    companyRecommendation: "",
    additionalFeedback: ""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Load student data from localStorage on component mount
  useEffect(() => {
    const storedStudentData = localStorage.getItem('evaluation_student_data')
    if (storedStudentData) {
      try {
        const data = JSON.parse(storedStudentData)
        setStudentData(data)
        
        // Auto-populate form with student data
        setFormData(prev => ({
          ...prev,
          studentName: data.name || "",
          studentId: data.studentId || "",
          companyName: data.company || "",
          internshipPeriod: `${data.startDate ? new Date(data.startDate).toLocaleDateString() : ''} - ${data.endDate ? new Date(data.endDate).toLocaleDateString() : ''}`
        }))
      } catch (err) {
        console.error("Error parsing student data:", err)
        setError("Failed to load student data")
      }
    } else {
      setError("No student data found. Please go back to the ongoing OJT page and click 'Mark Completed'.")
    }
  }, [])

  const handleRatingChange = (skill, rating) => {
    setRatings((prev) => ({ ...prev, [skill]: rating }))
  }

  const handlePerformanceRatingChange = (questionId, rating) => {
    setPerformanceRatings((prev) => ({ ...prev, [questionId]: rating }))
  }

  const StarRating = ({ skill, rating, onChange }) => {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium min-w-[120px]">{skill}</span>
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

  const PerformanceQuestion = ({ question, rating, onChange }) => {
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
      // Prepare evaluation data for API submission
      const evaluationData = {
        ojt_id: studentData.ojt_id || studentData.id, // Required field
        student_id: studentData.studentId || studentData.student_id,
        partner_id: studentData.partnerId || studentData.partner_id,
        company_name: studentData.companyName || studentData.company_name,
        position: studentData.position || "",
        start_date: studentData.startDate || studentData.start_date,
        end_date: studentData.endDate || studentData.end_date,
        
        // Overall Experience
        overall_rating: formData.overallRating,
        would_recommend: formData.wouldRecommend,
        experience_met_expectations: formData.experienceMetExpectations,
        
        // Work Environment ratings
        work_environment_rating: parseInt(formData.workEnvironmentRating) || null,
        supervisor_support_rating: parseInt(formData.supervisorSupportRating) || null,
        team_collaboration_rating: parseInt(formData.teamCollaborationRating) || null,
        work_life_balance_rating: parseInt(formData.workLifeBalanceRating) || null,
        
        // Learning & Development ratings
        learning_opportunities_rating: parseInt(formData.learningOpportunitiesRating) || null,
        skill_development_rating: parseInt(formData.skillDevelopmentRating) || null,
        career_guidance_rating: parseInt(formData.careerGuidanceRating) || null,
        training_quality_rating: parseInt(formData.trainingQualityRating) || null,
        
        // Company Culture ratings
        company_culture_rating: parseInt(formData.companyCultureRating) || null,
        communication_rating: parseInt(formData.communicationRating) || null,
        diversity_inclusion_rating: parseInt(formData.diversityInclusionRating) || null,
        innovation_rating: parseInt(formData.innovationRating) || null,
        
        // Specific Feedback
        strengths: formData.strengths,
        areas_for_improvement: formData.improvements,
        most_valuable_experience: formData.learningOutcomes,
        challenges_faced: formData.challenges,
        suggestions_for_improvement: formData.companyRecommendation,
        
        // Additional Comments
        additional_comments: formData.additionalFeedback,
        
        // Contact Information
        contact_permission: formData.contactPermission || false,
        follow_up_interest: formData.followUpInterest || false,
        
        // Status
        status: 'submitted'
      }
      
      console.log("Partner Evaluation Submitted:", evaluationData)
      
      // Send evaluation data to API
      const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');
      
      // Helper function for authenticated API calls
      async function fetchJSON(url, options = {}) {
        const partnerToken = localStorage.getItem("partner_token");
        const userToken = localStorage.getItem("user_token");
        const userType = localStorage.getItem("user_type");
        
        const headers = {
          Accept: "application/json",
          ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
          ...(options.headers || {}),
        };
        
        if (partnerToken && userType === "partner") {
          const authToken = partnerToken.startsWith("Bearer ") ? partnerToken : `Bearer ${partnerToken}`;
          headers["Authorization"] = authToken;
        } else if (userToken && userType !== "partner") {
          const authToken = userToken.startsWith("Bearer ") ? userToken : `Bearer ${userToken}`;
          headers["Authorization"] = authToken;
        }
        
        const res = await fetch(url, {
          ...options,
          headers,
        });
        
        const ct = res.headers.get("content-type") || "";
        const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
        
        if (!res.ok) {
          throw new Error(data?.message || `HTTP ${res.status}`);
        }
        return data;
      }
      
      // Submit evaluation data
      try {
        await fetchJSON(`${API_BASE}/api/partner-evaluations`, {
          method: "POST",
          body: JSON.stringify(evaluationData)
        });
        console.log("Evaluation submitted successfully to API");
      } catch (apiError) {
        console.warn("Failed to submit evaluation to API:", apiError);
        // Continue with local completion tracking even if API fails
      }
      
      // Mark OJT as completed
      if (studentData?.id) {
        // Update ongoing OJT status to completed via API
        try {
          await fetchJSON(`${API_BASE}/api/ongoing-ojts/${studentData.ojt_id || studentData.id}/status`, {
            method: "PUT",
            body: JSON.stringify({
              status: "completed",
              actual_end_date: new Date().toISOString().split('T')[0],
              hours_completed: studentData.requiredHours || 200
            })
          });
          console.log("Ongoing OJT status updated to completed:", studentData.ojt_id || studentData.id);
        } catch (ojtStatusError) {
          console.warn("Failed to update ongoing OJT status:", ojtStatusError);
        }
        
        // Update application status to completed via API
        try {
          console.log("Attempting to update application status:", {
            applicationId: studentData.application_id || studentData.id,
            url: `${API_BASE}/api/applications/${studentData.application_id || studentData.id}`,
            status: "completed",
            studentData: studentData
          });
          
          const response = await fetchJSON(`${API_BASE}/api/applications/${studentData.application_id || studentData.id}`, {
            method: "PATCH",
            body: JSON.stringify({
              status: "completed"
            })
          });
          
          console.log("Application status update response:", response);
          console.log("Application status updated to completed:", studentData.id);
        } catch (statusError) {
          console.error("Failed to update application status:", statusError);
          console.error("Error details:", {
            message: statusError.message,
            stack: statusError.stack
          });
          // Continue with local completion tracking even if API fails
        }
        
        // Also mark this student as completed in localStorage
        const completedStudents = JSON.parse(localStorage.getItem('completed_students') || '[]');
        const studentId = studentData.application_id || studentData.id;
        if (!completedStudents.includes(studentId)) {
          completedStudents.push(studentId);
          localStorage.setItem('completed_students', JSON.stringify(completedStudents));
          console.log("Marked student as completed in localStorage:", studentId);
        }
      }
      
      setSuccess("Evaluation submitted successfully! The student's OJT has been marked as completed.")
      
      // Clear the stored student data
      localStorage.removeItem('evaluation_student_data')
      
      // Redirect back to ongoing OJT page after a delay
      setTimeout(() => {
        navigate('/ongoing')
      }, 2000)
      
    } catch (err) {
      console.error("Error submitting evaluation:", err)
      setError("Failed to submit evaluation. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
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

          {/* Student Information Card */}
          {studentData && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Student Information
                </CardTitle>
                <CardDescription>
                  Review the student details before proceeding with the evaluation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.name}</p>
                      <p className="text-xs text-gray-500">Student Name</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.company}</p>
                      <p className="text-xs text-gray-500">Company</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.position}</p>
                      <p className="text-xs text-gray-500">Position</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.hoursCompleted || 0} / {studentData.requiredHours || 200}</p>
                      <p className="text-xs text-gray-500">Hours Completed</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.program || 'N/A'}</p>
                      <p className="text-xs text-gray-500">Program</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{studentData.yearLevel || 'N/A'}</p>
                      <p className="text-xs text-gray-500">Year Level</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="w-full max-w-none mx-auto" style={{ minWidth: 0 }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Partner Evaluation Form
              </CardTitle>
              <CardDescription>
                Please evaluate the intern's performance during their internship period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="studentName">Student Name</Label>
                      <Input
                        id="studentName"
                        value={formData.studentName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, studentName: e.target.value }))}
                        placeholder="Enter student's full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studentId">Student ID</Label>
                      <Input
                        id="studentId"
                        value={formData.studentId}
                        onChange={(e) => setFormData((prev) => ({ ...prev, studentId: e.target.value }))}
                        placeholder="Enter student ID"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        value={formData.companyName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, companyName: e.target.value }))}
                        placeholder="Enter company name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="internshipPeriod">Internship Period</Label>
                      <Input
                        id="internshipPeriod"
                        value={formData.internshipPeriod}
                        onChange={(e) => setFormData((prev) => ({ ...prev, internshipPeriod: e.target.value }))}
                        placeholder="e.g., June 2024 - August 2024"
                      />
                    </div>
                  </div>
                </div>

                {/* Supervisor Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Supervisor Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="supervisorName">Supervisor Name</Label>
                      <Input
                        id="supervisorName"
                        value={formData.supervisorName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, supervisorName: e.target.value }))}
                        placeholder="Enter supervisor's name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supervisorTitle">Supervisor Title</Label>
                      <Input
                        id="supervisorTitle"
                        value={formData.supervisorTitle}
                        onChange={(e) => setFormData((prev) => ({ ...prev, supervisorTitle: e.target.value }))}
                        placeholder="Enter supervisor's job title"
                      />
                    </div>
                  </div>
                </div>

                {/* Skills Assessment */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Skills Assessment</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please rate the intern's performance in the following areas (1 = Poor, 5 = Excellent)
                  </p>
                  
                  {/* Group skills by category */}
                  {['Technical', 'Soft Skills', 'Work Ethic'].map(category => (
                    <div key={category} className="space-y-3">
                      <h4 className="text-md font-medium text-gray-700">{category}</h4>
                      <div className="space-y-3 pl-4">
                        {skills.filter(skill => skill.category === category).map((skill) => (
                          <StarRating
                            key={skill.name}
                            skill={skill.name}
                            rating={ratings[skill.name] || 0}
                            onChange={(rating) => handleRatingChange(skill.name, rating)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Performance Questions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Performance Assessment</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please answer the following questions about the intern's performance
                  </p>
                  <div className="space-y-6">
                    {performanceQuestions.map((question) => (
                      <PerformanceQuestion
                        key={question.id}
                        question={question}
                        rating={performanceRatings[question.id] || ""}
                        onChange={(rating) => handlePerformanceRatingChange(question.id, rating)}
                      />
                    ))}
                  </div>
                </div>

                {/* Overall Assessment */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Overall Assessment</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Overall Performance Rating</Label>
                      <RadioGroup
                        value={formData.overallRating}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, overallRating: value }))}
                      >
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="excellent" id="excellent" />
                            <Label htmlFor="excellent">Excellent - Exceeded expectations in all areas</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="very-good" id="very-good" />
                            <Label htmlFor="very-good">Very Good - Met expectations and exceeded in some areas</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="good" id="good" />
                            <Label htmlFor="good">Good - Met expectations consistently</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="satisfactory" id="satisfactory" />
                            <Label htmlFor="satisfactory">Satisfactory - Met basic expectations</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="needs-improvement" id="needs-improvement" />
                            <Label htmlFor="needs-improvement">Needs Improvement - Below expectations</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label>Would you recommend this student for future opportunities?</Label>
                      <RadioGroup
                        value={formData.wouldRecommend}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, wouldRecommend: value }))}
                      >
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="highly-recommend" id="highly-recommend" />
                            <Label htmlFor="highly-recommend">Highly Recommend - Outstanding candidate for any role</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="recommend" id="recommend" />
                            <Label htmlFor="recommend">Recommend - Good candidate for similar roles</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="recommend-with-reservations" id="recommend-with-reservations" />
                            <Label htmlFor="recommend-with-reservations">Recommend with Reservations - Suitable with additional training</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="neutral" id="neutral" />
                            <Label htmlFor="neutral">Neutral - Neither recommend nor discourage</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="not-recommend" id="not-recommend" />
                            <Label htmlFor="not-recommend">Would Not Recommend - Not suitable for similar roles</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label>Would you consider hiring this student for a full-time position?</Label>
                      <RadioGroup
                        value={formData.companyRecommendation}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, companyRecommendation: value }))}
                      >
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="definitely-hire" id="definitely-hire" />
                            <Label htmlFor="definitely-hire">Definitely - Would hire immediately</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="consider-hire" id="consider-hire" />
                            <Label htmlFor="consider-hire">Consider - Would consider for appropriate role</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="maybe-hire" id="maybe-hire" />
                            <Label htmlFor="maybe-hire">Maybe - Would consider with additional development</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="not-hire" id="not-hire" />
                            <Label htmlFor="not-hire">No - Would not consider for full-time position</Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label>Would you be interested in future internship opportunities with this student?</Label>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="futureOpportunities"
                          checked={formData.futureOpportunities}
                          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, futureOpportunities: checked }))}
                        />
                        <Label htmlFor="futureOpportunities">Yes, I would be interested in future opportunities with this student</Label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comments and Feedback */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Additional Feedback</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="strengths">Student's Key Strengths</Label>
                      <Textarea
                        id="strengths"
                        value={formData.strengths}
                        onChange={(e) => setFormData((prev) => ({ ...prev, strengths: e.target.value }))}
                        placeholder="What were the student's main strengths and positive qualities?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="challenges">Areas of Challenge</Label>
                      <Textarea
                        id="challenges"
                        value={formData.challenges}
                        onChange={(e) => setFormData((prev) => ({ ...prev, challenges: e.target.value }))}
                        placeholder="What challenges did the student face during the internship?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="learningOutcomes">Learning Outcomes</Label>
                      <Textarea
                        id="learningOutcomes"
                        value={formData.learningOutcomes}
                        onChange={(e) => setFormData((prev) => ({ ...prev, learningOutcomes: e.target.value }))}
                        placeholder="What did the student learn and achieve during the internship?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="improvements">Areas for Improvement</Label>
                      <Textarea
                        id="improvements"
                        value={formData.improvements}
                        onChange={(e) => setFormData((prev) => ({ ...prev, improvements: e.target.value }))}
                        placeholder="What areas could the student improve on for future opportunities?"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="comments">General Comments</Label>
                      <Textarea
                        id="comments"
                        value={formData.comments}
                        onChange={(e) => setFormData((prev) => ({ ...prev, comments: e.target.value }))}
                        placeholder="Please provide any additional comments about the intern's performance..."
                        rows={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="additionalFeedback">Additional Feedback for the Student</Label>
                      <Textarea
                        id="additionalFeedback"
                        value={formData.additionalFeedback}
                        onChange={(e) => setFormData((prev) => ({ ...prev, additionalFeedback: e.target.value }))}
                        placeholder="Any additional feedback or advice you'd like to share with the student..."
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between gap-4 pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => navigate('/ongoing')}
                  >
                    Back to Ongoing OJT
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
                      {loading ? "Submitting..." : "Submit Evaluation & Complete OJT"}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
