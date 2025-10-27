"use client"

import { useState, useEffect } from "react"
import Header from "../components/Admin_header"
import { getApiBase } from "@/lib/apiBase"
import Sidebar from "../components/Admin_sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, TrendingUp, CheckCircle2, AlertCircle, Filter, ExternalLink, Loader2 } from "lucide-react"

// API Helper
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
  const isJson = ct.includes("application/json");
  const data = isJson ? await res.json() : { message: await res.text() };
  if (!res.ok || (isJson && data?.success === false)) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

const API_BASE = getApiBase();
const API = {
  getPartnershipRecommendations: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetchJSON(`${API_BASE}/partnership-recommendations?${queryString}`);
  },
  getOnlineRecommendations: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetchJSON(`${API_BASE}/online-partnerships/recommendations?${queryString}`);
  },
  getStatistics: () => fetchJSON(`${API_BASE}/partnership-recommendations/statistics`),
  getSchoolNeeds: () => fetchJSON(`${API_BASE}/partnership-recommendations/school-needs`),
};

const DEPARTMENTS = [
  "All Departments",
  "Information Technology",
  "Computer Science",
  "Architecture",
  "Civil Engineering",
  "Nursing",
  "Medical Technology",
  "Psychology",
  "Accountancy",
  "Financial Management",
  "Marketing Management",
  "Tourism",
]

const partnerPostings = [
  {
    id: 1,
    company: "TechCorp Solutions",
    position: "Software Engineering Intern",
    departments: ["Information Technology", "Computer Science"],
    alignmentScore: 95,
    postedDate: "2025-10-01",
    deadline: "2025-10-20",
    slots: 5,
    description: "Seeking talented students for full-stack development internship program.",
    requirements: ["Programming fundamentals", "Web development", "Database knowledge"],
    status: "active",
  },
  {
    id: 2,
    company: "BuildRight Architecture",
    position: "Architectural Design Assistant",
    departments: ["Architecture"],
    alignmentScore: 92,
    postedDate: "2025-09-28",
    deadline: "2025-10-15",
    slots: 3,
    description: "Opportunity to work on residential and commercial design projects.",
    requirements: ["AutoCAD proficiency", "Design principles", "3D modeling"],
    status: "active",
  },
  {
    id: 3,
    company: "HealthFirst Medical Center",
    position: "Clinical Nursing Trainee",
    departments: ["Nursing", "Medical Technology"],
    alignmentScore: 98,
    postedDate: "2025-10-03",
    deadline: "2025-10-25",
    slots: 8,
    description: "Comprehensive clinical training program in various hospital departments.",
    requirements: ["Patient care basics", "Medical terminology", "Clinical skills"],
    status: "active",
  },
  {
    id: 4,
    company: "Global Finance Group",
    position: "Financial Analyst Intern",
    departments: ["Accountancy", "Financial Management"],
    alignmentScore: 88,
    postedDate: "2025-09-25",
    deadline: "2025-10-10",
    slots: 4,
    description: "Learn financial modeling, analysis, and reporting in a corporate setting.",
    requirements: ["Excel proficiency", "Financial accounting", "Analytical skills"],
    status: "active",
  },
  {
    id: 5,
    company: "Paradise Resorts International",
    position: "Tourism Operations Trainee",
    departments: ["Tourism", "Marketing Management"],
    alignmentScore: 90,
    postedDate: "2025-10-02",
    deadline: "2025-10-18",
    slots: 6,
    description: "Hands-on experience in resort operations, guest services, and marketing.",
    requirements: ["Customer service", "Communication skills", "Cultural awareness"],
    status: "active",
  },
  {
    id: 6,
    company: "MindWell Psychology Clinic",
    position: "Psychology Research Assistant",
    departments: ["Psychology"],
    alignmentScore: 94,
    postedDate: "2025-09-30",
    deadline: "2025-10-22",
    slots: 2,
    description: "Assist in clinical research and patient assessment programs.",
    requirements: ["Research methods", "Statistical analysis", "Ethics in psychology"],
    status: "active",
  },
  {
    id: 7,
    company: "Infrastructure Builders Inc.",
    position: "Civil Engineering Intern",
    departments: ["Civil Engineering"],
    alignmentScore: 91,
    postedDate: "2025-09-27",
    deadline: "2025-10-12",
    slots: 4,
    description: "Work on infrastructure projects including roads, bridges, and buildings.",
    requirements: ["Engineering fundamentals", "CAD software", "Site surveying"],
    status: "active",
  },
]

