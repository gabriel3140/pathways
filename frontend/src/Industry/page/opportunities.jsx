"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getApiBase } from "@/lib/apiBase";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Plus, Briefcase, Users, Calendar, MapPin, Edit, Trash2, Eye, RefreshCw } from "lucide-react";

/* ===================== Constants ===================== */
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
    "System Administrator","IT Support Specialist","Network Administrator","Cybersecurity Intern",
    "Cloud Engineer Intern","Technical Support Specialist","Software Tester","IT Consultant Intern"
  ],
  "Computer Science": [
    "Software Engineer Intern","Algorithm Developer","Data Analyst","Machine Learning Intern",
    "Research Assistant","Software Developer","System Analyst","Cybersecurity Intern",
    "Database Developer","Technical Writer","Computer Programmer","AI Engineer Intern",
    "Data Scientist Intern","Computer Vision Intern","Blockchain Developer Intern"
  ],
  "Architecture": [
    "Architect Assistant","CAD Operator","Project Coordinator","Design Assistant",
    "Draftsperson","3D Visualization Specialist","BIM Coordinator","Site Inspector",
    "Junior Architect","Interior Design Assistant","Urban Planning Assistant","Landscape Architect Intern",
    "Architectural Designer Intern","Building Inspector Intern","Construction Coordinator Intern"
  ],
  "Civil Engineering": [
    "Civil Engineer Intern","Site Engineer","Structural Engineer","Project Engineer",
    "Construction Manager","CAD Technician","Surveyor","Quality Control Engineer",
    "Materials Testing Technician","Safety Engineer","Design Engineer","Highway Engineer Intern",
    "Water Resources Engineer Intern","Geotechnical Engineer Intern","Transportation Engineer Intern",
    "Bridge Engineer Intern","Foundation Engineer Intern","Concrete Technician","Steel Structure Engineer Intern"
  ],
  
  // SABM Programs
  "Accountancy": [
    "Accounting Assistant","Bookkeeper","Tax Preparer","Audit Intern","Financial Analyst",
    "Payroll Specialist","Accounts Payable Clerk","Accounts Receivable Clerk",
    "Cost Accountant","Internal Auditor","Financial Reporting Assistant","Tax Analyst Intern",
    "Forensic Accountant Intern","Management Accountant Intern","Financial Controller Intern"
  ],
  "Financial Management": [
    "Financial Analyst","Investment Analyst","Credit Analyst","Risk Analyst",
    "Portfolio Manager Assistant","Treasury Assistant","Corporate Finance Intern",
    "Budget Analyst","Financial Planning Assistant","Insurance Analyst","Investment Banking Intern",
    "Wealth Management Intern","Financial Advisor Intern","Risk Management Intern"
  ],
  "Marketing Management": [
    "Marketing Assistant","Digital Marketing Intern","Social Media Manager",
    "Content Creator","Brand Assistant","Market Research Analyst","Sales Representative",
    "Advertising Assistant","Public Relations Assistant","Event Coordinator","SEO Specialist Intern",
    "Email Marketing Specialist","Influencer Marketing Intern","E-commerce Marketing Intern"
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
    "Health Screening Assistant","Patient Advocate","Wellness Coordinator","Pediatric Nursing Intern",
    "Critical Care Nursing Intern","Mental Health Nursing Intern","Public Health Nursing Intern"
  ],
  "Medical Technology": [
    "Medical Technologist Intern","Laboratory Technician","Clinical Laboratory Assistant",
    "Blood Bank Technician","Microbiology Technician","Chemistry Technician",
    "Hematology Technician","Quality Control Technician","Research Assistant",
    "Laboratory Information System Assistant","Specimen Processing Technician","Clinical Chemistry Intern",
    "Immunology Technician Intern","Molecular Diagnostics Intern","Laboratory Quality Manager Intern"
  ],
  "Psychology": [
    "Research Assistant","Counseling Assistant","Mental Health Assistant","Case Manager",
    "Behavioral Health Assistant","Psychological Assessment Assistant","Community Outreach Worker",
    "Crisis Intervention Assistant","Group Therapy Assistant","Psychological Research Intern",
    "Clinical Psychology Intern","Educational Psychology Intern","Industrial Psychology Intern"
  ],
  
};

// Get all unique roles for dropdown
const ALL_ROLES = [...new Set(Object.values(PROGRAM_ROLES).flat())].sort();

// Department to Programs mapping
const DEPARTMENT_PROGRAMS = {
  'SACE': [
    'Information Technology', 'Computer Science', 'Architecture', 'Civil Engineering'
  ],
  'SABM': [
    'Accountancy', 'Financial Management', 'Marketing Management', 'Tourism'
  ],
  'SAHS': [
    'Nursing', 'Medical Technology', 'Psychology'
  ]
};

// Get programs by department
function getProgramsByDepartment(department) {
  return DEPARTMENT_PROGRAMS[department] || [];
}

