"use client"

import { ChevronDown, MapPin, Calendar, Users, Briefcase, Clock, Building } from "lucide-react"
import { useState, useEffect } from "react"
import axios from 'axios'
import { getApiBase } from "@/lib/apiBase";
import Studentsnavbar from "../components/studentsnavbar"
import Footer from "../components/footer"

const strandTitles = {
  "STEM": "Science Technology Engineering Mathematics",
  "HUMSS": "Humanities and Social Sciences",
  "ABM": "Accountancy, Business, and Management"
};

// ============= AXIOS API CONFIGURATION =============
const API_BASE_URL = getApiBase();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============= API SERVICES =============
const immersionAPI = {
  // Get all available opportunities
  getAvailable: async (params = {}) => {
    try {
      // Get student ID from localStorage if available
      const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
      const studentId = userData.studentId || localStorage.getItem('student_id');
      
      // Add student_id to params if available
      if (studentId) {
        params.student_id = studentId;
      }
      
      const response = await api.get('/api/immersion-opportunities-available', { params });
      return {
        success: true,
        data: response.data.data || [],
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch opportunities',
        status: error.response?.status
      };
    }
  },

  // Get opportunities by strand
  getByStrand: async (strand) => {
    try {
      const response = await api.get(`/api/immersion-opportunities/strand/${strand}`);
      return {
        success: true,
        data: response.data.data || [],
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch opportunities by strand',
        status: error.response?.status
      };
    }
  },

  // Get single opportunity details
  getById: async (id) => {
    try {
      const response = await api.get(`/api/immersion-opportunities/${id}`);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch opportunity details',
        status: error.response?.status
      };
    }
  }
};

