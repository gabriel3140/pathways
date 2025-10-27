"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Search, Star, MapPin, Globe, Mail, RefreshCw, Filter, TrendingUp, Brain, ExternalLink, CheckCircle, AlertCircle } from "lucide-react"

// API Configuration
import { getApiBase } from "@/lib/apiBase";
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return await response.json();
}

// Online Partnership API functions
const onlinePartnershipAPI = {
  getRecommendations: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (Array.isArray(params[key])) {
        params[key].forEach(value => queryParams.append(`${key}[]`, value));
      } else {
        queryParams.append(key, params[key]);
      }
    });
    
    const url = `${API_BASE}/api/online-partnerships/recommendations?${queryParams.toString()}`;
    const data = await fetchJSON(url);
    return { success: true, data: data.data || [], meta: data.meta || {} };
  },
  
  searchCompanies: async (query, industry = '') => {
    const params = new URLSearchParams({ query });
    if (industry) params.append('industry', industry);
    
    const url = `${API_BASE}/api/online-partnerships/search?${params.toString()}`;
    const data = await fetchJSON(url);
    return { success: true, data: data.data || [] };
  },
  
  getCachedRecommendations: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const url = `${API_BASE}/api/online-partnerships/cached?${queryParams}`;
    const data = await fetchJSON(url);
    return { success: true, data: data.data || [] };
  }
};

// School needs categories
const SCHOOL_NEEDS = [
  // Technology & Innovation
  'Technology Training',
  'Digital Innovation',
  'ICT Education',
  'Data Analytics',
  'Cybersecurity',
  'Cloud Computing',
  'Mobile Development',
  'AI Research',
  'Machine Learning',
  'Software Development',
  'Network Infrastructure',
  '5G Research',
  'Blockchain Technology',
  'IoT Development',
  
  // Business & Management
  'Business Management',
  'Financial Services',
  'Banking Training',
  'Investment Analysis',
  'Risk Management',
  'Marketing Research',
  'Supply Chain Management',
  'Project Management',
  'Leadership Development',
  'Entrepreneurship Training',
  'Franchise Development',
  'Retail Management',
  'Customer Service Excellence',
  
  // Healthcare & Medical
  'Healthcare Training',
  'Medical Education',
  'Nursing Programs',
  'Medical Research',
  'Healthcare Management',
  'Medical Technology',
  'Patient Care',
  'Healthcare Innovation',
  
  // Engineering & Manufacturing
  'Engineering Projects',
  'Industrial Research',
  'Manufacturing Processes',
  'Food Technology',
  'Packaging Innovation',
  'Construction Management',
  'Architecture',
  'Civil Engineering',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Environmental Engineering',
  'Power Systems Engineering',
  'Infrastructure Planning',
  
  // Academic & Research
  'Internship Programs',
  'Industry Projects',
  'Career Development',
  'Research Funding',
  'Academic Collaboration',
  'Research Partnerships',
  'Student Exchange',
  'Faculty Development',
  'Curriculum Enhancement',
  'Academic Partnerships',
  'Research Collaboration',
  'Technology Transfer',
  'Innovation Projects',
  'Science Education',
  
  // Specialized Training
  'Startup Incubation',
  'Innovation Labs',
  'Digital Skills',
  'Online Marketing',
  'Data Science',
  'Quantum Computing',
  'Renewable Energy Research',
  'Sustainable Development',
  'Urban Planning',
  'Real Estate Development',
  'Property Management',
  'Tourism Studies',
  'Hospitality Training',
  'Food Technology',
  'Agricultural Innovation'
];

const INDUSTRIES = [
  'Technology',
  'Telecommunications', 
  'Banking',
  'Finance',
  'Healthcare',
  'Medical',
  'Education',
  'Training',
  'Manufacturing',
  'Industrial',
  'Retail',
  'Food & Beverage',
  'Real Estate',
  'Government',
  'Public Sector',
  'NGO',
  'Consulting',
  'Media',
  'Energy',
  'Transportation',
  'Agriculture',
  'Construction',
  'Tourism',
  'Hospitality'
];

const COMPANY_SIZES = [
  'Startup (1-50)',
  'Small (51-500)',
  'Medium (501-2000)',
  'Large (2000+)',
  'Enterprise (10000+)'
];