// Get roles filtered by department
function getRolesByDepartment(department) {
  if (!department) return ALL_ROLES;
  
  const programs = DEPARTMENT_PROGRAMS[department] || [];
  const roles = programs.flatMap(program => PROGRAM_ROLES[program] || []);
  return [...new Set(roles)].sort();
}

// Get roles filtered by specific program
function getRolesByProgram(program) {
  return PROGRAM_ROLES[program] || [];
}

// Calculate match percentage between student preferences and opportunity
function calculateMatchPercentage(studentData, opportunityData) {
  let matchScore = 0;
  let totalCriteria = 0;
  
  // Role matching (40% weight)
  if (studentData.preferred_roles && opportunityData.preferred_roles) {
    const studentRoles = studentData.preferred_roles;
    const opportunityRoles = opportunityData.preferred_roles;
    
    if (studentRoles.length > 0 && opportunityRoles.length > 0) {
      const matchingRoles = studentRoles.filter(role => opportunityRoles.includes(role));
      const roleMatch = (matchingRoles.length / Math.max(studentRoles.length, opportunityRoles.length)) * 40;
      matchScore += roleMatch;
    }
    totalCriteria += 40;
  }
  
  // Location matching (30% weight)
  if (studentData.preferred_locations && opportunityData.preferred_locations) {
    const studentLocations = studentData.preferred_locations;
    const opportunityLocations = opportunityData.preferred_locations;
    
    if (studentLocations.length > 0 && opportunityLocations.length > 0) {
      const matchingLocations = studentLocations.filter(location => opportunityLocations.includes(location));
      const locationMatch = (matchingLocations.length / Math.max(studentLocations.length, opportunityLocations.length)) * 30;
      matchScore += locationMatch;
    }
    totalCriteria += 30;
  }
  
  // Skills matching (20% weight)
  if (studentData.technical_skills && opportunityData.requirements) {
    const studentSkills = Array.isArray(studentData.technical_skills) ? studentData.technical_skills : [];
    const opportunityRequirements = toTags(opportunityData.requirements);
    
    if (studentSkills.length > 0 && opportunityRequirements.length > 0) {
      const matchingSkills = studentSkills.filter(skill => 
        opportunityRequirements.some(req => req.toLowerCase().includes(skill.toLowerCase()))
      );
      const skillsMatch = (matchingSkills.length / Math.max(studentSkills.length, opportunityRequirements.length)) * 20;
      matchScore += skillsMatch;
    }
    totalCriteria += 20;
  }
  
  // Department/Program matching (10% weight)
  if (studentData.department && opportunityData.department) {
    if (studentData.department === opportunityData.department) {
      matchScore += 10;
    }
    totalCriteria += 10;
  }
  
  // Return percentage (0-100)
  return totalCriteria > 0 ? Math.round((matchScore / totalCriteria) * 100) : 0;
}

/* ===================== API helpers & mapping ===================== */
const API_BASE = getApiBase().replace(/\/$/, "").replace(/\/api$/, "");

