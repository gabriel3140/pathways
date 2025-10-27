"use client";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, User, GraduationCap, Briefcase, MapPin, Star, Check, Sparkles, ArrowLeft, ArrowRight } from "lucide-react";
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
    "Destination Specialist","Hospitality Assistant","Tourism Marketing Assistant","Event Planner Intern",
    "Convention Services Intern","Travel Operations Intern","Tourism Development Intern",
    "Travel Coordinator","Tourism Research Assistant","Visitor Services Representative","Travel Sales Intern"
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

// Fallback roles for departments if no specific program is selected
const DEPARTMENT_ROLES = {
  SACE: ["Technical Intern","Engineering Assistant","IT Support","Design Assistant"],
  SABM: ["Business Assistant","Administrative Assistant","Customer Service","Sales Assistant"],
  SAHS: ["Healthcare Assistant","Clinical Assistant","Research Assistant","Support Staff"]
};

/* ----------------------- Program-aware skills ----------------------- */
const DEPARTMENT_SKILLS = {
  SACE: {
    tech: [
      "JavaScript","HTML/CSS","React","Node.js","TypeScript","Python","Java",
      "Git/GitHub","SQL","REST APIs","OOP","Data Structures & Algorithms","Linux",
      "Docker","Cloud Basics (AWS/GCP/Azure)","Unit Testing/Jest",
      // overlap for CE/Architecture
      "AutoCAD","Revit","SketchUp","Basic CAD Drafting"
    ],
    soft: [
      "Problem Solving","Communication","Teamwork","Analytical Thinking","Time Management",
      "Adaptability","Attention to Detail","Critical Thinking","Documentation",
    ],
  },
  SABM: {
    tech: [
      "Microsoft Excel","Google Sheets","Data Visualization","Financial Reporting",
      "Financial Modeling","Accounting Principles","QuickBooks/SAP/ERP (Basics)",
      "Market Research","SEO Basics","Social Media Management","Content Strategy",
      "Google Analytics",
    ],
    soft: [
      "Communication","Presentation Skills","Negotiation","Customer Orientation",
      "Analytical Thinking","Attention to Detail","Time Management","Creativity",
      "Professional Ethics",
    ],
  },
  SAHS: {
    tech: [
      "Medical Terminology","Patient Care Basics","Vital Signs Monitoring","Infection Control",
      "Electronic Health Records (EHR)","Phlebotomy Basics","Specimen Handling",
      "Clinical Laboratory Techniques","Research Methods","SPSS (Basics)",
    ],
    soft: [
      "Empathy","Communication","Teamwork","Adaptability","Attention to Detail",
      "Critical Thinking","Stress Management","Ethical Practice","Cultural Sensitivity",
    ],
  },
};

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
      "Travel Management Software","Tourism Marketing Tools","Destination Research Tools",
      "Hotel Management Systems","Event Planning Software","Travel Booking Platforms"
    ],
    soft: [
      "Customer Service","Communication","Cultural Sensitivity","Teamwork","Problem Solving",
      "Adaptability","Multilingual Skills","Event Management","Hospitality","Tourism Industry Knowledge"
    ],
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

/* Compute suggestions given program + department */
function getSuggestions(program, department) {
  const baseDept = DEPARTMENT_SKILLS[department || ""] || { tech: [], soft: [] };
  const prog = PROGRAM_SKILLS[program || ""] || { tech: [], soft: [] };
  const uniq = (arr) => [...new Set(arr)];
  
  // For Architecture, prioritize architecture-specific skills and only add relevant SACE skills
  if (program === "Architecture") {
    const architectureSpecific = prog.tech || [];
    const relevantSACESkills = ["AutoCAD", "Revit", "SketchUp", "Basic CAD Drafting"]; // Only CAD-related from SACE
    const architectureSoft = prog.soft || [];
    const relevantSACESoft = ["Problem Solving", "Communication", "Teamwork", "Analytical Thinking", "Time Management"];
    
    return {
      tech: uniq([...architectureSpecific, ...relevantSACESkills]),
      soft: uniq([...architectureSoft, ...relevantSACESoft]),
    };
  }
  
  // For other programs, use the original logic
  return {
    tech: uniq([...(prog.tech || []), ...(baseDept.tech || [])]),
    soft: uniq([...(prog.soft || []), ...(baseDept.soft || [])]),
  };
}

/* Compute role suggestions given program + department */
function getRoleSuggestions(program, department) {
  const programRoles = PROGRAM_ROLES[program || ""] || [];
  const deptRoles = DEPARTMENT_ROLES[department || ""] || [];
  const uniq = (arr) => [...new Set(arr)];
  
  // Prioritize program-specific roles
  if (programRoles.length > 0) {
    return uniq([...programRoles, ...deptRoles]);
  }
  
  // Fallback to department roles
  return deptRoles;
}