export default function OnlinePartnershipDashboard() {
  // Filter states
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndustry, setSelectedIndustry] = useState("all")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [selectedCompanySize, setSelectedCompanySize] = useState("large")
  const [selectedSchoolNeeds, setSelectedSchoolNeeds] = useState([])

  // Data states
  const [recommendations, setRecommendations] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [meta, setMeta] = useState({})
  
  // UI states
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [lastUpdated, setLastUpdated] = useState(null)
  const [activeTab, setActiveTab] = useState("recommendations") // recommendations, search

  // Fetch AI-powered recommendations
  const fetchRecommendations = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    
    try {
      const params = {
        school_needs: selectedSchoolNeeds,
        industry: selectedIndustry,
        location: selectedLocation,
        company_size: selectedCompanySize
      };

      const result = await onlinePartnershipAPI.getRecommendations(params);
      if (result.success) {
        setRecommendations(result.data);
        setMeta(result.meta);
        setLastUpdated(new Date().toISOString());
        setSuccess(`Found ${result.data.length} AI-recommended partners!`);
      }
    } catch (err) {
      setError(err.message || "Failed to fetch AI recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Search for specific companies
  const searchCompanies = async () => {
    if (!searchQuery.trim()) return;
    
    setSearching(true);
    setError("");
    
    try {
      const result = await onlinePartnershipAPI.searchCompanies(searchQuery, selectedIndustry);
      if (result.success) {
        setSearchResults(result.data);
        setSuccess(`Found ${result.data.length} companies matching "${searchQuery}"`);
      }
    } catch (err) {
      setError(err.message || "Search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  // Load initial recommendations
  useEffect(() => {
    fetchRecommendations();
  }, []);

  // Auto-refresh when filters change
  useEffect(() => {
    if (selectedSchoolNeeds.length > 0 || selectedIndustry !== "all") {
      fetchRecommendations();
    }
  }, [selectedSchoolNeeds, selectedIndustry, selectedLocation, selectedCompanySize]);

  // Auto-refresh when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchRecommendations();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-600 bg-green-100"
    if (score >= 80) return "text-blue-600 bg-blue-100"
    if (score >= 70) return "text-yellow-600 bg-yellow-100"
    return "text-gray-600 bg-gray-100"
  }

  const getScoreBadge = (score) => {
    if (score >= 90) return "Excellent Match"
    if (score >= 80) return "Very Good Match"
    if (score >= 70) return "Good Match"
    return "Potential Match"
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />

      <div className="flex flex-1">
        <SideBar />
        <div className="min-h-screen bg-white/50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3">
                <Brain className="h-8 w-8 text-purple-600" />
                <h1 className="text-3xl font-bold text-gray-900">AI-Powered Partnership Discovery</h1>
                {loading && <RefreshCw className="h-6 w-6 animate-spin text-purple-600" />}
              </div>
              <p className="text-lg text-gray-600">National University Lipa - Intelligent Partnership Matching</p>
              <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Real-time Company Data
                </div>
                <div className="flex items-center gap-1">
                  <Brain className="h-4 w-4 text-purple-500" />
                  AI-Powered Analysis
                </div>
                <div className="flex items-center gap-1">
                  <ExternalLink className="h-4 w-4 text-blue-500" />
                  Online Sources
                </div>
              </div>
              {lastUpdated && (
                <p className="text-sm text-gray-500">Last updated: {new Date(lastUpdated).toLocaleString()}</p>
              )}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              )}
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    <p className="text-sm">{success}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("recommendations")}
                className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === "recommendations"
                    ? "border-purple-500 text-purple-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Brain className="h-4 w-4 inline mr-2" />
                AI Recommendations
              </button>
              <button
                onClick={() => setActiveTab("search")}
                className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === "search"
                    ? "border-purple-500 text-purple-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Search className="h-4 w-4 inline mr-2" />
                Company Search
              </button>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  {activeTab === "recommendations" ? "AI Recommendation Filters" : "Company Search Filters"}
                  <Button
                    onClick={activeTab === "recommendations" ? fetchRecommendations : searchCompanies}
                    variant="outline"
                    size="sm"
                    className="ml-auto"
                    disabled={loading || searching}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${(loading || searching) ? 'animate-spin' : ''}`} />
                    {activeTab === "recommendations" ? "Get AI Recommendations" : "Search Companies"}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4">
                  {activeTab === "search" && (
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search for companies (e.g., 'Microsoft', 'Banking', 'Technology')..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && searchCompanies()}
                        className="pl-10"
                      />
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                      <SelectTrigger>
                        <SelectValue placeholder="Industry" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Industries</SelectItem>
                        {INDUSTRIES.map((industry) => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Location" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Locations</SelectItem>
                        <SelectItem value="Metro Manila">Metro Manila</SelectItem>
                        <SelectItem value="Makati">Makati</SelectItem>
                        <SelectItem value="Taguig">Taguig</SelectItem>
                        <SelectItem value="Quezon City">Quezon City</SelectItem>
                        <SelectItem value="Pasig">Pasig</SelectItem>
                        <SelectItem value="Mandaluyong">Mandaluyong</SelectItem>
                        <SelectItem value="Pasay">Pasay</SelectItem>
                        <SelectItem value="Manila">Manila</SelectItem>
                        <SelectItem value="Cebu">Cebu</SelectItem>
                        <SelectItem value="Davao">Davao</SelectItem>
                        <SelectItem value="Iloilo">Iloilo</SelectItem>
                        <SelectItem value="Baguio">Baguio</SelectItem>
                        <SelectItem value="Cagayan de Oro">Cagayan de Oro</SelectItem>
                        <SelectItem value="Bacolod">Bacolod</SelectItem>
                        <SelectItem value="Zamboanga">Zamboanga</SelectItem>
                        <SelectItem value="International">International</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select value={selectedCompanySize} onValueChange={setSelectedCompanySize}>
                      <SelectTrigger>
                        <SelectValue placeholder="Company Size" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Sizes</SelectItem>
                        {COMPANY_SIZES.map((size) => (
                          <SelectItem key={size} value={size}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* School Needs Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <TrendingUp className="h-4 w-4 inline mr-1" />
                      School Needs (for AI matching):
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {SCHOOL_NEEDS.map((need) => (
                        <label key={need} className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={selectedSchoolNeeds.includes(need)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedSchoolNeeds([...selectedSchoolNeeds, need]);
                              } else {
                                setSelectedSchoolNeeds(selectedSchoolNeeds.filter(n => n !== need));
                              }
                            }}
                            className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                          />
                          <span className="text-gray-700">{need}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <div className="space-y-6">
              {activeTab === "recommendations" && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">
                      AI Recommendations ({recommendations.length})
                      {loading && <RefreshCw className="h-5 w-5 animate-spin ml-2 inline" />}
                    </h2>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-sm">
                        AI-Powered Matching
                      </Badge>
                      {meta.total_companies && (
                        <Badge variant="outline" className="text-sm">
                          {meta.total_companies} Companies Analyzed
                        </Badge>
                      )}
                    </div>
                  </div>

                  {loading && recommendations.length === 0 ? (
                    <div className="text-center py-12">
                      <RefreshCw className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">AI is analyzing companies...</h3>
                      <p className="text-gray-600">Fetching real-time data and generating intelligent recommendations.</p>
                    </div>
                  ) : recommendations.length === 0 ? (
                    <div className="text-center py-12">
                      <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No recommendations found</h3>
                      <p className="text-gray-600">Try adjusting your school needs or filters to get AI recommendations.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {recommendations.map((partner) => (
                        <Card key={partner.id} className="hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <div className="bg-purple-100 text-purple-700 rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                                    {partner.name.charAt(0)}
                                  </div>
                                  <div>
                                    <CardTitle className="text-xl">{partner.name}</CardTitle>
                                    <p className="text-sm text-gray-600">{partner.industry} • {partner.location}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge variant="outline">{partner.industry}</Badge>
                                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                                    {partner.partnership_potential} Potential
                                  </Badge>
                                  {partner.verified && (
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Verified
                                    </Badge>
                                  )}
                                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${getScoreColor(partner.match_score)}`}>
                                    <Star className="h-4 w-4 fill-current" />
                                    <span className="text-sm font-medium">{partner.match_score}%</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="h-4 w-4" />
                              {partner.location}
                              <span className="mx-2">•</span>
                              <Building2 className="h-4 w-4" />
                              {partner.employee_count?.toLocaleString()} employees
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <h4 className="font-medium mb-1">Company Overview</h4>
                              <p className="text-gray-700 text-sm">{partner.description}</p>
                            </div>

                            <div>
                              <h4 className="font-medium mb-2">AI Analysis</h4>
                              <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-md">
                                {partner.ai_analysis}
                              </p>
                            </div>

                            <div>
                              <h4 className="font-medium mb-2">Partnership Opportunities</h4>
                              <div className="flex flex-wrap gap-1">
                                {partner.partnership_opportunities?.map((area) => (
                                  <Badge key={area} variant="outline" className="text-green-700 border-green-300 text-xs">
                                    {area}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="font-medium mb-2">Why We Recommend</h4>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {partner.recommendation_reasons?.map((reason, index) => (
                                  <li key={index} className="flex items-start gap-2">
                                    <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                    {reason}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t">
                              <div className="flex gap-2">
                                {partner.website && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="flex items-center gap-1"
                                    onClick={() => window.open(partner.website, '_blank')}
                                  >
                                    <Globe className="h-4 w-4" />
                                    Website
                                  </Button>
                                )}
                                {partner.contact_email && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="flex items-center gap-1"
                                    onClick={() => window.location.href = `mailto:${partner.contact_email}`}
                                  >
                                    <Mail className="h-4 w-4" />
                                    Contact
                                  </Button>
                                )}
                              </div>
                              <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                                <Brain className="h-4 w-4 mr-1" />
                                Initiate Partnership
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === "search" && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Search Results ({searchResults.length})
                      {searching && <RefreshCw className="h-5 w-5 animate-spin ml-2 inline" />}
                    </h2>
                    <Badge variant="secondary" className="text-sm">
                      Online Search
                    </Badge>
                  </div>

                  {searching && searchResults.length === 0 ? (
                    <div className="text-center py-12">
                      <Search className="h-12 w-12 animate-pulse text-purple-600 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Searching companies...</h3>
                      <p className="text-gray-600">Querying online databases for "{searchQuery}"</p>
                    </div>
                  ) : searchResults.length === 0 && searchQuery ? (
                    <div className="text-center py-12">
                      <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No companies found</h3>
                      <p className="text-gray-600">Try a different search term or adjust your filters.</p>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {searchResults.map((company, index) => (
                        <Card key={index} className="hover:shadow-lg transition-shadow">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="space-y-2">
                                <CardTitle className="text-xl">{company.name}</CardTitle>
                                <p className="text-sm text-gray-600">{company.industry} • {company.location}</p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge variant="outline">{company.industry}</Badge>
                                  {company.verified && (
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Verified
                                    </Badge>
                                  )}
                                  <Badge variant="secondary" className="text-xs">
                                    {company.data_source}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <h4 className="font-medium mb-1">Company Overview</h4>
                              <p className="text-gray-700 text-sm">{company.description}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium mb-2">Services</h4>
                                <div className="flex flex-wrap gap-1">
                                  {company.services?.map((service) => (
                                    <Badge key={service} variant="secondary" className="text-xs">
                                      {service}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-medium mb-2">Partnership Focus</h4>
                                <div className="flex flex-wrap gap-1">
                                  {company.partnership_focus?.map((focus) => (
                                    <Badge key={focus} variant="outline" className="text-green-700 border-green-300 text-xs">
                                      {focus}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t">
                              <div className="flex gap-2">
                                {company.website && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="flex items-center gap-1"
                                    onClick={() => window.open(company.website, '_blank')}
                                  >
                                    <Globe className="h-4 w-4" />
                                    Website
                                  </Button>
                                )}
                                {company.contact_email && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="flex items-center gap-1"
                                    onClick={() => window.location.href = `mailto:${company.contact_email}`}
                                  >
                                    <Mail className="h-4 w-4" />
                                    Contact
                                  </Button>
                                )}
                              </div>
                              <Button 
                                size="sm" 
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() => {
                                  setSelectedSchoolNeeds(company.partnership_focus || []);
                                  setActiveTab("recommendations");
                                  fetchRecommendations();
                                }}
                              >
                                <Brain className="h-4 w-4 mr-1" />
                                Get AI Analysis
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
