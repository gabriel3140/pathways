"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, User, GraduationCap, Briefcase, MapPin, Star, Check, Sparkles, Save, X as CloseIcon } from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

/* ------------------------------------------------------------------
   Helper to guarantee JSON and surface HTML error pages when they occur
-------------------------------------------------------------------*/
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

/* ---------------------- Departments / Programs ---------------------- */
const DEPARTMENTS = ["SACE", "SABM", "SAHS"];
const DEPARTMENT_PROGRAMS = {
  SACE: ["Information Technology", "Computer Science", "Civil Engineering", "Architecture"],
  SABM: ["Accountancy", "Financial Management", "Marketing Management", "Tourism"],
  SAHS: ["Nursing", "Medical Technology", "Psychology"],
};
const LOCATIONS = [
  "Metro Manila","Quezon City","Makati City","Taguig City","Pasig City","Mandaluyong City","San Juan","Marikina City",
  "Caloocan City","Valenzuela City","Pasay City","Parañaque City","Las Piñas City","Muntinlupa City","Manila",
  "Lipa City","Batangas City","Tanauan City","Malvar","Sto Tomas","Cuenca","Ibaan","Rosario","San Jose","San Pascual","Talisay",
];

const PROGRAM_SKILLS = {
  // SACE
  "Information Technology": {
    tech: [
      "JavaScript","HTML/CSS","React","Node.js","TypeScript","REST APIs","Git/GitHub",
      "SQL/MySQL","NoSQL (MongoDB)","Postman","Linux","Docker","CI/CD Basics","Agile/Scrum",
    ],
    soft: ["Problem Solving","Attention to Detail","Communication","Teamwork","Adaptability"],
  },
  "Computer Science": {
    tech: [
      "Python","Java","C/C++","Data Structures & Algorithms","Discrete Math",
      "SQL","Machine Learning (Basics)","Data Analysis (Pandas)","Git/GitHub",
      "OOP","Operating Systems (Basics)","Algorithms Design",
    ],
    soft: ["Analytical Thinking","Problem Solving","Communication","Time Management","Research"],
  },
  "Civil Engineering": {
    tech: [
      "AutoCAD","Revit","STAAD (Basics)","Structural Analysis (Basics)",
      "Surveying Basics","Construction Estimating","MS Project (Basics)",
      "Materials Testing (Basics)","CAD Drafting Standards",
    ],
    soft: ["Attention to Detail","Teamwork","Communication","Time Management","Safety Awareness"],
  },
  "Architecture": {
    tech: [
      "AutoCAD","Revit","SketchUp","Lumion/Enscape","V-Ray","Photoshop","Illustrator",
      "InDesign","Rhino 3D","Grasshopper","BIM (Building Information Modeling)",
      "Drafting Standards","3D Modeling","Schematic Design","Space Planning",
      "Building Codes & Regulations","Construction Documentation","Site Analysis",
      "Environmental Design","Sustainable Design","Materials & Specifications",
      "Cost Estimation","Project Management (Basics)","Presentation Graphics",
    ],
    soft: [
      "Creativity","Attention to Detail","Communication","Collaboration","Client Orientation",
      "Visual Thinking","Spatial Awareness","Design Thinking","Presentation Skills",
      "Time Management","Project Coordination","Problem Solving","Innovation",
    ],
  },

  // SABM
  "Accountancy": {
    tech: [
      "Accounting Principles","Financial Reporting","Taxation (Basics)","Auditing (Basics)",
      "MS Excel (Pivot, VLOOKUP)","QuickBooks/SAP (Basics)","Bank Reconciliation",
    ],
    soft: ["Attention to Detail","Integrity","Time Management","Analytical Thinking","Communication"],
  },
  "Financial Management": {
    tech: [
      "Financial Modeling (Basics)","Investment Analysis (Basics)","Corporate Finance",
      "MS Excel (Formulas/Pivots)","Budgeting & Forecasting","Data Visualization",
    ],
    soft: ["Analytical Thinking","Attention to Detail","Communication","Time Management","Problem Solving"],
  },
  "Marketing Management": {
    tech: [
      "Social Media Management","Content Creation","Copywriting (Basics)","SEO Basics",
      "Google Analytics (Basics)","Canva/Adobe (Basics)","Email Marketing (Basics)","Market Research",
    ],
    soft: ["Creativity","Communication","Persuasion","Customer Orientation","Time Management"],
  },
  "Tourism": {
    tech: [
      "Customer Service Systems","Event Coordination (Basics)","Itinerary Planning",
      "Booking/Reservation Systems (Basics)","Hospitality Operations (Basics)",
    ],
    soft: ["Customer Service","Communication","Cultural Sensitivity","Teamwork","Problem Solving"],
  },

  // SAHS
  "Nursing": {
    tech: [
      "Vital Signs Monitoring","Patient Assessment","Infection Control","Medication Administration (Basics)",
      "EHR Documentation","BLS/CPR (Awareness)","Patient Education (Basics)",
    ],
    soft: ["Empathy","Communication","Teamwork","Stress Management","Attention to Detail"],
  },
  "Medical Technology": {
    tech: [
      "Clinical Chemistry (Basics)","Hematology (Basics)","Microbiology (Basics)",
      "Specimen Collection/Handling","Lab Safety & QA","Microscopy (Basics)","Data Recording",
    ],
    soft: ["Attention to Detail","Analytical Thinking","Communication","Teamwork","Professional Ethics"],
  },
  "Psychology": {
    tech: [
      "Research Methods","Survey Design","SPSS/Excel (Basics)","Interview Techniques (Basics)",
      "Report Writing","Data Cleaning (Basics)",
    ],
    soft: ["Empathy","Active Listening","Communication","Critical Thinking","Ethical Practice"],
  },
};