export default function ProfileSetup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [profileData, setProfileData] = useState({
    studentId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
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

  const nextStep = () => setCurrentStep((s) => Math.min(4, s + 1));
  const prevStep = () => setCurrentStep((s) => Math.max(1, s - 1));

  const addItem = (key, value) => {
    const v = (value || "").trim();
    if (!v) return;
    setProfileData((prev) => ({ ...prev, [key]: prev[key].includes(v) ? prev[key] : [...prev[key], v] }));
  };
  const removeItem = (key, value) => setProfileData((prev) => ({ ...prev, [key]: prev[key].filter((i) => i !== value) }));

  const suggestions = useMemo(
    () => getSuggestions(profileData.academicProgram, profileData.department),
    [profileData.academicProgram, profileData.department]
  );
  const roleSuggestions = useMemo(
    () => getRoleSuggestions(profileData.academicProgram, profileData.department),
    [profileData.academicProgram, profileData.department]
  );
  const addAllSuggested = (key, list) => {
    setProfileData((prev) => ({ ...prev, [key]: [...new Set([...(prev[key] || []), ...list])] }));
  };

  const handleSubmit = async () => {
    if (!profileData.studentId || !profileData.firstName || !profileData.lastName || !profileData.password) {
      alert("Please fill in Student ID, First name, Last name, and Password.");
      return;
    }
    
    // Validate email (allow @students.nu-lipa.edu.ph or @gmail.com)
    if (!profileData.email) {
      alert("Please provide your email address.");
      return;
    }
    if (profileData.email && !profileData.email.match(/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/)) {
      alert("Please use either your school email (@students.nu-lipa.edu.ph) or Gmail (@gmail.com)");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        student_id: profileData.studentId,
        first_name: profileData.firstName,
        last_name: profileData.lastName,
        email: profileData.email,
        phone: profileData.phone,
        password: profileData.password,
        school_name: profileData.university || "National University Lipa",
        department: profileData.department,
        academic_program: profileData.academicProgram,
        technical_skills: profileData.technicalSkills,
        soft_skills: profileData.softSkills,
        preferred_industries: profileData.preferredRoles,
        preferred_locations: profileData.preferredLocations,
      };

      const API_BASE = getApiBase();
      await fetchJSON(`${API_BASE}/students`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Bootstrap auth/session for UI
      localStorage.setItem("user_token", "session-" + payload.student_id);
      localStorage.setItem("user_type", "student");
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
      // ✅ Store display name so navbar/headers can show First + Last instead of "Guest"
      localStorage.setItem("display_name", `${payload.first_name} ${payload.last_name}`.trim());

      // Dispatch custom event to notify other components that profile was updated
      window.dispatchEvent(new CustomEvent('profileUpdated'));

      // Redirect to Student Profile page
      navigate("/studentsprofile", { replace: true });
    } catch (e) {
      alert(e.message || "Save failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-amber-50">
      {/* Header / Progress */}
      <div className="container mx-auto px-4 pt-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Create Your Student Profile</h1>
          <p className="text-muted-foreground">Complete your profile to receive personalized internship recommendations.</p>
        </div>

        <div className="relative">
          <div className="h-2 bg-gray-200/60 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all" style={{ width: `${(currentStep / 4) * 100}%` }} />
          </div>
          <div className="flex justify-between text-xs mt-2">
            <span className={currentStep >= 1 ? "font-semibold text-blue-700" : "text-gray-500"}>Account</span>
            <span className={currentStep >= 2 ? "font-semibold text-blue-700" : "text-gray-500"}>Education</span>
            <span className={currentStep >= 3 ? "font-semibold text-blue-700" : "text-gray-500"}>Skills</span>
            <span className={currentStep >= 4 ? "font-semibold text-blue-700" : "text-gray-500"}>Preferences</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Account */}
          {currentStep === 1 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <User className="h-6 w-6 text-blue-600" /> Account Information
                </CardTitle>
                <CardDescription>Basic details to create your account</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Student ID (Primary Key)</Label>
                  <Input
                    placeholder="e.g., 2025-00123"
                    value={profileData.studentId}
                    onChange={(e) => setProfileData((p) => ({ ...p, studentId: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    placeholder="name@students.nu-lipa.edu.ph"
                    value={profileData.email}
                    onChange={(e) => setProfileData((p) => ({ ...p, email: e.target.value }))}
                    className={profileData.email && !profileData.email.match(/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/) ? "border-red-500" : ""}
                  />
                  {profileData.email && !profileData.email.match(/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/) && (
                    <p className="text-sm text-red-600 mt-1">Please use either your school email (@students.nu-lipa.edu.ph) or Gmail (@gmail.com)</p>
                  )}
                </div>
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
                <div>
                  <Label>Phone</Label>
                  <Input
                    placeholder="09xxxxxxxxx"
                    value={profileData.phone}
                    onChange={(e) => setProfileData((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input
                    type="password"
                    placeholder="Minimum 8 characters"
                    value={profileData.password}
                    onChange={(e) => setProfileData((p) => ({ ...p, password: e.target.value }))}
                  />
                </div>

                <div className="md:col-span-2 flex items-center justify-between">
                  <Button variant="outline" disabled>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep}>
                    Next <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Education */}
          {currentStep === 2 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <GraduationCap className="h-6 w-6 text-blue-600" /> Education
                </CardTitle>
                <CardDescription>School and program information</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div>
                  <Label>School Name</Label>
                  <Input
                    value={profileData.university}
                    onChange={(e) => setProfileData((p) => ({ ...p, university: e.target.value }))}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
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
                      <SelectContent className="bg-white">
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
                      <SelectContent className="bg-white">
                        {(DEPARTMENT_PROGRAMS[profileData.department] || []).map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={prevStep}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep}>
                    Next <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Skills */}
          {currentStep === 3 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Briefcase className="h-6 w-6 text-blue-600" /> Skills
                </CardTitle>
                <CardDescription>Tell us your technical and soft skills</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-8">
                {/* Suggested Technical Skills */}
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <Label className="text-base font-medium">
                        Suggested Technical Skills{" "}
                        {profileData.academicProgram
                          ? `for ${profileData.academicProgram}`
                          : profileData.department
                          ? `for ${profileData.department}`
                          : "(general)"}
                      </Label>
                      {profileData.academicProgram && (
                        <Badge variant="secondary" className="text-xs">
                          Program-specific
                        </Badge>
                      )}
                    </div>
                    {!!suggestions.tech.length && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addAllSuggested("technicalSkills", suggestions.tech)}
                      >
                        Add All ({suggestions.tech.length})
                      </Button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {suggestions.tech.slice(0, 24).map((s) => {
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
                          title={picked ? "Already added" : "Click to add"}
                        >
                          {picked ? "✓ " : "+"} {s}
                        </button>
                      );
                    })}
                    {!suggestions.tech.length && (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          {!profileData.department 
                            ? "Select your Department to see department-specific suggestions."
                            : !profileData.academicProgram
                            ? "Select your Academic Program to see program-specific suggestions."
                            : "No specific suggestions available for this program."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manual Technical skills input */}
                <div>
                  <Label>Technical Skills (custom)</Label>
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
                      <Plus className="h-4 w-4 mr-2" /> Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {profileData.technicalSkills.map((s) => (
                      <Badge key={s} variant="secondary" className="gap-2">
                        {s}
                        <button onClick={() => removeItem("technicalSkills", s)} aria-label={`Remove ${s}`}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {profileData.technicalSkills.length === 0 && (
                      <p className="text-sm text-muted-foreground">No technical skills added yet.</p>
                    )}
                  </div>
                </div>

                {/* Suggested Soft Skills */}
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <Label className="text-base font-medium">
                        Suggested Soft Skills{" "}
                        {profileData.academicProgram
                          ? `for ${profileData.academicProgram}`
                          : profileData.department
                          ? `for ${profileData.department}`
                          : "(general)"}
                      </Label>
                      {profileData.academicProgram && (
                        <Badge variant="secondary" className="text-xs">
                          Program-specific
                        </Badge>
                      )}
                    </div>
                    {!!suggestions.soft.length && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addAllSuggested("softSkills", suggestions.soft)}
                      >
                        Add All ({suggestions.soft.length})
                      </Button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {suggestions.soft.slice(0, 24).map((s) => {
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
                          title={picked ? "Already added" : "Click to add"}
                        >
                          {picked ? "✓ " : "+"} {s}
                        </button>
                      );
                    })}
                    {!suggestions.soft.length && (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          {!profileData.department 
                            ? "Select your Department to see department-specific suggestions."
                            : !profileData.academicProgram
                            ? "Select your Academic Program to see program-specific suggestions."
                            : "No specific suggestions available for this program."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manual Soft skills input */}
                <div>
                  <Label>Soft Skills (custom)</Label>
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
                      <Plus className="h-4 w-4 mr-2" /> Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {profileData.softSkills.map((s) => (
                      <Badge key={s} variant="secondary" className="gap-2">
                        {s}
                        <button onClick={() => removeItem("softSkills", s)} aria-label={`Remove ${s}`}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {profileData.softSkills.length === 0 && (
                      <p className="text-sm text-muted-foreground">No soft skills added yet.</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={prevStep}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                  </Button>
                  <Button onClick={nextStep}>
                    Next <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Preferences */}
          {currentStep === 4 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <MapPin className="h-6 w-6 text-blue-600" /> Preferences
                </CardTitle>
                <CardDescription>Roles and locations you prefer</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6">
                {/* Suggested Roles */}
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <Label className="text-base font-medium">
                        Suggested Roles{" "}
                        {profileData.academicProgram
                          ? `for ${profileData.academicProgram}`
                          : profileData.department
                          ? `for ${profileData.department}`
                          : "(general)"}
                      </Label>
                      {profileData.academicProgram && (
                        <Badge variant="secondary" className="text-xs">
                          Program-specific
                        </Badge>
                      )}
                    </div>
                    {!!roleSuggestions.length && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addAllSuggested("preferredRoles", roleSuggestions)}
                      >
                        Add All ({roleSuggestions.length})
                      </Button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {roleSuggestions.slice(0, 24).map((role) => {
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
                          title={picked ? "Already added" : "Click to add"}
                        >
                          {picked ? "✓ " : "+"} {role}
                        </button>
                      );
                    })}
                    {!roleSuggestions.length && (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          {!profileData.department 
                            ? "Select your Department to see department-specific role suggestions."
                            : !profileData.academicProgram
                            ? "Select your Academic Program to see program-specific role suggestions."
                            : "No specific role suggestions available for this program."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom Roles */}
                <div>
                  <Label>Preferred Roles (custom)</Label>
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
                      <Plus className="h-4 w-4 mr-2" /> Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {profileData.preferredRoles.map((role) => (
                      <Badge key={role} variant="secondary" className="gap-2">
                        {role}
                        <button onClick={() => removeItem("preferredRoles", role)} aria-label={`Remove ${role}`}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {profileData.preferredRoles.length === 0 && (
                      <p className="text-sm text-muted-foreground">No preferred roles added yet.</p>
                    )}
                  </div>
                </div>

                {/* Locations */}
                <div>
                  <Label>Preferred Locations</Label>
                  <div className="flex gap-2 mt-2">
                    <Select value={newLocation} onValueChange={(val) => setNewLocation(val)}>
                      <SelectTrigger className="w-64">
                        <SelectValue placeholder="Select a location" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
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
                        if (newLocation && newLocation.trim()) {
                          addItem("preferredLocations", newLocation);
                          setNewLocation("");
                        }
                      }}
                      disabled={!newLocation || !newLocation.trim()}
                    >
                      <Plus className="h-4 w-4 mr-2" /> Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {profileData.preferredLocations.length > 0 ? (
                      profileData.preferredLocations.map((l) => (
                        <Badge key={l} variant="secondary" className="gap-2">
                          {l}
                          <button onClick={() => removeItem("preferredLocations", l)} aria-label={`Remove ${l}`}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No locations added yet.</p>
                    )}
                  </div>
                </div>

                {/* Submit */}
                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={prevStep}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                  </Button>
                  <Button onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? "Saving…" : "Finish & Save"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Profile Summary</CardTitle>
              <CardDescription>Review your information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <div className="font-medium">Account</div>
                <div>Student ID: {profileData.studentId || "—"}</div>
                <div>Name: {profileData.firstName || "—"} {profileData.lastName || ""}</div>
                <div>Email: {profileData.email || "—"}</div>
                <div>Phone: {profileData.phone || "—"}</div>
              </div>

              <div className="space-y-1">
                <div className="font-medium">Education</div>
                <div>School: {profileData.university || "—"}</div>
                <div>Department: {profileData.department || "—"}</div>
                <div>Program: {profileData.academicProgram || "—"}</div>
              </div>

              <div className="space-y-1">
                <div className="font-medium">Technical Skills</div>
                <div className="flex flex-wrap gap-1">
                  {profileData.technicalSkills.length
                    ? profileData.technicalSkills.map((s) => (
                        <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                      ))
                    : "—"}
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-medium">Soft Skills</div>
                <div className="flex flex-wrap gap-1">
                  {profileData.softSkills.length
                    ? profileData.softSkills.map((s) => (
                        <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                      ))
                    : "—"}
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-medium">Preferences</div>
                <div>Roles: {profileData.preferredRoles && profileData.preferredRoles.length > 0 ? profileData.preferredRoles.join(", ") : "—"}</div>
                <div>Locations: {profileData.preferredLocations && profileData.preferredLocations.length > 0 ? profileData.preferredLocations.join(", ") : "—"}</div>
              </div>

              <div className="pt-2">
                <div className="flex items-center gap-1 text-green-700">
                  <Check className="h-4 w-4" />
                  <span>Token verified</span>
                </div>
                <div className="flex items-center gap-1 text-amber-700">
                  <Star className="h-4 w-4" />
                  <span>Finish setup to get personalized matches</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