// Ensure JSON (helps avoid "Unexpected token '<'" from HTML error pages)
async function fetchJSON(url, options = {}) {
  // Get authentication token if user is logged in
  const partnerToken = localStorage.getItem("partner_token");
  const userToken = localStorage.getItem("user_token");
  const userType = localStorage.getItem("user_type");
  
  // Check if body is FormData
  const isFormData = options.body instanceof FormData;
  
  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };
  
  // Only set Content-Type if not FormData (browser will set it automatically for FormData)
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  
  // Add authentication header - prioritize partner token, fallback to user token
  const authToken = partnerToken || userToken;
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  
  const res = await fetch(url, {
    ...options,
    headers,
  });
  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  const data = isJson ? await res.json() : { message: await res.text() };
  if (!res.ok || (isJson && data?.ok === false)) {
    // For 422 validation errors, include the detailed errors
    if (res.status === 422 && data.errors) {
      const errorMessages = Object.entries(data.errors)
        .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages[0] : messages}`)
        .join(', ');
      throw new Error(data?.message + '. ' + errorMessages);
    }
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

// "a, b; c" -> ["a","b","c"]
function toTags(str = "") {
  return [...new Set(String(str).split(/[,;]+/).map(s => s.trim()).filter(Boolean))];
}

// Lightweight industry guess from program/department
function inferIndustries(program = "", department = "") {
  const P = program.toLowerCase();
  const D = department.toLowerCase();
  if (P.includes("computer") || P.includes("it")) return ["Software Development", "IT Services"];
  if (P.includes("marketing")) return ["Marketing", "Advertising"];
  if (P.includes("business") || P.includes("account")) return ["Business", "Finance"];
  if (P.includes("health")) return ["HealthTech", "Healthcare"];
  if (P.includes("environment")) return ["Environmental", "Energy"];
  if (P.includes("engineering")) return ["Engineering"];
  if (D.includes("sace")) return ["Software Development", "Engineering"];
  if (D.includes("sabm")) return ["Business", "Finance"];
  if (D.includes("sahs")) return ["Education", "Media"];
  return [];
}

// Convert API immersion opportunity -> table row shape your UI uses
function normalizeFromAPI(i) {
  // Use the available_slots field directly from the database
  const available = i.available_slots !== undefined ? i.available_slots : (i.slots || 0);
  return {
    id: i.id,
    companyName: i.company_name, // Note: immersion_opportunities uses company_name
    position: i.position,
    department: i.department || "", // Company department
    strand: i.strand || "", // School department (SACE, SABM, SAHS)
    program: i.program || "",
    duration: i.duration || "—",
    startDate: i.start_date || "",
    endDate: i.end_date || "",
    slots: i.slots || 0,
    availableSlots: available,
    location: i.location || "",
    contactPerson: i.contact_person || "",
    email: i.email || "",
    phone: i.phone || "",
    status: i.status || "Active",
    datePosted: i.created_at ? i.created_at.substring(0, 10) : "",
    // for editing form re-use
    description: i.description || "",
    requirements: i.requirements || "", // immersion_opportunities stores as string
    skills: i.skills || "", // immersion_opportunities stores as string
    benefits: i.benefits || "",
    approvalStatus: i.approval_status || "pending", // New field for approval status
    ojt_approval: i.ojt_approval || null, // OJT Coordinator approval details
    ailpo_approval: i.ailpo_approval || null, // AILPO approval details
    preferred_roles: i.preferred_roles || [], // New field for matching
    preferred_locations: i.preferred_locations || [], // New field for matching
    photo: i.photo || "", // Photo field for opportunity
  };
}

// Compose payload from the form for POST/PATCH
function composePayload(formData) {
  const slots = formData.slots ? Number(formData.slots) : null;
  const availableSlots = formData.slots ? Number(formData.slots) : null;
  return {
    company_name: formData.company_name, // Note: immersion_opportunities uses company_name
    position: formData.position,
    department: formData.company_department || null, // Company department
    description: formData.description?.trim() || null, // Optional
    requirements: formData.requirements?.trim() || null, // Optional
    duration: formData.duration || null,
    start_date: formData.start_date || null,
    end_date: formData.end_date || null,
    slots: slots,
    available_slots: availableSlots, // Set available_slots same as slots initially
    location: formData.location,
    contact_person: formData.contact_person || null,
    email: formData.email || null,
    phone: formData.phone || null,
    strand: formData.strand || null, // School department (SACE, SABM, SAHS)
    skills: formData.skills?.trim() || null,
    benefits: formData.benefits?.trim() || null,
    preferred_roles: formData.preferred_roles || [], // New field for matching
    preferred_locations: formData.preferred_locations || [], // New field for matching
    status: "Active",
    approval_status: "pending", // New opportunities start as pending approval
    photo: formData.photo || null, // Photo field for opportunity
  };
}

/* ===================== Real API for opportunities ===================== */
const opportunitiesAPI = {
  getAll: async () => {
    // Always use authenticated route for partners to ensure they only see their own opportunities
    const userType = localStorage.getItem("user_type");
    const partnerToken = localStorage.getItem("partner_token");
    
    // If user is a partner, use authenticated endpoint (which filters by partner)
    if (userType === "partner" && partnerToken) {
      const endpoint = `${API_BASE}/api/immersion-opportunities/authenticated`;
      const d = await fetchJSON(endpoint);
      return { success: true, data: (d.data || []).map(normalizeFromAPI) };
    }
    
    // For non-partners (admin, etc.), show all opportunities
    const endpoint = `${API_BASE}/api/immersion-opportunities`;
    const d = await fetchJSON(endpoint);
    return { success: true, data: (d.data || []).map(normalizeFromAPI) };
  },
  getById: async (id) => {
    const d = await fetchJSON(`${API_BASE}/api/immersion-opportunities/${id}`);
    return { success: true, data: normalizeFromAPI(d.data) };
  },
  create: async (formData) => {
    const isFormData = formData instanceof FormData;
    const d = await fetchJSON(`${API_BASE}/api/immersion-opportunities`, {
      method: "POST",
      body: isFormData ? formData : JSON.stringify(formData),
    });
    return { success: true, data: normalizeFromAPI(d.data) };
  },
  update: async (id, payload) => {
    const d = await fetchJSON(`${API_BASE}/api/immersion-opportunities/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return { success: true, data: normalizeFromAPI(d.data) };
  },
  delete: async (id) => {
    await fetchJSON(`${API_BASE}/api/immersion-opportunities/${id}`, { method: "DELETE" });
    return { success: true };
  },
};