const PROGRAM_ROLES = {
  // SACE Programs
  "Information Technology": [
    "Software Developer Intern","Frontend Developer","Backend Developer","Full Stack Developer",
    "Mobile App Developer","Web Developer","DevOps Intern","QA Tester","Database Administrator",
    "System Administrator","IT Support Specialist","Network Administrator"
  ],
  "Computer Science": [
    "Software Engineer Intern","Algorithm Developer","Data Analyst","Machine Learning Intern",
    "Research Assistant","Software Developer","System Analyst","Cybersecurity Intern",
    "Database Developer","Technical Writer","Computer Programmer"
  ],
  "Civil Engineering": [
    "Civil Engineer Intern","Site Engineer","Structural Engineer","Project Engineer",
    "Construction Manager","CAD Technician","Surveyor","Quality Control Engineer",
    "Materials Testing Technician","Safety Engineer","Design Engineer"
  ],
  "Architecture": [
    "Architect Assistant","CAD Operator","Project Coordinator","Design Assistant",
    "Draftsperson","3D Visualization Specialist","BIM Coordinator","Site Inspector",
    "Junior Architect","Interior Design Assistant","Urban Planning Assistant"
  ],
  
  // SABM Programs
  "Accountancy": [
    "Accounting Assistant","Bookkeeper","Tax Preparer","Audit Intern","Financial Analyst",
    "Payroll Specialist","Accounts Payable Clerk","Accounts Receivable Clerk",
    "Cost Accountant","Internal Auditor","Financial Reporting Assistant"
  ],
  "Financial Management": [
    "Financial Analyst","Investment Analyst","Credit Analyst","Risk Analyst",
    "Portfolio Manager Assistant","Treasury Assistant","Corporate Finance Intern",
    "Budget Analyst","Financial Planning Assistant","Insurance Analyst"
  ],
  "Marketing Management": [
    "Marketing Assistant","Digital Marketing Intern","Social Media Manager",
    "Content Creator","Brand Assistant","Market Research Analyst","Sales Representative",
    "Advertising Assistant","Public Relations Assistant","Event Coordinator"
  ],
  "Tourism": [
    "Tour Guide","Travel Agent","Hotel Front Desk","Event Coordinator","Travel Consultant",
    "Tourism Assistant","Customer Service Representative","Reservation Agent",
    "Destination Specialist","Hospitality Assistant","Tourism Marketing Assistant"
  ],
  
  // SAHS Programs
  "Nursing": [
    "Nursing Assistant","Patient Care Assistant","Medical Assistant","Health Educator",
    "Community Health Worker","Clinical Assistant","Nursing Intern","Care Coordinator",
    "Health Screening Assistant","Patient Advocate","Wellness Coordinator"
  ],
  "Medical Technology": [
    "Medical Technologist Intern","Laboratory Technician","Clinical Laboratory Assistant",
    "Blood Bank Technician","Microbiology Technician","Chemistry Technician",
    "Hematology Technician","Quality Control Technician","Research Assistant",
    "Laboratory Information System Assistant","Specimen Processing Technician"
  ],
  "Psychology": [
    "Research Assistant","Counseling Assistant","Mental Health Assistant","Case Manager",
    "Behavioral Health Assistant","Psychological Assessment Assistant","Community Outreach Worker",
    "Crisis Intervention Assistant","Group Therapy Assistant","Psychological Research Intern"
  ]
};