const systemRecommendations = [
  {
    id: 1,
    type: "high-match",
    title: "Excellent Match: TechCorp for IT & CS Students",
    description:
      "TechCorp Solutions posting shows 95% alignment with IT and CS curriculum. Strong emphasis on modern web technologies covered in your programs.",
    departments: ["Information Technology", "Computer Science"],
    priority: "high",
    action: "Recommend promoting this opportunity to students",
  },
  {
    id: 2,
    type: "capacity",
    title: "High Capacity Opportunity: HealthFirst Medical",
    description:
      "HealthFirst offers 8 slots with comprehensive training. Excellent for Nursing and Medical Technology students seeking clinical experience.",
    departments: ["Nursing", "Medical Technology"],
    priority: "high",
    action: "Consider organizing information session",
  },
  {
    id: 3,
    type: "deadline",
    title: "Urgent: Global Finance Deadline Approaching",
    description:
      "Application deadline is October 10th. Only 5 days remaining for Financial Management and Accountancy students.",
    departments: ["Accountancy", "Financial Management"],
    priority: "urgent",
    action: "Send immediate notification to students",
  },
  {
    id: 4,
    type: "new-partner",
    title: "New Partner: Paradise Resorts International",
    description:
      "First-time partnership with established resort chain. Great opportunity to build long-term relationship for Tourism program.",
    departments: ["Tourism", "Marketing Management"],
    priority: "medium",
    action: "Schedule meeting with partner representative",
  },
  {
    id: 5,
    type: "curriculum-match",
    title: "Strong Curriculum Alignment: BuildRight Architecture",
    description:
      "Required skills directly match Architecture program learning outcomes. AutoCAD and 3D modeling are core competencies.",
    departments: ["Architecture"],
    priority: "high",
    action: "Feature in department newsletter",
  },
]