/* ===================== Component ===================== */
function OJTOpportunities() {
  const navigate = useNavigate();

  // UI/Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    position: "",
    company_department: "",
    strand: "",
    description: "",
    requirements: "",
    duration: "",
    start_date: "",
    end_date: "",
    slots: "",
    location: "",
    contact_person: "",
    email: "",
    phone: "",
    program: "",
    skills: "",
    benefits: "",
    preferred_roles: [], // New field for preferred roles
    preferred_locations: [], // New field for preferred locations
    photo: "", // New field for photo upload
  });

  // State for photo preview
  const [photoPreview, setPhotoPreview] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  // Filters (UI controls can be added later)
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [opportunities, setOpportunities] = useState([]);
  const [filteredOpportunities, setFilteredOpportunities] = useState([]);

  // Get available programs based on selected department
  const availablePrograms = getProgramsByDepartment(formData.strand);
  
  // Get available roles based on selected program or department
  const availableRoles = formData.program 
    ? getRolesByProgram(formData.program)
    : getRolesByDepartment(formData.strand);

  // Load data on mount
  useEffect(() => {
    fetchOpportunities();
  }, []);

  // Refresh data when page becomes visible (e.g., when returning from applications page)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchOpportunities();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Apply filters whenever list or filters change
  useEffect(() => {
    applyFilters();
  }, [opportunities, searchTerm, filterDepartment, filterStatus]);

  // Auto-clear banners
  useEffect(() => {
    if (success || error) {
      const t = setTimeout(() => {
        setSuccess("");
        setError("");
      }, 5000);
      return () => clearTimeout(t);
    }
  }, [success, error]);

  /* ===================== CRUD Calls ===================== */
  const fetchOpportunities = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await opportunitiesAPI.getAll();
      if (result.success) {
        setOpportunities(result.data);
        setSuccess("Opportunities loaded successfully");
      }
    } catch (err) {
      setError(err.message || "Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const createOpportunity = async (payload) => {
    console.log("=== createOpportunity called ===");
    console.log("Payload being sent:", payload);
    console.log("Photo file:", payload.photo?.name || "No photo");
    
    setLoading(true);
    setValidationErrors({});
    try {
      // Create FormData to handle file upload
      const formData = new FormData();
      
      // Define optional fields that should be skipped if null or empty
      const optionalFields = ['description', 'requirements', 'department', 'duration', 'contact_person', 'email', 'phone', 'skills', 'benefits'];
      
      Object.keys(payload).forEach(key => {
        // Handle photo specially - only send if it's a File object
        if (key === 'photo') {
          if (payload.photo instanceof File) {
            formData.append('photo', payload.photo);
          }
          // Otherwise, skip entirely (don't send anything for photo)
          return;
        }
        
        // For other optional fields, skip if null or empty string
        if (optionalFields.includes(key)) {
          if (payload[key] === null || payload[key] === undefined || payload[key] === '') {
            return;
          }
          formData.append(key, payload[key]);
          return;
        }
        
        // Handle arrays
        if (key === 'preferred_locations' || key === 'preferred_roles') {
          if (Array.isArray(payload[key]) && payload[key].length > 0) {
            payload[key].forEach(item => formData.append(`${key}[]`, item));
          }
        } 
        // Handle integer fields
        else if (key === 'slots' || key === 'available_slots') {
          if (payload[key] !== null && payload[key] !== undefined) {
            formData.append(key, parseInt(payload[key]));
          }
        } 
        // Send required fields (even if empty, they'll be validated on backend)
        else {
          formData.append(key, payload[key]);
        }
      });
      
      console.log("Calling opportunitiesAPI.create...");
      const result = await opportunitiesAPI.create(formData);
      console.log("API Response:", result);
      
      if (result.success) {
        await fetchOpportunities();
        setSuccess("Opportunity created successfully and submitted for approval!");
        return { success: true };
      }
      console.log("API returned unsuccessful result");
      return { success: false, error: "Create failed" };
    } catch (err) {
      console.error("ERROR in createOpportunity:", err);
      console.error("Error details:", {
        message: err.message,
        response: err.response,
        stack: err.stack
      });
      setError(err.message || "Network error. Please try again.");
      return { success: false, error: err.message || "Network error" };
    } finally {
      setLoading(false);
    }
  };

  const updateOpportunity = async (id, payload) => {
    setLoading(true);
    setValidationErrors({});
    try {
      const result = await opportunitiesAPI.update(id, payload);
      if (result.success) {
        await fetchOpportunities();
        setSuccess("Opportunity updated successfully!");
        return { success: true };
      }
      return { success: false, error: "Update failed" };
    } catch (err) {
      setError(err.message || "Network error. Please try again.");
      return { success: false, error: err.message || "Network error" };
    } finally {
      setLoading(false);
    }
  };

  const deleteOpportunity = async (id) => {
    if (!window.confirm("Delete this opportunity? This cannot be undone.")) return;
    setLoading(true);
    try {
      const result = await opportunitiesAPI.delete(id);
      if (result.success) {
        await fetchOpportunities();
        setSuccess("Opportunity deleted successfully!");
      }
    } catch (err) {
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getOpportunityById = async (id) => {
    try {
      const result = await opportunitiesAPI.getById(id);
      if (result.success) return result.data;
      setError("Not found");
      return null;
    } catch (err) {
      setError("Failed to fetch opportunity details.");
      return null;
    }
  };

  /* ===================== Filters (UI optional) ===================== */
  const applyFilters = () => {
    let filtered = opportunities;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (opp) =>
          opp.companyName.toLowerCase().includes(q) ||
          opp.position.toLowerCase().includes(q) ||
          opp.department.toLowerCase().includes(q) ||
          opp.location.toLowerCase().includes(q)
      );
    }
    if (filterDepartment) filtered = filtered.filter((opp) => opp.department === filterDepartment);
    if (filterStatus) filtered = filtered.filter((opp) => opp.status === filterStatus);
    setFilteredOpportunities(filtered);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterDepartment("");
    setFilterStatus("");
  };

  /* ===================== Form handlers ===================== */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => {
      const newData = { ...p, [name]: value };
      
      // Clear dependent fields when department or program changes
      if (name === 'strand') {
        // Clear program and preferred roles when department changes
        newData.program = '';
        newData.preferred_roles = [];
      } else if (name === 'program') {
        // Clear preferred roles when program changes
        newData.preferred_roles = [];
      }
      
      return newData;
    });
  };

  const handleArrayChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value],
    }));
  };

  const removeArrayItem = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== value),
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/')) {
        setError("Please select an image file");
        return;
      }
      
      // Check file size (max 2MB)
      if (file.size > 3 * 1024 * 1024) {
        setError("Image size should be less than 2MB");
        return;
      }
      
      // Store the file object directly
      setFormData((prev) => ({
        ...prev,
        photo: file,
      }));
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPhotoPreview(previewUrl);
    }
  };

  const handleSubmit = async (e) => {
    console.log("=== SUBMIT BUTTON CLICKED ===");
    console.log("Loading state:", loading);
    console.log("Form data:", formData);
    
    e.preventDefault();
    setError("");
    setSuccess("");

    // client validation
    if (!formData.company_name.trim()) {
      console.log("ERROR: Company name is empty");
      setError("Company name is required");
      return;
    }
    if (!formData.strand) {
      console.log("ERROR: School department is empty");
      setError("School department is required");
      return;
    }
    if (formData.start_date && formData.end_date) {
      if (new Date(formData.end_date) <= new Date(formData.start_date)) {
        console.log("ERROR: End date is before start date");
        setError("End date must be after start date");
        return;
      }
    }

    console.log("Validation passed, composing payload...");
    const payload = composePayload(formData);
    console.log("Payload:", payload);
    
    try {
      let result;
      if (editingId) {
        console.log("Updating opportunity:", editingId);
        result = await updateOpportunity(editingId, payload);
      } else {
        console.log("Creating new opportunity...");
        result = await createOpportunity(payload);
      }
      
      console.log("Result:", result);
      
      if (result.success) {
        resetForm();
        setShowAddForm(false);
        setEditingId(null);
      }
    } catch (err) {
      console.error("ERROR in handleSubmit:", err);
      setError(err.message || "An error occurred");
    }
  };

  const handleEdit = async (id) => {
    const opp = await getOpportunityById(id);
    if (!opp) return;
    setFormData({
      company_name: opp.companyName || "",
      position: opp.position || "",
      company_department: opp.department || "",
      strand: opp.strand || "",
      description: opp.description || "",
      requirements: opp.requirements || "",
      duration: opp.duration || "",
      start_date: opp.startDate || "",
      end_date: opp.endDate || "",
      slots: opp.slots?.toString() || "",
      location: opp.location || "",
      contact_person: opp.contactPerson || "",
      email: opp.email || "",
      phone: opp.phone || "",
      skills: opp.skills || "",
      benefits: opp.benefits || "",
      program: opp.program || "",
      preferred_roles: opp.preferred_roles || [],
      preferred_locations: opp.preferred_locations || [],
      photo: opp.photo || "",
    });
    setPhotoPreview(opp.photo || "");
    setEditingId(id);
    setShowAddForm(true);
  };

  const handleView = (id) => navigate(`/immersion-opportunities/${id}`);
  const handleDelete = (id) => deleteOpportunity(id);
  
  const handleViewMatches = (id) => {
    // Open a modal or navigate to a page showing student matches
    window.open(`/partner-matches/${id}`, '_blank');
  };

  const handleCancelForm = () => {
    resetForm();
    setShowAddForm(false);
    setEditingId(null);
  };

  const resetForm = () => {
    setFormData({
      company_name: "",
      position: "",
      company_department: "",
      strand: "",
      description: "",
      requirements: "",
      duration: "",
      start_date: "",
      end_date: "",
      slots: "",
      location: "",
      contact_person: "",
      email: "",
      phone: "",
      program: "",
      skills: "",
          benefits: "",
    preferred_roles: [],
    preferred_locations: [],
    photo: "",
  });
  setPhotoPreview("");
  setValidationErrors({});
  setError("");
  setSuccess("");
};

  /* ===================== UI helpers ===================== */
  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800";
      case "Full":
        return "bg-red-100 text-red-800";
      case "Closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getProgramColor = (program) => {
    switch (program) {
      case "Computer Science":
        return "bg-blue-100 text-blue-800";
      case "Business Administration":
        return "bg-purple-100 text-purple-800";
      case "Engineering":
        return "bg-green-100 text-green-800";
      case "Marketing":
        return "bg-orange-100 text-orange-800";
      case "Healthcare Management":
        return "bg-red-100 text-red-800";
      case "Environmental Science":
        return "bg-teal-100 text-teal-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  /* ===================== Render ===================== */
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 overflow-auto">
          {/* Header Section */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">OJT Opportunities</h1>
              <p className="text-gray-600 mt-1">
                Manage On-the-Job Training opportunities for college students
              </p>
            </div>
            <button
              onClick={() => {
                if (showAddForm) handleCancelForm();
                else setShowAddForm(true);
              }}
              className="bg-indigo-800 hover:bg-indigo-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              {showAddForm ? "Cancel" : "Add OJT Opportunity"}
            </button>
            
            <button
              onClick={fetchOpportunities}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center ml-2"
              title="Refresh opportunities data"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
          </div>

          {/* Add / Edit Form */}
          {showAddForm && (
            <div className="bg-white rounded-lg border shadow-sm mb-6">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold flex items-center">
                  <Briefcase className="h-5 w-5 mr-2 text-indigo-600" />
                  {editingId ? "Edit OJT Opportunity" : "Create New OJT Opportunity"}
                </h2>
              </div>
              <form onSubmit={handleSubmit} className="p-6">
                {/* Error Message */}
                {error && (
                  <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                  </div>
                )}
                
                {/* Success Message */}
                {success && (
                  <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                    {success}
                  </div>
                )}
                
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {/* Company Name */}
                  <div className="space-y-2">
                    <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                      Company Name *
                    </label>
                    <input
                      id="company_name"
                      name="company_name"
                      value={formData.company_name}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                      placeholder="Enter company name"
                    />
                  </div>

                  {/* Position */}
                  <div className="space-y-2">
                    <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                      Position Title *
                    </label>
                    <input
                      id="position"
                      name="position"
                      value={formData.position}
                      onChange={handleInputChange}
                      required
                      className="border rounded px-3 py-2 w-full"
                      placeholder="e.g., Software Developer Intern, Marketing Trainee"
                    />
                  </div>

                  {/* Company Department */}
                  <div className="space-y-2">
                    <label htmlFor="company_department" className="block text-sm font-medium text-gray-700">
                      Company Department *
                    </label>
                    <input
                      id="company_department"
                      name="company_department"
                      value={formData.company_department}
                      onChange={handleInputChange}
                      required
                      className="border rounded px-3 py-2 w-full"
                      placeholder="e.g., IT, Marketing, Finance, HR"
                    />
                  </div>

                  {/* Program */}
                  <div className="space-y-2">
                    <label htmlFor="program" className="block text-sm font-medium text-gray-700">
                      Preferred Program/Course
                      {formData.strand && (
                        <span className="text-xs text-gray-500 ml-2">
                          - Showing programs for {formData.strand}
                        </span>
                      )}
                    </label>
                    {!formData.strand && (
                      <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded border border-amber-200">
                        💡 Select a school department above to see department-specific program options
                      </p>
                    )}
                    <select
                      id="program"
                      name="program"
                      value={formData.program}
                      onChange={handleInputChange}
                      disabled={loading || !formData.strand}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                    >
                      <option value="">Select program</option>
                      {availablePrograms.map((program) => (
                        <option key={program} value={program}>
                          {program}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* School Department (Strand) */}
                  <div className="space-y-2">
                    <label htmlFor="strand" className="block text-sm font-medium text-gray-700">
                      School Department *
                    </label>
                    <select
                      id="strand"
                      name="strand"
                      value={formData.strand}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                    >
                      <option value="">Select department</option>
                      <option value="SACE">SACE (School of Architecture, Civil Engineering)</option>
                      <option value="SABM">SABM (School of Accountancy, Business, Management)</option>
                      <option value="SAHS">SAHS (School of Allied Health Sciences)</option>
                    </select>
                  </div>

                  {/* Duration */}
                  <div className="space-y-2">
                    <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
                      Duration *
                    </label>
                    <select
                      id="duration"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      required
                      className="border rounded px-3 py-2 w-full"
                    >
                      <option value="">Select duration</option>
                      <option value="3 months">3 months</option>
                      <option value="4 months">4 months</option>
                      <option value="5 months">5 months</option>
                      <option value="6 months">6 months</option>
                      <option value="1 year">1 year</option>
                    </select>
                  </div>

                  {/* Slots */}
                  <div className="space-y-2">
                    <label htmlFor="slots" className="block text-sm font-medium text-gray-700">
                      Number of Slots *
                    </label>
                    <input
                      id="slots"
                      name="slots"
                      type="number"
                      min="1"
                      value={formData.slots}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                      placeholder="e.g., 5"
                    />
                  </div>

                  {/* Start Date */}
                  <div className="space-y-2">
                    <label htmlFor="start_date" className="block text-sm font-medium text-gray-700">
                      Start Date *
                    </label>
                    <input
                      id="start_date"
                      name="start_date"
                      type="date"
                      value={formData.start_date}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                    />
                  </div>

                  {/* End Date */}
                  <div className="space-y-2">
                    <label htmlFor="end_date" className="block text-sm font-medium text-gray-700">
                      End Date *
                    </label>
                    <input
                      id="end_date"
                      name="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                    />
                  </div>

                  {/* Location */}
                  <div className="space-y-2">
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                      Location *
                    </label>
                    <input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      required
                      className="border rounded px-3 py-2 w-full"
                      placeholder="e.g., Makati City, BGC Taguig"
                    />
                  </div>

                  {/* Contact Person */}
                  <div className="space-y-2">
                    <label htmlFor="contact_person" className="block text-sm font-medium text-gray-700">
                      Contact Person *
                    </label>
                    <input
                      id="contact_person"
                      name="contact_person"
                      value={formData.contact_person}
                      onChange={handleInputChange}
                      required
                      className="border rounded px-3 py-2 w-full"
                      placeholder="Full name of HR contact"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                      placeholder="contact@company.com"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Phone Number *
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                      placeholder="+63 2 8123 4567"
                    />
                  </div>

                  {/* Description */}
                  <div className="mt-6 space-y-2 md:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Job Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows="4"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="border rounded px-3 py-2 w-full"
                      placeholder="Describe the role, responsibilities, and learning objectives..."
                    />
                  </div>

                  {/* Requirements (tech skills for matching) */}
                  <div className="mt-6 space-y-2">
                    <label htmlFor="requirements" className="block text-sm font-medium text-gray-700">
                      Requirements & Qualifications (comma-separated)
                    </label>
                    <textarea
                      id="requirements"
                      name="requirements"
                      rows="3"
                      value={formData.requirements}
                      onChange={handleInputChange}
                      className="border rounded px-3 py-2 w-full"
                      placeholder="e.g., React, Node.js, SQL"
                    />
                  </div>

                  {/* Skills (soft skills for matching) */}
                  <div className="mt-6 space-y-2">
                    <label htmlFor="skills" className="block text-sm font-medium text-gray-700">
                      Soft Skills (comma-separated)
                    </label>
                    <textarea
                      id="skills"
                      name="skills"
                      rows="3"
                      value={formData.skills}
                      onChange={handleInputChange}
                      className="border rounded px-3 py-2 w-full"
                      placeholder="e.g., Communication, Teamwork, Problem Solving"
                    />
                  </div>

                  {/* Benefits */}
                  <div className="mt-6 space-y-2 md:col-span-2">
                    <label htmlFor="benefits" className="block text-sm font-medium text-gray-700">
                      Benefits & Perks
                    </label>
                    <textarea
                      id="benefits"
                      name="benefits"
                      rows="3"
                      value={formData.benefits}
                      onChange={handleInputChange}
                      className="border rounded px-3 py-2 w-full"
                      placeholder="Training, mentorship, allowance, certification, etc."
                    />
                  </div>

                  {/* Photo Upload */}
                  <div className="mt-6 space-y-2 md:col-span-2">
                    <label htmlFor="photo" className="block text-sm font-medium text-gray-700">
                      Opportunity Photo (Jpeg, jpg, png, gif) Only (Max 3MB)
                    </label>
                    <input
                      id="photo"
                      name="photo"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      disabled={loading}
                      className="border rounded px-3 py-2 w-full disabled:bg-gray-100 border-gray-300"
                    />
                    {photoPreview && (
                      <div className="mt-2">
                        <img
                          src={photoPreview}
                          alt="Preview"
                          className="max-w-full h-auto max-h-48 rounded border border-gray-300"
                        />
                      </div>
                    )}
                  </div>

                  {/* Preferred Roles for Student Matching */}
                  <div className="mt-6 space-y-2 md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Preferred Student Roles (for matching)
                      {formData.program && (
                        <span className="text-xs text-gray-500 ml-2">
                          - Showing roles for {formData.program}
                        </span>
                      )}
                      {formData.strand && !formData.program && (
                        <span className="text-xs text-gray-500 ml-2">
                          - Showing roles for {formData.strand} department
                        </span>
                      )}
                    </label>
                    {!formData.strand && (
                      <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded border border-amber-200">
                        💡 Select a school department above to see department-specific role options
                      </p>
                    )}
                    {formData.strand && !formData.program && (
                      <p className="text-sm text-blue-600 bg-blue-50 p-3 rounded border border-blue-200">
                        💡 Select a specific program above to see program-specific role options, or choose from department-wide roles below
                      </p>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto border rounded p-3 bg-gray-50">
                      {availableRoles.map((role) => (
                        <label key={role} className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={formData.preferred_roles.includes(role)}
                            onChange={() => handleArrayChange('preferred_roles', role)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-gray-700">{role}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.preferred_roles.map((role) => (
                        <span
                          key={role}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                        >
                          {role}
                          <button
                            type="button"
                            onClick={() => removeArrayItem('preferred_roles', role)}
                            className="ml-1 text-indigo-600 hover:text-indigo-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Preferred Locations for Student Matching */}
                  <div className="mt-6 space-y-2 md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Preferred Student Locations (for matching)
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto border rounded p-3 bg-gray-50">
                      {LOCATIONS.map((location) => (
                        <label key={location} className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={formData.preferred_locations.includes(location)}
                            onChange={() => handleArrayChange('preferred_locations', location)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-gray-700">{location}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.preferred_locations.map((location) => (
                        <span
                          key={location}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                        >
                          {location}
                          <button
                            type="button"
                            onClick={() => removeArrayItem('preferred_locations', location)}
                            className="ml-1 text-green-600 hover:text-green-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6">
                  <button
                    type="button"
                    onClick={handleCancelForm}
                    className="border border-gray-300 rounded px-4 py-2 text-sm font-medium hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    onClick={() => console.log("Submit button clicked! Loading:", loading)}
                    className="bg-indigo-800 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded text-sm font-medium"
                  >
                    {editingId ? "Update OJT Opportunity" : "Publish OJT Opportunity"}
                  </button>
                  <div className="mt-2 text-xs text-gray-500">
                     {loading ? "true" : "false"}
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Existing OJT Opportunities */}
          <div className="bg-white rounded-lg border shadow-sm">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center">
                <Users className="h-5 w-5 mr-2 text-indigo-600" />
                Current OJT Opportunities
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {filteredOpportunities.length} opportunities available
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company & Position
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Program
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Slots
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Approval Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOpportunities.map((opportunity) => (
                    <tr key={opportunity.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {opportunity.companyName}
                          </div>
                          <div className="text-sm text-gray-500">{opportunity.position}</div>
                          <div className="text-xs text-gray-400">{opportunity.department}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getProgramColor(
                            opportunity.program
                          )}`}
                        >
                          {opportunity.program}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                          <div>
                            <div>{opportunity.duration}</div>
                            <div className="text-xs text-gray-500">
                              {opportunity.startDate
                                ? new Date(opportunity.startDate).toLocaleDateString()
                                : "—"}{" "}
                              -{" "}
                              {opportunity.endDate
                                ? new Date(opportunity.endDate).toLocaleDateString()
                                : "—"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900">
                          <div className="font-medium">
                            {opportunity.availableSlots}/{opportunity.slots}
                          </div>
                          <div className="text-xs text-gray-500">available</div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                          {opportunity.location}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                            opportunity.status
                          )}`}
                        >
                          {opportunity.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              opportunity.approvalStatus === 'approved' 
                                ? 'bg-green-100 text-green-800'
                                : opportunity.approvalStatus === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {opportunity.approvalStatus === 'approved' ? 'Approved' :
                             opportunity.approvalStatus === 'rejected' ? 'Rejected' : 'Pending Review'}
                          </span>
                          
                          {/* AILPO Status Only */}
                          {opportunity.ailpo_approval ? (
                            <div className="flex gap-2 text-xs">
                              <div className="flex items-center gap-1">
                                <span className="text-gray-500">AILPO:</span>
                                <span className="text-blue-600 text-xs">★</span>
                                <span className={`px-1 py-0 rounded text-xs ${
                                  opportunity.ailpo_approval?.status === 'approved' 
                                    ? 'bg-green-100 text-green-800'
                                    : opportunity.ailpo_approval?.status === 'rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {opportunity.ailpo_approval?.status || 'pending'}
                                </span>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleView(opportunity.id)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {opportunity.approvalStatus === 'approved' && (
                            <button
                              onClick={() => handleViewMatches(opportunity.id)}
                              className="text-green-600 hover:text-green-900"
                              title="View Student Matches"
                            >
                              <Users className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleEdit(opportunity.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(opportunity.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            {filteredOpportunities.length > 0 && (
              <div className="px-6 py-4 border-t bg-gray-50">
                <div className="flex items-center justify-between text-sm text-gray-700">
                  <div>Showing {filteredOpportunities.length} opportunities</div>
                  <div className="flex space-x-2">
                    <span className="text-gray-500">Total slots:</span>
                    <span className="font-medium">
                      {filteredOpportunities.reduce(
                        (sum, opp) => sum + (opp.availableSlots || 0),
                        0
                      )}{" "}
                      /{" "}
                      {filteredOpportunities.reduce((sum, opp) => sum + (opp.slots || 0), 0)}
                    </span>
                    <span className="text-gray-500">available</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default OJTOpportunities;