/* Compute suggestions given program + department */
function getSuggestions(program, department) {
  const prog = PROGRAM_SKILLS[program || ""] || { tech: [], soft: [] };
  const uniq = (arr) => [...new Set(arr)];
  
  return {
    tech: uniq([...(prog.tech || [])]),
    soft: uniq([...(prog.soft || [])]),
  };
}

/* Compute role suggestions given program + department */
function getRoleSuggestions(program, department) {
  const programRoles = PROGRAM_ROLES[program || ""] || [];
  const uniq = (arr) => [...new Set(arr)];
  
  return programRoles;
}

export default function EditProfileModal({ isOpen, onClose, onSave }) {
  const API_BASE_URL = getApiBase();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileData, setProfileData] = useState({
    studentId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    university: "National University Lipa",
    department: "",
    academicProgram: "",
    technicalSkills: [],
    softSkills: [],
    preferredRoles: [],
    preferredLocations: [],
  });

  const [newTechSkill, setNewTechSkill] = useState("");
  const [newSoftSkill, setNewSoftSkill] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newLocation, setNewLocation] = useState("");
  
  // Password change states
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordError, setPasswordError] = useState("");

  // Load current user data when modal opens
  useEffect(() => {
    if (isOpen) {
      try {
        const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
        setProfileData({
          studentId: parsed?.studentId || parsed?.student_id || "",
          firstName: parsed?.firstName || parsed?.first_name || "",
          lastName: parsed?.lastName || parsed?.last_name || "",
          email: parsed?.email || "",
          phone: parsed?.phone || "",
          university: parsed?.university || parsed?.school_name || "National University Lipa",
          department: parsed?.department || "",
          academicProgram: parsed?.academicProgram || parsed?.academic_program || "",
          technicalSkills: parsed?.technicalSkills || parsed?.technical_skills || [],
          softSkills: parsed?.softSkills || parsed?.soft_skills || [],
          preferredRoles: parsed?.preferredRoles || parsed?.preferred_industries || [],
          preferredLocations: parsed?.preferredLocations || parsed?.preferred_locations || [],
        });
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    }
  }, [isOpen]);

  const addItem = (key, value) => {
    const v = (value || "").trim();
    if (!v) return;
    setProfileData((prev) => ({ ...prev, [key]: prev[key].includes(v) ? prev[key] : [...prev[key], v] }));
  };
  
  const removeItem = (key, value) => setProfileData((prev) => ({ ...prev, [key]: prev[key].filter((i) => i !== value) }));

  const suggestions = getSuggestions(profileData.academicProgram, profileData.department);
  const roleSuggestions = getRoleSuggestions(profileData.academicProgram, profileData.department);
  
  const addAllSuggested = (key, list) => {
    setProfileData((prev) => ({ ...prev, [key]: [...new Set([...(prev[key] || []), ...list])] }));
  };

  const handlePasswordChange = async () => {
    try {
      setPasswordError("");
      
      // Validate password fields
      if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
        setPasswordError("All password fields are required");
        return;
      }
      
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setPasswordError("New password and confirm password do not match");
        return;
      }
      
      if (passwordData.newPassword.length < 6) {
        setPasswordError("New password must be at least 6 characters long");
        return;
      }
      
      if (passwordData.currentPassword === passwordData.newPassword) {
        setPasswordError("New password must be different from current password");
        return;
      }

      setIsSubmitting(true);

      const payload = {
        student_id: profileData.studentId,
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      };

      const data = await fetchJSON(`${API_BASE_URL}/students/change-password`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      alert("Password changed successfully!");
      
      // Reset password form
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      setShowPasswordChange(false);
      
    } catch (error) {
      console.error("Password change failed:", error);
      setPasswordError(error.message || "Password change failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!profileData.studentId || !profileData.firstName || !profileData.lastName) {
      alert("Please fill in Student ID, First name, and Last name.");
      return;
    }
    
    // Validate school email
    if (profileData.email && !profileData.email.match(/^[a-zA-Z0-9._%+-]+@students\.nu-lipa\.edu\.ph$/)) {
      alert("Please use your school email address ending with @students.nu-lipa.edu.ph");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const payload = {
        student_id: profileData.studentId,
        first_name: profileData.firstName,
        last_name: profileData.lastName,
        email: profileData.email || "",
        phone: profileData.phone,
        password: "dummy_password", // We don't want to change password in edit mode
        school_name: profileData.university || "National University Lipa",
        department: profileData.department,
        academic_program: profileData.academicProgram,
        technical_skills: profileData.technicalSkills,
        soft_skills: profileData.softSkills,
        preferred_industries: profileData.preferredRoles,
        preferred_locations: profileData.preferredLocations,
      };

      await fetchJSON(`${API_BASE_URL}/students`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Update localStorage with new data
      localStorage.setItem("user_data", JSON.stringify({
        studentId: payload.student_id,
        student_id: payload.student_id,
        email: payload.email,
        firstName: payload.first_name,
        lastName: payload.last_name,
        first_name: payload.first_name,
        last_name: payload.last_name,
        phone: payload.phone,
        university: payload.school_name,
        school_name: payload.school_name,
        department: payload.department,
        academicProgram: payload.academic_program,
        academic_program: payload.academic_program,
        technicalSkills: payload.technical_skills,
        technical_skills: payload.technical_skills,
        softSkills: payload.soft_skills,
        soft_skills: payload.soft_skills,
        preferredRoles: payload.preferred_industries,
        preferred_industries: payload.preferred_industries,
        preferredLocations: payload.preferred_locations,
        preferred_locations: payload.preferred_locations,
      }));
      
      // Update display name
      localStorage.setItem("display_name", `${payload.first_name} ${payload.last_name}`.trim());

      // Dispatch custom event to notify other components that profile was updated
      window.dispatchEvent(new CustomEvent('profileUpdated'));

      onSave();
      onClose();
    } catch (e) {
      alert(e.message || "Save failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Edit Profile</h2>
            <Button variant="outline" onClick={onClose}>
              <CloseIcon className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" /> Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>First Name</Label>
                      <Input
                        value={profileData.firstName}
                        onChange={(e) => setProfileData((p) => ({ ...p, firstName: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label>Last Name</Label>
                      <Input
                        value={profileData.lastName}
                        onChange={(e) => setProfileData((p) => ({ ...p, lastName: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="name@students.nu-lipa.edu.ph"
                      value={profileData.email}
                      onChange={(e) => setProfileData((p) => ({ ...p, email: e.target.value }))}
                      className={profileData.email && !profileData.email.match(/^[a-zA-Z0-9._%+-]+@students\.nu-lipa\.edu\.ph$/) ? "border-red-500" : ""}
                    />
                    {profileData.email && !profileData.email.match(/^[a-zA-Z0-9._%+-]+@students\.nu-lipa\.edu\.ph$/) && (
                      <p className="text-sm text-red-600 mt-1">Please use your school email ending with @students.nu-lipa.edu.ph</p>
                    )}
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      placeholder="09xxxxxxxxx"
                      value={profileData.phone}
                      onChange={(e) => setProfileData((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-blue-600" /> Education
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>School Name</Label>
                    <Input
                      value={profileData.university}
                      onChange={(e) => setProfileData((p) => ({ ...p, university: e.target.value }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Department</Label>
                      <Select
                        value={profileData.department}
                        onValueChange={(val) =>
                          setProfileData((p) => ({ ...p, department: val, academicProgram: "" }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Academic Program</Label>
                      <Select
                        value={profileData.academicProgram}
                        onValueChange={(val) => setProfileData((p) => ({ ...p, academicProgram: val }))}
                        disabled={!profileData.department}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select program" />
                        </SelectTrigger>
                        <SelectContent>
                          {(DEPARTMENT_PROGRAMS[profileData.department] || []).map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Skills and Preferences */}
            <div className="space-y-6">
              {/* Technical Skills */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-blue-600" /> Technical Skills
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Suggested Skills */}
                  {suggestions.tech.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-medium">Suggested Skills</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addAllSuggested("technicalSkills", suggestions.tech)}
                        >
                          Add All ({suggestions.tech.length})
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {suggestions.tech.slice(0, 12).map((s) => {
                          const picked = profileData.technicalSkills.includes(s);
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => addItem("technicalSkills", s)}
                              className={`px-2 py-1 text-xs rounded-full border ${
                                picked
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-white hover:bg-blue-50 border-gray-200"
                              } transition`}
                            >
                              {picked ? "✓ " : "+"} {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Manual Skills Input */}
                  <div>
                    <Label>Add Custom Skills</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="e.g., React"
                        value={newTechSkill}
                        onChange={(e) => setNewTechSkill(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && (addItem("technicalSkills", newTechSkill), setNewTechSkill(""))
                        }
                      />
                      <Button
                        type="button"
                        onClick={() => {
                          addItem("technicalSkills", newTechSkill);
                          setNewTechSkill("");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profileData.technicalSkills.map((s) => (
                        <Badge key={s} variant="secondary" className="gap-2">
                          {s}
                          <button onClick={() => removeItem("technicalSkills", s)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Soft Skills */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="h-5 w-5 text-blue-600" /> Soft Skills
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Suggested Skills */}
                  {suggestions.soft.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-medium">Suggested Skills</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addAllSuggested("softSkills", suggestions.soft)}
                        >
                          Add All ({suggestions.soft.length})
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {suggestions.soft.slice(0, 12).map((s) => {
                          const picked = profileData.softSkills.includes(s);
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => addItem("softSkills", s)}
                              className={`px-2 py-1 text-xs rounded-full border ${
                                picked
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-white hover:bg-blue-50 border-gray-200"
                              } transition`}
                            >
                              {picked ? "✓ " : "+"} {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Manual Skills Input */}
                  <div>
                    <Label>Add Custom Skills</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="e.g., Communication"
                        value={newSoftSkill}
                        onChange={(e) => setNewSoftSkill(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && (addItem("softSkills", newSoftSkill), setNewSoftSkill(""))
                        }
                      />
                      <Button
                        type="button"
                        onClick={() => {
                          addItem("softSkills", newSoftSkill);
                          setNewSoftSkill("");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profileData.softSkills.map((s) => (
                        <Badge key={s} variant="secondary" className="gap-2">
                          {s}
                          <button onClick={() => removeItem("softSkills", s)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Preferred Roles */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-600" /> Preferred Roles
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Suggested Roles */}
                  {roleSuggestions.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-medium">Suggested Roles</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addAllSuggested("preferredRoles", roleSuggestions)}
                        >
                          Add All ({roleSuggestions.length})
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {roleSuggestions.slice(0, 12).map((role) => {
                          const picked = profileData.preferredRoles.includes(role);
                          return (
                            <button
                              key={role}
                              type="button"
                              onClick={() => addItem("preferredRoles", role)}
                              className={`px-2 py-1 text-xs rounded-full border ${
                                picked
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-white hover:bg-blue-50 border-gray-200"
                              } transition`}
                            >
                              {picked ? "✓ " : "+"} {role}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Manual Roles Input */}
                  <div>
                    <Label>Add Custom Roles</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="e.g., Junior Developer"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && (addItem("preferredRoles", newRole), setNewRole(""))
                        }
                      />
                      <Button
                        type="button"
                        onClick={() => {
                          addItem("preferredRoles", newRole);
                          setNewRole("");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profileData.preferredRoles.map((role) => (
                        <Badge key={role} variant="secondary" className="gap-2">
                          {role}
                          <button onClick={() => removeItem("preferredRoles", role)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Preferred Locations */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-600" /> Preferred Locations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Add Locations</Label>
                    <div className="flex gap-2 mt-2">
                      <Select onValueChange={(val) => setNewLocation(val)}>
                        <SelectTrigger className="w-64">
                          <SelectValue placeholder="Select a location" />
                        </SelectTrigger>
                        <SelectContent>
                          {LOCATIONS.map((l) => (
                            <SelectItem key={l} value={l}>
                              {l}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button 
                        type="button"
                        onClick={() => {
                          addItem("preferredLocations", newLocation);
                          setNewLocation("");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profileData.preferredLocations.map((l) => (
                        <Badge key={l} variant="secondary" className="gap-2">
                          {l}
                          <button onClick={() => removeItem("preferredLocations", l)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Password Change Section */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" /> Change Password
                </CardTitle>
                <CardDescription>
                  Update your account password for security
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!showPasswordChange ? (
                  <Button 
                    variant="outline" 
                    onClick={() => setShowPasswordChange(true)}
                    className="w-full"
                  >
                    Change Password
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                        placeholder="Enter your current password"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Enter your new password"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm your new password"
                      />
                    </div>
                    
                    {passwordError && (
                      <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                        {passwordError}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button 
                        onClick={handlePasswordChange} 
                        disabled={isSubmitting}
                        className="flex-1"
                      >
                        {isSubmitting ? "Changing..." : "Change Password"}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setShowPasswordChange(false);
                          setPasswordData({
                            currentPassword: "",
                            newPassword: "",
                            confirmPassword: ""
                          });
                          setPasswordError("");
                        }}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 mt-6 pt-6 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : <><Save className="h-4 w-4 mr-2" />Save Changes</>}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
