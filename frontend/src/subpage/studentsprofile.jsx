"use client";

import React from "react";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";
import EditProfileModal from "../components/EditProfileModal";
import { getApiBase } from "@/lib/apiBase";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Phone, GraduationCap, MapPin, ImagePlus, Trash2 } from "lucide-react";

function initialsFrom(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "GU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function StudentsProfile() {
  const fileRef = React.useRef(null);

  const [displayName, setDisplayName] = React.useState("Guest");
  const [ud, setUd] = React.useState({});
  const [avatarSrc, setAvatarSrc] = React.useState("");
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  // Fetch fresh data from API
  const fetchStudentProfile = async () => {
    try {
      setIsLoading(true);
      setError("");
      
      // Get student ID from localStorage
      const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
      const studentId = userData?.studentId || userData?.student_id;
      
      if (!studentId) {
        console.log("No student ID found in localStorage, using localStorage data only");
        // Fallback to localStorage data
        const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
        const dn = localStorage.getItem("display_name") || "";
        const full = (dn && dn.trim()) || 
                    (parsed?.firstName ? `${parsed.firstName} ${parsed.lastName || ""}`.trim() : "") ||
                    "Guest";
        setDisplayName(full);
        setUd(parsed || {});
        setIsLoading(false);
        return;
      }

      console.log("Fetching fresh student profile for:", studentId);
      
      // Fetch fresh data from API
      const API_BASE = getApiBase();
      const response = await fetch(`${API_BASE}/students/profile?student_id=${studentId}`);
      const data = await response.json();
      
      console.log("API Response:", data);
      
      if (data.ok && data.student) {
        const student = data.student;
        
        // Helper function to ensure arrays are properly parsed
        const ensureArray = (value) => {
          if (!value) return [];
          if (Array.isArray(value)) return value;
          if (typeof value === 'string') {
            try {
              const parsed = JSON.parse(value);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              // If it's not valid JSON, treat as single item array
              return value.trim() ? [value] : [];
            }
          }
          return [];
        };
        
        // Parse preferred_locations properly
        const preferredLocations = ensureArray(student.preferred_locations);
        const preferredIndustries = ensureArray(student.preferred_industries);
        const technicalSkills = ensureArray(student.technical_skills);
        const softSkills = ensureArray(student.soft_skills);
        
        console.log("Parsed preferred_locations:", preferredLocations);
        
        // Update localStorage with fresh data
        const updatedUserData = {
          studentId: student.student_id,
          student_id: student.student_id,
          firstName: student.first_name,
          lastName: student.last_name,
          email: student.email,
          phone: student.phone,
          university: student.school_name,
          school_name: student.school_name,
          department: student.department,
          academicProgram: student.academic_program,
          academic_program: student.academic_program,
          technicalSkills: technicalSkills,
          technical_skills: technicalSkills,
          softSkills: softSkills,
          soft_skills: softSkills,
          preferredRoles: preferredIndustries,
          preferred_industries: preferredIndustries,
          preferredLocations: preferredLocations,
          preferred_locations: preferredLocations,
        };
        
        localStorage.setItem("user_data", JSON.stringify(updatedUserData));
        
        // Update display name
        const fullName = `${student.first_name} ${student.last_name}`.trim();
        setDisplayName(fullName);
        localStorage.setItem("display_name", fullName);
        
        setUd(updatedUserData);
        console.log("✅ Profile data updated successfully");
      } else {
        console.warn("API returned error, using localStorage data:", data.message);
        // Fallback to localStorage
        const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
        
        // Ensure arrays are properly parsed from localStorage as well
        const ensureArray = (value) => {
          if (!value) return [];
          if (Array.isArray(value)) return value;
          if (typeof value === 'string') {
            try {
              const parsed = JSON.parse(value);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return value.trim() ? [value] : [];
            }
          }
          return [];
        };
        
        // Update parsed data with properly decoded arrays
        const updatedParsed = {
          ...parsed,
          preferredLocations: ensureArray(parsed?.preferredLocations || parsed?.preferred_locations),
          preferred_locations: ensureArray(parsed?.preferredLocations || parsed?.preferred_locations),
          preferredIndustries: ensureArray(parsed?.preferredRoles || parsed?.preferredIndustries || parsed?.preferred_industries),
          preferred_industries: ensureArray(parsed?.preferredRoles || parsed?.preferredIndustries || parsed?.preferred_industries),
          technicalSkills: ensureArray(parsed?.technicalSkills || parsed?.technical_skills),
          technical_skills: ensureArray(parsed?.technicalSkills || parsed?.technical_skills),
          softSkills: ensureArray(parsed?.softSkills || parsed?.soft_skills),
          soft_skills: ensureArray(parsed?.softSkills || parsed?.soft_skills),
        };
        
        const dn = localStorage.getItem("display_name") || "";
        const full = (dn && dn.trim()) || 
                    (updatedParsed?.firstName ? `${updatedParsed.firstName} ${updatedParsed.lastName || ""}`.trim() : "") ||
                    "Guest";
        setDisplayName(full);
        setUd(updatedParsed);
      }
    } catch (err) {
      console.error("Error fetching student profile:", err);
      setError("Failed to load profile data");
      
      // Fallback to localStorage
      try {
        const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
        
        // Ensure arrays are properly parsed from localStorage as well
        const ensureArray = (value) => {
          if (!value) return [];
          if (Array.isArray(value)) return value;
          if (typeof value === 'string') {
            try {
              const parsed = JSON.parse(value);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return value.trim() ? [value] : [];
            }
          }
          return [];
        };
        
        // Update parsed data with properly decoded arrays
        const updatedParsed = {
          ...parsed,
          preferredLocations: ensureArray(parsed?.preferredLocations || parsed?.preferred_locations),
          preferred_locations: ensureArray(parsed?.preferredLocations || parsed?.preferred_locations),
          preferredIndustries: ensureArray(parsed?.preferredRoles || parsed?.preferredIndustries || parsed?.preferred_industries),
          preferred_industries: ensureArray(parsed?.preferredRoles || parsed?.preferredIndustries || parsed?.preferred_industries),
          technicalSkills: ensureArray(parsed?.technicalSkills || parsed?.technical_skills),
          technical_skills: ensureArray(parsed?.technicalSkills || parsed?.technical_skills),
          softSkills: ensureArray(parsed?.softSkills || parsed?.soft_skills),
          soft_skills: ensureArray(parsed?.softSkills || parsed?.soft_skills),
        };
        
        const dn = localStorage.getItem("display_name") || "";
        const full = (dn && dn.trim()) || 
                    (updatedParsed?.firstName ? `${updatedParsed.firstName} ${updatedParsed.lastName || ""}`.trim() : "") ||
                    "Guest";
        setDisplayName(full);
        setUd(updatedParsed || {});
      } catch {
        setDisplayName("Guest");
        setUd({});
      }
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchStudentProfile();
    
    // Make avatar account-specific by using student ID
    try {
      const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
      const studentId = parsed?.studentId || parsed?.student_id || "";
      const storedAvatar = studentId ? localStorage.getItem(`profile_avatar_${studentId}`) || "" : "";
      setAvatarSrc(storedAvatar);
    } catch {
      setAvatarSrc("");
    }
  }, []);

  const onPickFile = () => fileRef.current?.click();

  const onFileChange = (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please choose an image file (PNG, JPG, etc.)");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Max file size is 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setAvatarSrc(dataUrl);
      try {
        // Make avatar account-specific by using student ID
        const studentId = ud?.studentId || ud?.student_id || "";
        if (studentId) {
          localStorage.setItem(`profile_avatar_${studentId}`, dataUrl);
          // Trigger custom event to update navbar
          window.dispatchEvent(new CustomEvent('profileUpdated'));
        }
      } catch {}
      // OPTIONAL: if you have a backend endpoint, you could POST this:
      // fetch("http://localhost:8000/api/student/avatar", { method: "POST", body: ... })
    };
    reader.readAsDataURL(file);
  };

  const onRemovePhoto = () => {
    setAvatarSrc("");
    try {
      // Make avatar removal account-specific by using student ID
      const studentId = ud?.studentId || ud?.student_id || "";
      if (studentId) {
        localStorage.removeItem(`profile_avatar_${studentId}`);
        // Trigger custom event to update navbar
        window.dispatchEvent(new CustomEvent('profileUpdated'));
      }
    } catch {}
  };

  const refreshProfileData = () => {
    fetchStudentProfile();
  };

  // Helper function to ensure arrays are properly parsed
  const ensureArray = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        // If it's not valid JSON, treat as single item array
        return value.trim() ? [value] : [];
      }
    }
    return [];
  };

  // Data fallbacks for safe rendering - comprehensive fallbacks for all possible field names
  const studentId = ud?.studentId || ud?.student_id || "—";
  const email = ud?.email || "—";
  const phone = ud?.phone || "—";
  const program = ud?.academicProgram || ud?.academic_program || "—";
  const department = ud?.department || "—";
  const university = ud?.university || ud?.school_name || "—";
  const tech = ensureArray(ud?.technicalSkills || ud?.technical_skills);
  const soft = ensureArray(ud?.softSkills || ud?.soft_skills);
  const prefInd = ensureArray(ud?.preferredRoles || ud?.preferredIndustries || ud?.preferred_industries);
  const prefLoc = ensureArray(ud?.preferredLocations || ud?.preferred_locations);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Studentsnavbar />

      <main className="flex-1">
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          {/* Header */}
          <Card className="border-0 shadow-md bg-gradient-to-r from-yellow-50 to-blue-50">
            <CardHeader className="space-y-1">
              <CardTitle className="text-3xl font-bold flex items-center gap-2">
                <User className="h-7 w-7 text-yellow-700" />
                {isLoading ? "Loading..." : displayName}
              </CardTitle>
              <CardDescription>Your student profile</CardDescription>
              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
                  ⚠️ {error}
                </div>
              )}
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="border-green-200 text-green-700">Active</Badge>
              <Badge variant="outline" className="border-yellow-300 text-yellow-800">Student</Badge>
              {program !== "—" && (
                <Badge variant="outline" className="border-amber-200 text-amber-700">{program}</Badge>
              )}
              <Button className="ml-auto" variant="outline" onClick={() => (window.location.href = "/internship")}>
                See Top Matches
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Photo + Basics */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Picture</CardTitle>
                <CardDescription>Personalize your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20 ring-2 ring-yellow-600/30">
                    <AvatarImage alt={displayName} src={avatarSrc || undefined} />
                    <AvatarFallback className="bg-yellow-600 text-white text-lg">
                      {initialsFrom(displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-x-2">
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileRef}
                      onChange={onFileChange}
                      className="hidden"
                    />
                    <Button onClick={onPickFile} className="gap-2">
                      <ImagePlus className="h-4 w-4" />
                      Change Picture
                    </Button>
                    {avatarSrc && (
                      <Button onClick={onRemovePhoto} variant="destructive" className="gap-2">
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span><strong>Name:</strong> {displayName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span><strong>Email:</strong> {email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span><strong>Phone:</strong> {phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span><strong>Program:</strong> {program}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span><strong>Department:</strong> {department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span><strong>University:</strong> {university}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span><strong>Student ID:</strong> {studentId}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button variant="outline" className="w-full" onClick={() => setIsEditModalOpen(true)}>
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Right: Registered Details */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Registered Information</CardTitle>
                <CardDescription>
                  What you provided during registration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Education Information */}
                <div>
                  <div className="text-sm font-semibold mb-2">Education Information</div>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">University:</span>
                      <div className="font-medium">{university}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Department:</span>
                      <div className="font-medium">{department}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Program:</span>
                      <div className="font-medium">{program}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Student ID:</span>
                      <div className="font-medium">{studentId}</div>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <div className="text-sm font-semibold mb-2">Contact Information</div>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Email:</span>
                      <div className="font-medium">{email}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Phone:</span>
                      <div className="font-medium">{phone}</div>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm font-semibold mb-2">Technical Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {tech.length ? (
                        tech.map((s, i) => (
                          <Badge key={`tech-${i}`} variant="outline" className="border-gray-200">
                            {s}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No technical skills set.</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold mb-2">Soft Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {soft.length ? (
                        soft.map((s, i) => (
                          <Badge key={`soft-${i}`} variant="outline" className="border-gray-200">
                            {s}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No soft skills set.</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Preferences */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm font-semibold mb-2">Preferred Roles</div>
                    <div className="flex flex-wrap gap-2">
                      {prefInd.length ? (
                        prefInd.map((s, i) => (
                          <Badge key={`ind-${i}`} variant="outline" className="border-gray-200">
                            {s}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No roles set.</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold mb-2">Preferred Locations</div>
                    <div className="flex flex-wrap gap-2">
                      {prefLoc.length ? (
                        prefLoc.map((s, i) => (
                          <Badge key={`loc-${i}`} variant="outline" className="border-gray-200">
                            <MapPin className="h-3 w-3 mr-1" />
                            {s}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No locations set.</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="text-xs text-muted-foreground">
                  Tip: Keep your profile up-to-date to improve your match score on the Internships page.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={refreshProfileData}
      />
    </div>
  );
}
