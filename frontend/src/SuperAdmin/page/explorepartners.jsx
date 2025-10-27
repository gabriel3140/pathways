"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Search, Star, MapPin, Globe, Mail, RefreshCw, Filter, TrendingUp, Brain } from "lucide-react"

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

// API functions
const partnershipAPI = {
  getRecommendations: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const url = `${API_BASE}/api/partnership-recommendations${queryParams ? `?${queryParams}` : ''}`;
    const data = await fetchJSON(url);
    return { success: true, data: data.data || [], meta: data.meta || {} };
  },
  
  getFilterOptions: async () => {
    const data = await fetchJSON(`${API_BASE}/api/partnership-recommendations/filter-options`);
    return { success: true, data: data.data || {} };
  },
  
  getSchoolNeeds: async () => {
    const data = await fetchJSON(`${API_BASE}/api/partnership-recommendations/school-needs`);
    return { success: true, data: data.data || [] };
  },
  
  getStatistics: async () => {
    const data = await fetchJSON(`${API_BASE}/api/partnership-recommendations/statistics`);
    return { success: true, data: data.data || {} };
  }
};

export default function PartnershipDashboard() {
  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedIndustryType, setSelectedIndustryType] = useState("all")
  const [selectedPartnershipCategory, setSelectedPartnershipCategory] = useState("all")
  const [selectedSchoolNeeds, setSelectedSchoolNeeds] = useState([])

  // Data states
  const [partnerships, setPartnerships] = useState([])
  const [filterOptions, setFilterOptions] = useState({
    types: [],
    industryTypes: [],
    partnershipCategories: [],
    locations: [],
    focusAreas: [],
  })
  const [schoolNeedsOptions, setSchoolNeedsOptions] = useState([])
  const [statistics, setStatistics] = useState({})
  
  // UI states
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [lastUpdated, setLastUpdated] = useState(null)

  // Fetch partnerships with current filters
  const fetchPartnerships = async () => {
    setLoading(true);
    setError("");
    
    try {
      const params = {
        search: searchTerm,
        type: selectedType,
        industry_type: selectedIndustryType,
        partnership_category: selectedPartnershipCategory,
        location: selectedLocation,
        focus_area: selectedCategory,
        school_needs: selectedSchoolNeeds,
        sort_by: 'match_score',
        sort_order: 'desc',
        limit: 50
      };

      const result = await partnershipAPI.getRecommendations(params);
      if (result.success) {
        setPartnerships(result.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      setError(err.message || "Failed to load partnership recommendations. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch filter options and initial data
  const fetchInitialData = async () => {
    setLoading(true);
    setError("");
    
    try {
      const [filterOptionsResult, schoolNeedsResult, statisticsResult, partnershipsResult] = await Promise.all([
        partnershipAPI.getFilterOptions(),
        partnershipAPI.getSchoolNeeds(),
        partnershipAPI.getStatistics(),
        partnershipAPI.getRecommendations({
          sort_by: 'match_score',
          sort_order: 'desc',
          limit: 50
        })
      ]);

      if (filterOptionsResult.success) {
        setFilterOptions(filterOptionsResult.data);
      }
      
      if (schoolNeedsResult.success) {
        setSchoolNeedsOptions(schoolNeedsResult.data);
      }
      
      if (statisticsResult.success) {
        setStatistics(statisticsResult.data);
      }
      
      if (partnershipsResult.success) {
        setPartnerships(partnershipsResult.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      setError(err.message || "Failed to load data. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    fetchPartnerships();
  }, [searchTerm, selectedType, selectedLocation, selectedCategory, selectedIndustryType, selectedPartnershipCategory, selectedSchoolNeeds]);

  // Auto-refresh when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchPartnerships();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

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
                <Building2 className="h-8 w-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-900">Partnership Recommendation System</h1>
                {loading && <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />}
              </div>
              <p className="text-lg text-gray-600">National University Lipa - Strategic Partnership Discovery</p>
              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={() => window.location.href = '/explorepartners-online'}
                  variant="outline"
                  size="sm"
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 hover:from-purple-600 hover:to-pink-600"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  Try AI-Powered Version
                </Button>
              </div>
              {lastUpdated && (
                <p className="text-sm text-gray-500">Last updated: {lastUpdated}</p>
              )}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                  <p className="text-sm">{error}</p>
                </div>
              )}
            </div>

            {/* Search and Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Search & Filter Partners
                  <Button
                    onClick={fetchPartnerships}
                    variant="outline"
                    size="sm"
                    className="ml-auto"
                    disabled={loading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search partners..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Partner Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Types</SelectItem>
                        {filterOptions.types?.filter(type => type && type.trim() !== '').map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                    
                  <Select value={selectedIndustryType} onValueChange={setSelectedIndustryType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Industry Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Industries</SelectItem>
                        {filterOptions.industryTypes?.filter(industry => industry && industry.trim() !== '').map((industry) => (
                        <SelectItem key={industry} value={industry}>
                          {industry}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                    
                  <Select value={selectedPartnershipCategory} onValueChange={setSelectedPartnershipCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Partnership Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Categories</SelectItem>
                        {filterOptions.partnershipCategories?.filter(category => category && category.trim() !== '').map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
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
                        {filterOptions.locations?.filter(location => location && location.trim() !== '').map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                    
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Focus Area" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Areas</SelectItem>
                        {filterOptions.focusAreas?.filter(category => category && category.trim() !== '').map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  </div>
                  
                  {/* School Needs Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <TrendingUp className="h-4 w-4 inline mr-1" />
                      School Needs (for better matching):
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {schoolNeedsOptions.map((need) => (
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
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-gray-700">{need}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results Summary */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Recommended Partners ({partnerships.length})
                {loading && <RefreshCw className="h-5 w-5 animate-spin ml-2 inline" />}
              </h2>
              <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-sm">
                Sorted by Match Score
              </Badge>
                {statistics.total_partners && (
                  <Badge variant="outline" className="text-sm">
                    {statistics.total_partners} Total Partners
                  </Badge>
                )}
              </div>
            </div>

            {/* Partnership Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {loading && partnerships.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <RefreshCw className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Loading partnerships...</h3>
                  <p className="text-gray-600">Fetching the best partnership recommendations for you.</p>
                </div>
              ) : partnerships.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No partners found</h3>
                  <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
                </div>
              ) : (
                partnerships.map((partner) => (
                <Card key={partner.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 text-blue-700 rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                            {partner.initials}
                          </div>
                          <div>
                            <CardTitle className="text-xl">{partner.name}</CardTitle>
                            <p className="text-sm text-gray-600">{partner.corporate_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline">{partner.type}</Badge>
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            {partner.industry_type}
                          </Badge>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                            {partner.partnership_category}
                          </Badge>
                          {partner.is_verified && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                              Verified
                            </Badge>
                          )}
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{partner.match_score}% Match</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      {partner.location}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-1">Company Overview</h4>
                      <p className="text-gray-700 text-sm">{partner.description}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-1">Detailed Description</h4>
                      <p className="text-gray-600 text-sm">{partner.detailed_description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Focus Areas</h4>
                        <div className="flex flex-wrap gap-1">
                          {partner.focus_areas?.map((category) => (
                            <Badge key={category} variant="secondary" className="text-xs">
                              {category}
                            </Badge>
                          ))}
                        </div>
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
                        {partner.contact_info?.email && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex items-center gap-1"
                            onClick={() => window.location.href = `mailto:${partner.contact_info.email}`}
                          >
                            <Mail className="h-4 w-4" />
                            Contact
                          </Button>
                        )}
                      </div>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Initiate Partnership
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