function Immersion() {
  const [selectedStrand, setSelectedStrand] = useState("")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const strands = [
    { value: "STEM", label: "STEM" },
    { value: "HUMSS", label: "HUMSS" },
    { value: "ABM", label: "ABM" },
  ]

  // ============= EFFECTS =============
  useEffect(() => {
    fetchOpportunities();
  }, []);

  useEffect(() => {
    if (selectedStrand) {
      fetchOpportunitiesByStrand(selectedStrand);
    } else {
      fetchOpportunities();
    }
  }, [selectedStrand]);

  // ============= API FUNCTIONS =============
  const fetchOpportunities = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await immersionAPI.getAvailable();
      if (result.success) {
        setOpportunities(result.data);
      } else {
        setError(result.error);
        setOpportunities([]);
      }
    } catch (err) {
      setError('Network error. Please check your connection.');
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOpportunitiesByStrand = async (strand) => {
    setLoading(true);
    setError('');
    try {
      const result = await immersionAPI.getByStrand(strand);
      if (result.success) {
        setOpportunities(result.data);
      } else {
        setError(result.error);
        setOpportunities([]);
      }
    } catch (err) {
      setError('Network error. Please check your connection.');
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStrandSelect = (strand) => {
    setSelectedStrand(strand.label)
    setIsDropdownOpen(false)
  }

  const clearStrandFilter = () => {
    setSelectedStrand("")
    setIsDropdownOpen(false)
  }

  // ============= UTILITY FUNCTIONS =============
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStrandColor = (strand) => {
    switch (strand) {
      case 'STEM': return 'bg-green-100 text-green-800';
      case 'ABM': return 'bg-purple-100 text-purple-800';
      case 'HUMSS': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Full': return 'bg-red-100 text-red-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const handleViewDetails = (id) => {
    // Navigate to opportunity details page
    window.location.href = `/immersion-opportunity/${id}`;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <Studentsnavbar/>

      {/* Yellow Banner */}
      <div className="bg-yellow-400 py-2">
        <div className="container mx-auto px-4">
          <nav className="text-right space-x-8">
            <a href="/immersion" className="hover:underline font-medium">
              Work Immersion
            </a>
            <a href="/partners2" className="hover:underline font-medium">
              Industry Partners
            </a>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {selectedStrand ? strandTitles[selectedStrand] : "Available Work Immersion Opportunities"}
          </h1>
          
          {/* Opportunity Count */}
          <div className="text-sm text-gray-600">
            {loading ? 'Loading...' : `${opportunities.length} opportunities available`}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="text-red-600 mr-2">⚠</div>
              <span className="text-red-800">{error}</span>
              <button
                onClick={() => setError('')}
                className="ml-auto text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 flex items-center space-x-4">
          {/* Custom Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-48 px-3 py-2 text-left bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between"
            >
              <span className="text-gray-700">{selectedStrand || "All Strands"}</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            {isDropdownOpen && (
              <div className="absolute z-10 w-48 mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                <button
                  onClick={clearStrandFilter}
                  className="w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 border-b border-gray-200"
                >
                  All Strands
                </button>
                {strands.map((strand) => (
                  <button
                    key={strand.value}
                    onClick={() => handleStrandSelect(strand)}
                    className="w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-100 focus:outline-none focus:bg-gray-100"
                  >
                    {strand.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Filter Indicator */}
          {selectedStrand && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Filtered by:</span>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStrandColor(selectedStrand)}`}>
                {selectedStrand}
              </span>
              <button
                onClick={clearStrandFilter}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading opportunities...</span>
          </div>
        )}

        {/* Opportunity Cards Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Briefcase className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No opportunities found</h3>
                <p className="text-gray-600">
                  {selectedStrand 
                    ? `No opportunities available for ${selectedStrand} strand at the moment.`
                    : 'No immersion opportunities are currently available.'
                  }
                </p>
                {selectedStrand && (
                  <button
                    onClick={clearStrandFilter}
                    className="mt-4 text-blue-600 hover:text-blue-800"
                  >
                    View all opportunities
                  </button>
                )}
              </div>
            ) : (
              opportunities.map((opportunity) => (
                <div
                  key={opportunity.id}
                  className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-200 cursor-pointer p-6"
                  onClick={() => handleViewDetails(opportunity.id)}
                >
                  {/* Header */}
                  <div className="mb-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 leading-tight line-clamp-2">
                        {opportunity.position}
                      </h3>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(opportunity.status)}`}>
                        {opportunity.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-gray-600 mb-2">
                      <Building className="h-4 w-4 mr-1" />
                      <p className="text-sm font-medium">{opportunity.company_name}</p>
                    </div>
                    
                    <div className="flex items-center text-gray-500 text-sm">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{opportunity.location}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-3 mb-4">
                    {/* Department */}
                    <div className="flex items-center text-sm text-gray-600">
                      <Briefcase className="h-4 w-4 mr-2" />
                      <span>{opportunity.department}</span>
                    </div>

                    {/* Duration */}
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{opportunity.duration}</span>
                    </div>

                    {/* Date Range */}
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>{formatDate(opportunity.start_date)} - {formatDate(opportunity.end_date)}</span>
                    </div>

                    {/* Available Slots */}
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      <span>
                        {opportunity.available_slots} of {opportunity.slots} slots available
                      </span>
                    </div>

                    {/* Description Preview */}
                    {opportunity.description && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {opportunity.description}
                      </p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className={`text-xs px-2 py-1 rounded-full ${getStrandColor(opportunity.strand)}`}>
                      {opportunity.strand}
                    </span>
                    <button 
                      className="text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewDetails(opportunity.id);
                      }}
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Summary Stats */}
        {!loading && opportunities.length > 0 && (
          <div className="mt-8 bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">{opportunities.length}</div>
                <div className="text-sm text-gray-600">Total Opportunities</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {opportunities.filter(o => o.status === 'Active').length}
                </div>
                <div className="text-sm text-gray-600">Active</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {opportunities.reduce((sum, o) => sum + (o.available_slots || 0), 0)}
                </div>
                <div className="text-sm text-gray-600">Available Slots</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {new Set(opportunities.map(o => o.company_name)).size}
                </div>
                <div className="text-sm text-gray-600">Companies</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer/>
    </div>
  )
}

export default Immersion