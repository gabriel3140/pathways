"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Clock, Star, TrendingUp, Users, Target, CheckCircle, XCircle, AlertCircle, Clock3, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiBase } from "@/lib/apiBase";

/* JSON helper */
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

function Progress({ value, className = "" }) {
  const clampedValue = Math.min(100, Math.max(0, value || 0));
  return (
    <div className={`w-full bg-muted rounded-full overflow-hidden ${className}`}>
      <div className="bg-primary h-2" style={{ width: `${clampedValue}%` }} />
    </div>
  );
}

function StatusBadge({ status }) {
  const statusConfig = {
    under_review: { label: "Under Review", className: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock3 },
    interview_scheduled: { label: "Interview Scheduled", className: "bg-blue-100 text-blue-800 border-blue-200", icon: Clock },
    rejected: { label: "Rejected", className: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
    offer_received: { label: "Offer Received", className: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle },
  };
  const { label, className, icon: Icon } = statusConfig[status] || {
    label: "Unknown", className: "bg-gray-100 text-gray-800 border-gray-200", icon: AlertCircle,
  };
  return (
    <Badge variant="outline" className={`px-2 py-1 ${className} flex items-center gap-1`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}

export default function Internship() {
  const navigate = useNavigate();

  const alerts = [
    { id: 1, title: "New Match Found: Software Engineer Intern at TechCorp", description: "Based on your skills (React, Node.js) and preferred locations", time: "2 hours ago", priority: "high" },
    { id: 2, title: "Application Update: Data Analyst Intern at GlobalTech", description: "Status changed to Interview Scheduled", time: "1 day ago", priority: "medium" },
    { id: 3, title: "Recommendation: UX Design Intern at CreativeLabs", description: "Matches your interest in UI/UX and portfolio requirements", time: "3 days ago", priority: "low" },
  ];

  const skills = [
    { name: "React", level: 85 }, { name: "Node.js", level: 75 }, { name: "Python", level: 65 },
    { name: "SQL", level: 70 }, { name: "Communication", level: 90 }, { name: "Teamwork", level: 88 }, { name: "Problem Solving", level: 82 },
  ];

  const recentActivity = [
    { id: 1, action: "New application submitted", company: "TechCorp Solutions", position: "Software Engineering Intern", time: "2 hours ago", icon: CheckCircle, color: "text-green-600" },
    { id: 2, action: "Profile updated", company: null, position: "Skills: React, Node.js, SQL", time: "1 day ago", icon: TrendingUp, color: "text-blue-600" },
    { id: 3, action: "Recommendation sent", company: "DataFlow Analytics", position: "Data Science Intern", time: "2 days ago", icon: Target, color: "text-purple-600" },
  ];

  const metrics = [
    { label: "Profile Completion", value: 85, color: "bg-blue-100", icon: Users },
    { label: "Match Score Avg", value: 78, color: "bg-green-100", icon: Target },
    { label: "Application Progress", value: 65, color: "bg-purple-100", icon: TrendingUp },
  ];

  // Fallback samples so page is never empty (all above 20% threshold)
  const sampleMatches = [
    // { id: "internship-1", originalId: 1, company: "TechCorp Solutions", position: "Software Engineering Intern", location: "Remote", duration: "3 months", matchScore: 95, logo: "/placeholder.svg?height=40&width=40", tags: ["React","Node.js","Git","Agile"], description: "Build next-gen web apps with React and Node.js.", successRate: 92, type: 'internship' },
    // { id: "ojt-1", originalId: 1, company: "DICT Company", position: "Web Developer", location: "Metro Manila", duration: "5 months", matchScore: 86, logo: "/placeholder.svg?height=40&width=40", tags: ["HTML/CSS","JavaScript","React","PHP"], description: "Gain hands-on experience in web development.", successRate: 0, type: 'ojt', slots: 6, department: 'SACE', approved: true },
  ];

  const [matchedInternships, setMatchedInternships] = useState(sampleMatches);
  const [usingSamples, setUsingSamples] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState("");

  // "View All" state
  const [showAll, setShowAll] = useState(false);
  const [allLoading, setAllLoading] = useState(false);
  const [allErr, setAllErr] = useState("");
  const [allInternships, setAllInternships] = useState([]);
  const [allFilter, setAllFilter] = useState("all"); // all, ojt, internship
  const [allSort, setAllSort] = useState("match"); // match, company, location

  // Function to fetch matching data
  const fetchMatchingData = async () => {
    try {
      setLoading(true);
      setLoadErr("");

      const ud = JSON.parse(localStorage.getItem("user_data") || "{}");
      const studentId = ud?.studentId || localStorage.getItem("student_id");
      if (!studentId) {
        setLoadErr("No student ID found. Please complete your profile first.");
        setLoading(false);
        return;
      }

      // Fetch both internship matches and immersion opportunity matches
      const API_BASE = getApiBase();
      const [internshipData, immersionData] = await Promise.all([
        fetchJSON(`${API_BASE}/internships/matches?student_id=${encodeURIComponent(studentId)}&limit=5`).catch(() => ({ matches: [] })),
        fetchJSON(`${API_BASE}/immersion-opportunities/student-matches?student_id=${encodeURIComponent(studentId)}&limit=5`).catch(() => ({ data: [] }))
      ]);

      const internshipMatches = Array.isArray(internshipData?.matches) ? internshipData.matches : [];
      const immersionMatches = Array.isArray(immersionData?.data) ? immersionData.data : [];

      // Combine and normalize both types of opportunities
      const allMatches = [
        ...internshipMatches.map((m) => ({
          id: `internship-${m.internship.id}`,
          originalId: m.internship.id,
          company: m.internship.company,
          position: m.internship.position,
          location: m.internship.location || "—",
          duration: m.internship.duration || "—",
          matchScore: m.match_score ?? 0,
          logo: "/placeholder.svg?height=40&width=40",
          tags: (m.internship.tech_skills || []).slice(0, 4),
          description: m.internship.description || "",
          successRate: m.internship.success_rate || 0,
          type: 'internship'
        })),
        ...immersionMatches.map((m) => ({
          id: `ojt-${m.opportunity.id}`,
          originalId: m.opportunity.id,
          company: m.opportunity.company_name,
          position: m.opportunity.position,
          location: m.opportunity.location || "—",
          duration: m.opportunity.duration || "—",
          matchScore: m.match_score ?? 0,
          logo: "/placeholder.svg?height=40&width=40",
          tags: (m.opportunity.preferred_roles || []).slice(0, 4),
          description: m.opportunity.description || "",
          successRate: 0,
          type: 'ojt',
          slots: m.opportunity.available_slots,
          department: m.opportunity.strand,
          approved: m.opportunity.approval_status === 'approved'
        }))
      ];

      // Filter out opportunities with match scores below 20%
      const filteredMatches = allMatches.filter(match => match.matchScore >= 20);
      
      // Sort by match score from highest to lowest
      const sortedMatches = filteredMatches.sort((a, b) => b.matchScore - a.matchScore);

      if (sortedMatches.length > 0) {
        setMatchedInternships(sortedMatches);
        setUsingSamples(false);
      } else {
        setUsingSamples(true);
      }
    } catch (e) {
      setLoadErr(e.message || "Failed to load matches.");
      setUsingSamples(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatchingData();
  }, []);

  // Listen for profile updates from localStorage changes
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user_data' && e.newValue) {
        // Profile was updated, refresh matching data
        fetchMatchingData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events (for same-tab updates)
    const handleProfileUpdate = () => {
      fetchMatchingData();
    };
    
    window.addEventListener('profileUpdated', handleProfileUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  function gotoCompany(posting) {
    // Make buttons reliable + instant:
    // 1) stash full posting to sessionStorage with enhanced data
    const enhancedPosting = {
      ...posting,
      // Add additional metadata for better navigation
      opportunityType: posting.type || 'internship',
      matchScore: posting.matchScore || 0,
      timestamp: new Date().toISOString()
    };
    
    sessionStorage.setItem("selected_internship", JSON.stringify(enhancedPosting));
    
    // 2) navigate based on opportunity type
    // Use originalId for navigation to ensure correct API calls
    const idToUse = posting.originalId || posting.id;
    
    // Both OJT and internship opportunities now go to company page
    navigate("/company", { state: { internship: enhancedPosting } });
  }

  function handleLearnMore(posting) {
    // Show detailed information in a modal or navigate to detailed view
    // Use originalId for navigation to ensure correct API calls
    const idToUse = posting.originalId || posting.id;
    
    // Both OJT and internship opportunities now go to company page
    navigate("/company", { state: { internship: posting, viewMode: 'details' } });
  }

  async function handleViewAll() {
    try {
      setShowAll(true);
      setAllLoading(true);
      setAllErr("");

      const ud = JSON.parse(localStorage.getItem("user_data") || "{}");
      const studentId = ud?.studentId || localStorage.getItem("student_id");
      
      // If no student ID, show sample data for testing
      if (!studentId) {
        const sampleData = [
          {
            id: "internship-1",
            originalId: 1,
            company: "TechCorp Solutions",
            position: "Software Developer Intern",
            location: "Lipa City",
            duration: "3 months",
            matchScore: 95,
            logo: "/placeholder.svg?height=40&width=40",
            tags: ["React", "Node.js", "JavaScript", "Git"],
            description: "Join our development team and work on cutting-edge web applications.",
            successRate: 92,
            type: 'internship'
          },
          {
            id: "ojt-1",
            originalId: 1,
            company: "NU Lipa",
            position: "Accounting Assistant",
            location: "Lipa City",
            duration: "6 months",
            matchScore: 88,
            logo: "/placeholder.svg?height=40&width=40",
            tags: ["Accounting", "Bookkeeping", "Excel", "Financial Analysis"],
            description: "Assist with accounting tasks and financial reporting.",
            successRate: 0,
            type: 'ojt',
            slots: 5,
            department: 'SABM',
            approved: true
          },
          {
            id: "ojt-2",
            originalId: 2,
            company: "Acer Philippines",
            position: "IT Support Specialist",
            location: "Quezon City",
            duration: "4 months",
            matchScore: 82,
            logo: "/placeholder.svg?height=40&width=40",
            tags: ["IT Support", "Hardware", "Networking", "Troubleshooting"],
            description: "Provide technical support and maintain IT infrastructure.",
            successRate: 0,
            type: 'ojt',
            slots: 3,
            department: 'SACE',
            approved: true
          }
        ];
        setAllInternships(sampleData);
        setAllLoading(false);
        return;
      }

      // Fetch both internship matches and immersion opportunity matches with higher limits
      const API_BASE = getApiBase();
      const [internshipData, immersionData] = await Promise.all([
        fetchJSON(`${API_BASE}/internships/matches?student_id=${encodeURIComponent(studentId)}&limit=50`).catch(() => ({ matches: [] })),
        fetchJSON(`${API_BASE}/immersion-opportunities/student-matches?student_id=${encodeURIComponent(studentId)}&limit=50`).catch(() => ({ data: [] }))
      ]);

      const internshipMatches = Array.isArray(internshipData?.matches) ? internshipData.matches : [];
      const immersionMatches = Array.isArray(immersionData?.data) ? immersionData.data : [];

      // Combine and normalize both types of opportunities
      const allMatches = [
        ...internshipMatches.map((m) => ({
          id: `internship-${m.internship.id}`,
          originalId: m.internship.id,
          company: m.internship.company,
          position: m.internship.position,
          location: m.internship.location || "—",
          duration: m.internship.duration || "—",
          matchScore: m.match_score ?? 0,
          logo: "/placeholder.svg?height=40&width=40",
          tags: (m.internship.tech_skills || []).slice(0, 4),
          description: m.internship.description || "",
          successRate: m.internship.success_rate || 0,
          type: 'internship'
        })),
        ...immersionMatches.map((m) => ({
          id: `ojt-${m.opportunity.id}`,
          originalId: m.opportunity.id,
          company: m.opportunity.company_name,
          position: m.opportunity.position,
          location: m.opportunity.location || "—",
          duration: m.opportunity.duration || "—",
          matchScore: m.match_score ?? 0,
          logo: "/placeholder.svg?height=40&width=40",
          tags: (m.opportunity.preferred_roles || []).slice(0, 4),
          description: m.opportunity.description || "",
          successRate: 0,
          type: 'ojt',
          slots: m.opportunity.available_slots,
          department: m.opportunity.strand,
          approved: m.opportunity.approval_status === 'approved'
        }))
      ];

      // Filter out opportunities with match scores below 20%
      const filteredMatches = allMatches.filter(match => match.matchScore >= 20);
      
      // Sort by match score from highest to lowest
      const sortedMatches = filteredMatches.sort((a, b) => b.matchScore - a.matchScore);
      
      setAllInternships(sortedMatches);
    } catch (e) {
      setAllErr(e.message || "Failed to load opportunities.");
    } finally {
      setAllLoading(false);
    }
  }

  // Filter and sort the opportunities
  const filteredAndSortedOpportunities = allInternships
    .filter(opp => {
      if (allFilter === "all") return true;
      return opp.type === allFilter;
    })
    .sort((a, b) => {
      switch (allSort) {
        case "match":
          return b.matchScore - a.matchScore;
        case "company":
          return a.company.localeCompare(b.company);
        case "location":
          return a.location.localeCompare(b.location);
        default:
          return b.matchScore - a.matchScore;
      }
    });

  const emptyState = (
    <div className="border rounded-lg p-6 text-center text-sm text-muted-foreground">
      <p className="mb-2">No high-quality matches found (20%+ match score).</p>
      <p className="mb-3 text-xs">Only opportunities with match scores of 20% or higher are shown to ensure relevance.</p>
      <div className="flex items-center justify-center gap-2">
        <Button variant="outline" onClick={() => (window.location.href = "/profilesetup")}>Edit Profile</Button>
        <Button variant="outline" onClick={() => (window.location.reload())}>Try Again</Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Studentsnavbar />
      <main className="flex-1">
        {/* keep content inside the box */}
        <div className="container mx-auto max-w-7xl p-4 md:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personalized Matches */}
              <Card className="bg-gradient-to-br from-background to-muted/20 border border-border shadow-sm overflow-hidden rounded-xl">
                <CardHeader className="space-y-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl">Top Matches for You</CardTitle>
                      <CardDescription>Based on your profile, preferences, and application history</CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="border-green-200 text-green-700">
                        <div className="flex items-center gap-1">
                          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
                          <span>{loading ? "Loading…" : "Updated today"}</span>
                        </div>
                      </Badge>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={fetchMatchingData}
                        disabled={loading}
                        className="hover:bg-blue-50 hover:border-blue-300"
                      >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <TrendingUp className="h-4 w-4 mr-1" />}
                        Refresh
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleViewAll}
                        className="hover:bg-blue-50 hover:border-blue-300"
                      >
                        View All
                      </Button>
                      {usingSamples && !loading && (
                        <Badge variant="outline" className="border-amber-200 text-amber-700">
                          Showing sample results
                        </Badge>
                      )}
                    </div>
                  </div>
                  {loadErr && <div className="text-xs text-red-600 mt-2">{loadErr}</div>}
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-blue-200 text-blue-700"><Users className="h-4 w-4 mr-1" /><span>Recommended for you</span></Badge>
                      <Badge variant="outline" className="border-amber-200 text-amber-700"><Target className="h-4 w-4 mr-1" /><span>High match score</span></Badge>
                      <Badge variant="outline" className="border-green-200 text-green-700"><CheckCircle className="h-4 w-4 mr-1" /><span>20%+ match only</span></Badge>
                    </div>
                  </div>

                  {/* Matches list */}
                  <div className="space-y-6">
                    {(!loading && matchedInternships.length === 0) ? (
                      emptyState
                    ) : (
                      matchedInternships.map((internship) => (
                        <Card 
                          key={internship.id} 
                          className="bg-card border-border hover:shadow-lg hover:border-blue-300 transition-all duration-200 cursor-pointer group"
                          onClick={() => handleLearnMore(internship)}
                        >
                          <CardContent className="p-6">
                            <div className="flex flex-col gap-4">
                              {/* header row */}
                              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div className="flex items-start gap-4">
                                  <Avatar className="bg-gray-100 w-12 h-12">
                                    <AvatarImage src={internship.logo || "/placeholder.svg?height=40&width=40"} alt={internship.company} />
                                    <AvatarFallback>{(internship.company || "?").slice(0, 2).toUpperCase()}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold text-lg">{internship.position}</h3>
                                      <Badge variant="outline" className={
                                        internship.type === 'ojt' 
                                          ? 'border-blue-200 text-blue-700' 
                                          : 'border-green-200 text-green-700'
                                      }>
                                        {internship.type === 'ojt' ? 'OJT' : 'Internship'}
                                      </Badge>
                                    </div>
                                    <div className="text-sm font-medium text-gray-700 mb-2">{internship.company}</div>
                                    <div className="text-muted-foreground flex flex-wrap items-center gap-4 mt-1">
                                      <div className="flex items-center gap-1"><MapPin className="h-4 w-4" /><span>{internship.location}</span></div>
                                      <div className="flex items-center gap-1"><Clock className="h-4 w-4" /><span>{internship.duration}</span></div>
                                      {internship.type === 'ojt' && internship.slots && (
                                        <div className="flex items-center gap-1"><Users className="h-4 w-4" /><span>{internship.slots} slots</span></div>
                                      )}
                                      {internship.type === 'ojt' && internship.department && (
                                        <div className="flex items-center gap-1"><Target className="h-4 w-4" /><span>{internship.department}</span></div>
                                      )}
                                      {internship.type === 'internship' && (
                                      <div className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-500" /><span>Success Rate: {internship.successRate}%</span></div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 self-start md:self-auto">
                                  <Badge className="bg-gray-200">{internship.matchScore}% Match</Badge>
                                </div>
                              </div>

                              {/* tags */}
                              {internship.tags?.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {internship.tags.map((tag, i) => (
                                    <Badge key={`${internship.id}-tag-${i}`} variant="outline" className="border-gray-200">{tag}</Badge>
                                  ))}
                                </div>
                              )}

                              {/* description */}
                              <p className="text-muted-foreground">{internship.description}</p>
                              
                              {/* Click hint */}
                              <div className="text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                <span>Click to view full details</span>
                                <span>→</span>
                              </div>

                              {/* CTA row - ALWAYS VISIBLE */}
                              <div className="flex flex-wrap gap-2 justify-end pt-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLearnMore(internship);
                                  }}
                                  className="hover:bg-blue-50 hover:border-blue-300"
                                  aria-label="Learn more"
                                >
                                  Learn More
                                </Button>
                                <Button
                                  size="sm"
                                  className="bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    gotoCompany(internship);
                                  }}
                                  aria-label="Apply now"
                                >
                                  Apply Now
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Optional: Application Status (placeholders) */}
              <Card className="overflow-hidden rounded-xl">
                <CardHeader>
                  <CardTitle>Application Status</CardTitle>
                  <CardDescription>Track your applications and next steps</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { company: "TechCorp Solutions", position: "Software Engineering Intern", status: "interview_scheduled", nextStep: "Technical interview on Jan 20, 10:00 AM" },
                      { company: "DataFlow Analytics", position: "Data Science Intern", status: "under_review", nextStep: "Awaiting HR review" },
                      { company: "DesignStudio Pro", position: "UX Design Intern", status: "rejected", nextStep: "Consider updating your design portfolio" },
                    ].map((app, idx) => (
                      <div key={idx} className="flex items-center justify-between border rounded-lg p-4">
                        <div>
                          <div className="font-medium">{app.position} at {app.company}</div>
                          <div className="text-sm text-muted-foreground">{app.nextStep}</div>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* View All section */}
              {showAll && (
                <Card className="overflow-hidden rounded-xl">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <CardTitle>All Matching Opportunities</CardTitle>
                        <CardDescription>Browse all opportunities sorted by match score (20%+ match only)</CardDescription>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setShowAll(false)}>
                        <X className="h-4 w-4 mr-2" />
                        Close
                      </Button>
                    </div>
                    {/* Filter and Sort Controls */}
                    <div className="flex flex-wrap gap-4 items-center">
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium">Filter:</label>
                        <select 
                          value={allFilter} 
                          onChange={(e) => setAllFilter(e.target.value)}
                          className="border rounded px-2 py-1 text-sm"
                        >
                          <option value="all">All Types</option>
                          <option value="ojt">OJT Only</option>
                          <option value="internship">Internship Only</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium">Sort by:</label>
                        <select 
                          value={allSort} 
                          onChange={(e) => setAllSort(e.target.value)}
                          className="border rounded px-2 py-1 text-sm"
                        >
                          <option value="match">Match Score</option>
                          <option value="company">Company Name</option>
                          <option value="location">Location</option>
                        </select>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Showing {filteredAndSortedOpportunities.length} high-quality opportunities (20%+ match)
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {allLoading && <div className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading opportunities...</div>}
                    {allErr && <div className="text-sm text-red-600">{allErr}</div>}
                    {!allLoading && !allErr && allInternships.length === 0 && (
                      <div className="text-sm text-muted-foreground text-center py-8">
                        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p>No high-quality opportunities found (20%+ match score).</p>
                        <p className="text-xs mt-2">Only opportunities with match scores of 20% or higher are shown. Try updating your profile preferences to see more matches.</p>
                      </div>
                    )}
                    {filteredAndSortedOpportunities.map((i) => (
                      <div 
                        key={i.id} 
                        className="border rounded-lg p-4 hover:shadow-lg hover:border-blue-300 transition-all duration-200 cursor-pointer group"
                        onClick={() => handleLearnMore(i)}
                      >
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="font-medium text-lg group-hover:text-blue-600 transition-colors">{i.position}</div>
                              <Badge variant="outline" className={
                                i.type === 'ojt' 
                                  ? 'border-blue-200 text-blue-700 bg-blue-50' 
                                  : 'border-green-200 text-green-700 bg-green-50'
                              }>
                                {i.type === 'ojt' ? 'OJT' : 'Internship'}
                              </Badge>
                              <Badge className={
                                i.matchScore >= 80 ? 'bg-green-100 text-green-800 border-green-200' :
                                i.matchScore >= 60 ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                i.matchScore >= 40 ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                'bg-red-100 text-red-800 border-red-200'
                              }>
                                {i.matchScore}% Match
                              </Badge>
                            </div>
                            <div className="text-sm font-medium text-gray-700 mb-2 group-hover:text-gray-900 transition-colors">{i.company}</div>
                            <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-4 mb-3">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {i.location}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {i.duration}
                              </div>
                              {i.type === 'ojt' && i.slots && (
                                <div className="flex items-center gap-1">
                                  <Users className="h-4 w-4" />
                                  {i.slots} slots available
                                </div>
                              )}
                              {i.type === 'ojt' && i.department && (
                                <div className="flex items-center gap-1">
                                  <Target className="h-4 w-4" />
                                  {i.department}
                                </div>
                              )}
                              {i.type === 'internship' && (
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 text-amber-500" />
                                  Success Rate: {i.successRate}%
                                </div>
                              )}
                            </div>
                            {i.description && (
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{i.description}</p>
                            )}
                            {i.tags && i.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {i.tags.map((tag, index) => (
                                  <Badge key={index} variant="outline" className="text-xs hover:bg-gray-100 transition-colors">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            <div className="text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                              Click to view details →
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 md:flex-row md:items-center">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLearnMore(i);
                              }}
                              className="hover:bg-blue-50 hover:border-blue-300"
                            >
                              Learn More
                            </Button>
                            <Button 
                              size="sm" 
                              className="bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md transition-all" 
                              onClick={(e) => {
                                e.stopPropagation();
                                gotoCompany(i);
                              }}
                            >
                              Apply Now
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column (unchanged decorative cards) */}
            <div className="space-y-6">
              {/* Alerts */}
              <Card className="overflow-hidden rounded-xl">
                <CardHeader><CardTitle>Updates & Alerts</CardTitle><CardDescription>Recent matches and application updates</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  {alerts.map((alert) => (
                    <div key={alert.id} className="flex items-start gap-3">
                      <div className={`mt-1 h-2 w-2 rounded-full ${
                        alert.priority === "high" ? "bg-red-500" :
                        alert.priority === "medium" ? "bg-yellow-500" : "bg-blue-500"
                      }`} />
                      <div>
                        <div className="font-medium">{alert.title}</div>
                        <div className="text-sm text-muted-foreground">{alert.description}</div>
                        <div className="text-xs text-muted-foreground mt-1">{alert.time}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Skills */}
              <Card className="overflow-hidden rounded-xl">
                <CardHeader><CardTitle>Skills Profile</CardTitle><CardDescription>Your current skill levels</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  {skills.map((skill) => (
                    <div key={skill.name}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{skill.name}</span>
                        <span className="text-sm text-muted-foreground">{skill.level}%</span>
                      </div>
                      <Progress value={skill.level} />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="overflow-hidden rounded-xl">
                <CardHeader><CardTitle>Recent Activity</CardTitle><CardDescription>Your latest interactions</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <activity.icon className={`h-5 w-5 mt-0.5 ${activity.color}`} />
                      <div>
                        <div className="font-medium">{activity.action}</div>
                        <div className="text-sm text-muted-foreground">
                          {activity.company ? (<>{activity.position} at {activity.company}</>) : (activity.position)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">{activity.time}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Metrics */}
              <Card className="overflow-hidden rounded-xl">
                <CardHeader><CardTitle>Profile Metrics</CardTitle><CardDescription>How your profile compares</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  {metrics.map((metric, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <metric.icon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{metric.label}</span>
                        </div>
                        <span className="text-sm font-medium">{metric.value}%</span>
                      </div>
                      <Progress value={metric.value} className={metric.color} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
