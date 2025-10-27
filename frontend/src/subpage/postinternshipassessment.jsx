"use client";

import React, { useState, useEffect } from "react";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Building2,
  Calendar,
  MapPin,
  User,
  Send,
  RefreshCw
} from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

/* helper */
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(`Non-JSON response (${res.status}).\n${text.slice(0, 500)}`);
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

function StarRating({ value, onChange, max = 5 }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          className={`p-1 rounded transition-colors ${
            i < value ? "text-yellow-400" : "text-gray-300"
          } hover:text-yellow-400`}
        >
          <Star className="h-6 w-6 fill-current" />
        </button>
      ))}
      <span className="ml-2 text-sm text-muted-foreground">
        {value} out of {max}
      </span>
    </div>
  );
}

export default function PostInternshipAssessment() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [userData, setUserData] = useState({});
  const [completedInternships, setCompletedInternships] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState(null);

  const [formData, setFormData] = useState({
    internship_id: "",
    student_id: "",
    company_name: "",
    position: "",
    start_date: "",
    end_date: "",
    
    // Overall Experience
    overall_rating: 0,
    would_recommend: "",
    experience_met_expectations: "",
    
    // Work Environment
    work_environment_rating: 0,
    supervisor_support_rating: 0,
    team_collaboration_rating: 0,
    work_life_balance_rating: 0,
    
    // Learning & Development
    learning_opportunities_rating: 0,
    skill_development_rating: 0,
    career_guidance_rating: 0,
    training_quality_rating: 0,
    
    // Company Culture
    company_culture_rating: 0,
    communication_rating: 0,
    diversity_inclusion_rating: 0,
    innovation_rating: 0,
    
    // Specific Feedback
    strengths: "",
    areas_for_improvement: "",
    most_valuable_experience: "",
    challenges_faced: "",
    suggestions_for_improvement: "",
    
    // Additional Comments
    additional_comments: "",
    
    // Contact Information
    contact_permission: false,
    follow_up_interest: false
  });

  useEffect(() => {
    // Load user data
    try {
      const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
      setUserData(parsed);
    } catch {
      setUserData({});
    }
  }, []);

  // Fetch completed internships when userData is loaded
  useEffect(() => {
    if (userData && Object.keys(userData).length > 0) {
      fetchCompletedInternships();
    }
  }, [userData]);

  const fetchCompletedInternships = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Check if user is logged in
      const userToken = localStorage.getItem("user_token");
      if (!userToken) {
        setError("Please log in first to view your completed internships.");
        setLoading(false);
        return;
      }
      
      const studentId = userData?.studentId || userData?.student_id || localStorage.getItem("student_id");
      
      // Debug logging
      console.log("UserData:", userData);
      console.log("Student ID found:", studentId);
      console.log("User token:", userToken);
      
      if (!studentId) {
        setError("No student ID found. Please complete your profile first.");
        setLoading(false);
        return;
      }

      // Fetch completed internships from the API
      const API_BASE = getApiBase();
      const data = await fetchJSON(`${API_BASE.replace(/\/$/, '')}/assessments/completed/${studentId}`);
      
      if (data?.internships) {
        setCompletedInternships(data.internships);
      } else {
        // Sample data for demonstration
        setCompletedInternships([
          {
            id: 1,
            company_name: "Tech Solutions Inc.",
            position: "Software Developer Intern",
            start_date: "2024-01-15",
            end_date: "2024-04-15",
            location: "Makati City",
            status: "completed"
          },
          {
            id: 2,
            company_name: "Acer",
            position: "Technician For Laptops",
            start_date: "2024-02-01",
            end_date: "2024-05-01",
            location: "Quezon City",
            status: "completed"
          },
          {
            id: 3,
            company_name: "Business Corp",
            position: "Marketing Assistant",
            start_date: "2024-03-01",
            end_date: "2024-06-01",
            location: "BGC Taguig",
            status: "completed"
          }
        ]);
      }
    } catch (e) {
      console.error("Error fetching completed internships:", e);
      setError(e.message || "Failed to load completed internships");
      // Set sample data for demonstration
      setCompletedInternships([
        {
          id: 1,
          company_name: "Tech Solutions Inc.",
          position: "Software Developer Intern",
          start_date: "2024-01-15",
          end_date: "2024-04-15",
          location: "Makati City",
          status: "completed"
        },
        {
          id: 2,
          company_name: "Acer",
          position: "Technician For Laptops",
          start_date: "2024-02-01",
          end_date: "2024-05-01",
          location: "Quezon City",
          status: "completed"
        },
        {
          id: 3,
          company_name: "Business Corp",
          position: "Marketing Assistant",
          start_date: "2024-03-01",
          end_date: "2024-06-01",
          location: "BGC Taguig",
          status: "completed"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleInternshipSelect = (internship) => {
    setSelectedInternship(internship);
    setFormData(prev => ({
      ...prev,
      internship_id: internship.id,
      student_id: userData?.studentId || userData?.student_id || localStorage.getItem("student_id"),
      company_name: internship.company_name,
      position: internship.position,
      start_date: internship.start_date,
      end_date: internship.end_date
    }));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedInternship) {
      setError("Please select an internship to evaluate.");
      return;
    }

    if (formData.overall_rating === 0) {
      setError("Please provide an overall rating.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      
      const payload = {
        ...formData,
        submitted_at: new Date().toISOString(),
        status: "pending_validation"
      };

      const API_BASE = getApiBase();
      const response = await fetchJSON(`${API_BASE}/assessments`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setSuccess(true);
      setFormData({
        internship_id: "",
        student_id: "",
        company_name: "",
        position: "",
        start_date: "",
        end_date: "",
        overall_rating: 0,
        would_recommend: "",
        experience_met_expectations: "",
        work_environment_rating: 0,
        supervisor_support_rating: 0,
        team_collaboration_rating: 0,
        work_life_balance_rating: 0,
        learning_opportunities_rating: 0,
        skill_development_rating: 0,
        career_guidance_rating: 0,
        training_quality_rating: 0,
        company_culture_rating: 0,
        communication_rating: 0,
        diversity_inclusion_rating: 0,
        innovation_rating: 0,
        strengths: "",
        areas_for_improvement: "",
        most_valuable_experience: "",
        challenges_faced: "",
        suggestions_for_improvement: "",
        additional_comments: "",
        contact_permission: false,
        follow_up_interest: false
      });
      setSelectedInternship(null);
      
    } catch (e) {
      console.error("Error submitting assessment:", e);
      setError(e.message || "Failed to submit assessment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Studentsnavbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-muted-foreground">Loading your completed internships...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Studentsnavbar />

      <main className="flex-1">
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-blue-600" />
              Post-Internship Assessment
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Help us improve the internship program by sharing your experience. 
              Your feedback will be forwarded to the OJT Coordinator for validation and will appear alongside partner evaluations in the evaluation feedback system.
            </p>
          </div>

          {error && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-red-800">
                    <AlertCircle className="h-5 w-5" />
                    <p>{error}</p>
                  </div>
                  {error.includes("log in") && (
                    <Button 
                      onClick={() => window.location.href = "/login"}
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Go to Login
                    </Button>
                  )}
                  {error.includes("complete your profile") && (
                    <Button 
                      onClick={() => window.location.href = "/profilesetup"}
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Complete Profile
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {success && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-5 w-5" />
                  <p>Assessment submitted successfully! Your feedback has been forwarded to the OJT Coordinator for validation and will appear in the evaluation feedback system.</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 1: Select Internship */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Step 1: Select Internship to Evaluate
              </CardTitle>
              <CardDescription>
                Choose the completed internship you would like to evaluate
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedInternships.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Completed Internships</h3>
                  <p className="text-muted-foreground">
                    You don't have any completed internships to evaluate yet.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {completedInternships.map((internship) => (
                    <Card 
                      key={internship.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedInternship?.id === internship.id 
                          ? "ring-2 ring-blue-500 bg-blue-50" 
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => handleInternshipSelect(internship)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <h3 className="font-semibold">{internship.company_name}</h3>
                            <p className="text-sm text-muted-foreground">{internship.position}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {internship.start_date} - {internship.end_date}
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {internship.location}
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline" className="bg-green-100 text-green-800">
                            Completed
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Assessment Form */}
          {selectedInternship && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Step 2: Complete Assessment Form
                  </CardTitle>
                  <CardDescription>
                    Evaluating: {selectedInternship.company_name} - {selectedInternship.position}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  
                  {/* Overall Experience */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Overall Experience</h3>
                    
                    <div className="space-y-2">
                      <Label>Overall Rating *</Label>
                      <StarRating 
                        value={formData.overall_rating} 
                        onChange={(value) => handleInputChange("overall_rating", value)} 
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Would you recommend this internship to other students? *</Label>
                      <RadioGroup 
                        value={formData.would_recommend} 
                        onValueChange={(value) => handleInputChange("would_recommend", value)}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="recommend-yes" />
                          <Label htmlFor="recommend-yes">Yes, definitely</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="maybe" id="recommend-maybe" />
                          <Label htmlFor="recommend-maybe">Maybe</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="recommend-no" />
                          <Label htmlFor="recommend-no">No</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label>Did your experience meet your expectations? *</Label>
                      <RadioGroup 
                        value={formData.experience_met_expectations} 
                        onValueChange={(value) => handleInputChange("experience_met_expectations", value)}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="exceeded" id="expectations-exceeded" />
                          <Label htmlFor="expectations-exceeded">Exceeded expectations</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="met" id="expectations-met" />
                          <Label htmlFor="expectations-met">Met expectations</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="below" id="expectations-below" />
                          <Label htmlFor="expectations-below">Below expectations</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>

                  {/* Work Environment */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Work Environment</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Work Environment</Label>
                        <StarRating 
                          value={formData.work_environment_rating} 
                          onChange={(value) => handleInputChange("work_environment_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Supervisor Support</Label>
                        <StarRating 
                          value={formData.supervisor_support_rating} 
                          onChange={(value) => handleInputChange("supervisor_support_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Team Collaboration</Label>
                        <StarRating 
                          value={formData.team_collaboration_rating} 
                          onChange={(value) => handleInputChange("team_collaboration_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Work-Life Balance</Label>
                        <StarRating 
                          value={formData.work_life_balance_rating} 
                          onChange={(value) => handleInputChange("work_life_balance_rating", value)} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Learning & Development */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Learning & Development</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Learning Opportunities</Label>
                        <StarRating 
                          value={formData.learning_opportunities_rating} 
                          onChange={(value) => handleInputChange("learning_opportunities_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Skill Development</Label>
                        <StarRating 
                          value={formData.skill_development_rating} 
                          onChange={(value) => handleInputChange("skill_development_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Career Guidance</Label>
                        <StarRating 
                          value={formData.career_guidance_rating} 
                          onChange={(value) => handleInputChange("career_guidance_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Training Quality</Label>
                        <StarRating 
                          value={formData.training_quality_rating} 
                          onChange={(value) => handleInputChange("training_quality_rating", value)} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Company Culture */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Company Culture</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Company Culture</Label>
                        <StarRating 
                          value={formData.company_culture_rating} 
                          onChange={(value) => handleInputChange("company_culture_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Communication</Label>
                        <StarRating 
                          value={formData.communication_rating} 
                          onChange={(value) => handleInputChange("communication_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Diversity & Inclusion</Label>
                        <StarRating 
                          value={formData.diversity_inclusion_rating} 
                          onChange={(value) => handleInputChange("diversity_inclusion_rating", value)} 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Innovation</Label>
                        <StarRating 
                          value={formData.innovation_rating} 
                          onChange={(value) => handleInputChange("innovation_rating", value)} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Specific Feedback */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Specific Feedback</h3>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>What were the main strengths of this internship? *</Label>
                        <Textarea
                          value={formData.strengths}
                          onChange={(e) => handleInputChange("strengths", e.target.value)}
                          placeholder="Describe the positive aspects of your internship experience..."
                          className="min-h-[100px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>What areas could be improved? *</Label>
                        <Textarea
                          value={formData.areas_for_improvement}
                          onChange={(e) => handleInputChange("areas_for_improvement", e.target.value)}
                          placeholder="Share suggestions for improvement..."
                          className="min-h-[100px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>What was your most valuable experience? *</Label>
                        <Textarea
                          value={formData.most_valuable_experience}
                          onChange={(e) => handleInputChange("most_valuable_experience", e.target.value)}
                          placeholder="Describe the most meaningful part of your internship..."
                          className="min-h-[100px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>What challenges did you face?</Label>
                        <Textarea
                          value={formData.challenges_faced}
                          onChange={(e) => handleInputChange("challenges_faced", e.target.value)}
                          placeholder="Describe any challenges you encountered..."
                          className="min-h-[100px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Suggestions for improving the internship program</Label>
                        <Textarea
                          value={formData.suggestions_for_improvement}
                          onChange={(e) => handleInputChange("suggestions_for_improvement", e.target.value)}
                          placeholder="Share your ideas for improving the internship program..."
                          className="min-h-[100px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Additional Comments</Label>
                        <Textarea
                          value={formData.additional_comments}
                          onChange={(e) => handleInputChange("additional_comments", e.target.value)}
                          placeholder="Any other thoughts or feedback..."
                          className="min-h-[100px]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Contact Information</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="contact_permission"
                          checked={formData.contact_permission}
                          onCheckedChange={(checked) => handleInputChange("contact_permission", checked)}
                        />
                        <Label htmlFor="contact_permission">
                          I give permission for the OJT Coordinator to contact me for follow-up questions
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="follow_up_interest"
                          checked={formData.follow_up_interest}
                          onCheckedChange={(checked) => handleInputChange("follow_up_interest", checked)}
                        />
                        <Label htmlFor="follow_up_interest">
                          I am interested in participating in follow-up surveys or interviews
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end pt-6 border-t">
                    <Button 
                      type="submit" 
                      disabled={submitting}
                      className="gap-2"
                    >
                      {submitting ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Submit Assessment
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