function PartnerAlignmentViewer() {
  const [selectedDepartment, setSelectedDepartment] = useState("All Departments")
  const [activeTab, setActiveTab] = useState("postings")
  const [partnershipRecommendations, setPartnershipRecommendations] = useState([])
  const [onlineRecommendations, setOnlineRecommendations] = useState([])
  const [statistics, setStatistics] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [selectedDepartment]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const schoolNeeds = selectedDepartment === "All Departments" 
        ? ["Internship Programs", "Industry Projects", "Career Development", "Research Funding"]
        : [selectedDepartment + " Internships", selectedDepartment + " Projects"];

      const [partnershipData, onlineData, statsData] = await Promise.all([
        API.getPartnershipRecommendations({ 
          school_needs: schoolNeeds,
          limit: 20 
        }),
        API.getOnlineRecommendations({ 
          school_needs: schoolNeeds,
          limit: 10 
        }),
        API.getStatistics()
      ]);

      setPartnershipRecommendations(partnershipData.data || []);
      setOnlineRecommendations(onlineData.data || []);
      setStatistics(statsData.data || {});
    } catch (e) {
      setError(e.message || "Failed to load partnership data");
      console.error("Error loading data:", e);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecommendations = partnershipRecommendations.filter((rec) =>
    selectedDepartment === "All Departments" ? true : 
    rec.focus_areas?.some(area => area.toLowerCase().includes(selectedDepartment.toLowerCase()))
  )

  const getAlignmentColor = (score) => {
    if (score >= 90) return "text-green-600 dark:text-green-400"
    if (score >= 80) return "text-blue-600 dark:text-blue-400"
    return "text-yellow-600 dark:text-yellow-400"
  }

  const getPriorityBadge = (priority) => {
    const variants = {
      high: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      urgent: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    }
    return variants[priority] || variants.medium
  }

  return (
    <div className="h-screen w-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0 min-w-0">
        <Sidebar />
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="container mx-auto space-y-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold tracking-tight text-balance">Partner Alignment Viewer</h1>
              <p className="text-muted-foreground text-lg text-pretty">
                Review industry partner postings and system-generated recommendations for your academic programs
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Loading partnership data...</span>
              </div>
            )}

            {!loading && (
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Partnership Recommendations</CardTitle>
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{partnershipRecommendations.length}</div>
                    <p className="text-xs text-muted-foreground">
                      {selectedDepartment === "All Departments" ? "All departments" : selectedDepartment}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Online Recommendations</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{onlineRecommendations.length}</div>
                    <p className="text-xs text-muted-foreground">External suggestions</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Alignment</CardTitle>
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {partnershipRecommendations.length > 0
                        ? Math.round(partnershipRecommendations.reduce((sum, p) => sum + (p.match_score || 0), 0) / partnershipRecommendations.length)
                        : 0}
                      %
                    </div>
                    <p className="text-xs text-muted-foreground">Program match score</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Partners</CardTitle>
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{statistics.total_partners || 0}</div>
                    <p className="text-xs text-muted-foreground">Active database</p>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-[280px]">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {!loading && (
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                  <TabsTrigger value="postings">Partnership Recommendations</TabsTrigger>
                  <TabsTrigger value="recommendations">Online Recommendations</TabsTrigger>
                </TabsList>

                <TabsContent value="postings" className="space-y-4">
                  {partnershipRecommendations.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No partnership recommendations found for selected department</p>
                      </CardContent>
                    </Card>
                  ) : (
                    partnershipRecommendations.map((partner) => (
                    <Card key={partner.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-xl">{partner.name || partner.corporate_name}</CardTitle>
                            <CardDescription className="text-base">{partner.type} • {partner.location}</CardDescription>
                          </div>
                          <div className="text-right space-y-1">
                            <div className={`text-2xl font-bold ${getAlignmentColor(partner.match_score)}`}>
                              {Math.round(partner.match_score || 0)}%
                            </div>
                            <p className="text-xs text-muted-foreground">Match Score</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">{partner.description}</p>

                        <div className="flex flex-wrap gap-2">
                          {(partner.focus_areas || []).slice(0, 3).map((area, index) => (
                            <Badge key={index} variant="secondary">
                              {area}
                            </Badge>
                          ))}
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold">Partnership Opportunities</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {(partner.partnership_opportunities || []).slice(0, 3).map((opp, idx) => (
                                <li key={idx} className="flex items-center gap-2">
                                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                                  {opp}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold">Details</h4>
                            <div className="text-sm text-muted-foreground space-y-1">
                              <p>
                                <span className="font-medium">Industry:</span> {partner.industry_type}
                              </p>
                              <p>
                                <span className="font-medium">Established:</span> {partner.established_year}
                              </p>
                              <p>
                                <span className="font-medium">Employees:</span> {partner.employee_count || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button className="flex-1">
                            View Full Details
                            <ExternalLink className="ml-2 h-4 w-4" />
                          </Button>
                          <Button variant="outline">Contact Partner</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

                <TabsContent value="recommendations" className="space-y-4">
                  {onlineRecommendations.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No online recommendations for selected department</p>
                      </CardContent>
                    </Card>
                  ) : (
                    onlineRecommendations.map((company) => (
                    <Card key={company.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-lg">{company.name}</CardTitle>
                              <Badge variant={company.verified ? "default" : "secondary"}>
                                {company.verified ? "Verified" : "Unverified"}
                              </Badge>
                            </div>
                            <CardDescription>{company.industry} • {company.location}</CardDescription>
                          </div>
                          <div className="text-right space-y-1">
                            <div className={`text-2xl font-bold ${getAlignmentColor(company.match_score)}`}>
                              {Math.round(company.match_score || 0)}%
                            </div>
                            <p className="text-xs text-muted-foreground">AI Match Score</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">{company.description}</p>

                        <div className="flex flex-wrap gap-2">
                          {(company.partnership_focus || []).slice(0, 3).map((focus, index) => (
                            <Badge key={index} variant="outline">
                              {focus}
                            </Badge>
                          ))}
                        </div>

                        <div className="bg-muted p-4 rounded-lg">
                          <p className="text-sm font-medium mb-1">AI Analysis:</p>
                          <p className="text-sm text-muted-foreground">{company.ai_analysis}</p>
                        </div>

                        <div className="flex gap-2">
                          <Button size="sm">View Details</Button>
                          <Button size="sm" variant="outline">
                            Add to Database
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PartnerAlignmentViewer
