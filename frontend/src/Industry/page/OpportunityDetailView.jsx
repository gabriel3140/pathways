import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { 
  ArrowLeft, 
  Briefcase, 
  Building, 
  Users, 
  Calendar, 
  MapPin, 
  Mail, 
  Phone, 
  User, 
  Clock, 
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  Edit,
  Trash2,
  Download,
  Share2
} from 'lucide-react';

// ============= AXIOS API CONFIGURATION =============
import { getApiBase } from "@/lib/apiBase";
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

// ============= API SERVICE =============
const opportunityAPI = {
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
        error: error.response?.data?.message || 'Failed to fetch opportunity',
        status: error.response?.status
      };
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/immersion-opportunities/${id}`);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete opportunity',
        status: error.response?.status
      };
    }
  }
};

// ============= MAIN COMPONENT =============
function OpportunityDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ============= STATE MANAGEMENT =============
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleting, setDeleting] = useState(false);

  // ============= EFFECTS =============
  useEffect(() => {
    if (id) {
      fetchOpportunityDetails();
    }
  }, [id]);

  useEffect(() => {
    // Clear messages after 5 seconds
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  // ============= API FUNCTIONS =============
  const fetchOpportunityDetails = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await opportunityAPI.getById(id);
      if (result.success) {
        setOpportunity(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this opportunity? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    try {
      const result = await opportunityAPI.delete(id);
      if (result.success) {
        setSuccess('Opportunity deleted successfully!');
        setTimeout(() => {
          navigate('/opportunities');
        }, 2000);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = () => {
    navigate(`/opportunities/edit/${id}`);
  };

  const handleBack = () => {
    navigate('/opportunities');
  };

  // ============= UTILITY FUNCTIONS =============
  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 border-green-200';
      case 'Full': return 'bg-red-100 text-red-800 border-red-200';
      case 'Closed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getStrandColor = (strand) => {
    switch (strand) {
      case 'STEM': return 'bg-green-100 text-green-800 border-green-200';
      case 'ABM': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'HUMSS': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Full': return <XCircle className="h-5 w-5 text-red-600" />;
      case 'Closed': return <AlertCircle className="h-5 w-5 text-gray-600" />;
      default: return <AlertCircle className="h-5 w-5 text-blue-600" />;
    }
  };

  // ============= RENDER =============
  if (loading) {
    return (
      <div className="flex h-screen flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-4 overflow-auto">
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading opportunity details...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error && !opportunity) {
    return (
      <div className="flex h-screen flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-4 overflow-auto">
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to Load</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <div className="space-x-4">
                  <button
                    onClick={fetchOpportunityDetails}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={handleBack}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
                  >
                    Go Back
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 overflow-auto">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <button
                onClick={handleBack}
                className="flex items-center text-gray-600 hover:text-gray-800 text-sm font-medium"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Opportunities
              </button>
            </div>

            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                  <span className="text-green-800">{success}</span>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                  <span className="text-red-800">{error}</span>
                </div>
              </div>
            )}
          </div>

          {opportunity && (
            <div className="space-y-6">
              {/* Main Header Card */}
              <div className="bg-white rounded-lg border shadow-sm">
                <div className="px-6 py-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <Building className="h-6 w-6 text-indigo-600 mr-2" />
                        <h1 className="text-2xl font-bold text-gray-900">{opportunity.company_name}</h1>
                      </div>
                      <div className="flex items-center mb-4">
                        <Briefcase className="h-5 w-5 text-gray-400 mr-2" />
                        <h2 className="text-xl text-gray-700 font-semibold">{opportunity.position}</h2>
                      </div>
                      <div className="flex items-center text-gray-600 mb-4">
                        <span className="text-sm">{opportunity.department}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-3">
                        <div className="flex items-center">
                          {getStatusIcon(opportunity.status)}
                          <span className={`ml-2 px-3 py-1 text-sm font-semibold rounded-full border ${getStatusColor(opportunity.status)}`}>
                            {opportunity.status}
                          </span>
                        </div>
                        <span className={`px-3 py-1 text-sm font-semibold rounded-full border ${getStrandColor(opportunity.strand)}`}>
                          {opportunity.strand}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-sm text-gray-500 mb-1">Posted on</div>
                      <div className="text-sm font-medium">{formatDate(opportunity.created_at)}</div>
                      {opportunity.updated_at !== opportunity.created_at && (
                        <>
                          <div className="text-sm text-gray-500 mb-1 mt-2">Last updated</div>
                          <div className="text-sm font-medium">{formatDate(opportunity.updated_at)}</div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Duration Card */}
                <div className="bg-white rounded-lg border shadow-sm p-4">
                  <div className="flex items-center mb-2">
                    <Clock className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-medium text-gray-700">Duration</span>
                  </div>
                  <div className="text-lg font-semibold text-gray-900">{opportunity.duration || 'Not specified'}</div>
                </div>

                {/* Slots Card */}
                <div className="bg-white rounded-lg border shadow-sm p-4">
                  <div className="flex items-center mb-2">
                    <Users className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm font-medium text-gray-700">Available Slots</span>
                  </div>
                  <div className="text-lg font-semibold text-gray-900">
                    {opportunity.available_slots || 0} / {opportunity.slots || 0}
                  </div>
                  <div className="text-sm text-gray-500">
                    {opportunity.available_slots === 0 ? 'Fully booked' : `${opportunity.available_slots} remaining`}
                  </div>
                </div>

                {/* Date Range Card */}
                <div className="bg-white rounded-lg border shadow-sm p-4">
                  <div className="flex items-center mb-2">
                    <Calendar className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm font-medium text-gray-700">Date Range</span>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {formatDate(opportunity.start_date)}
                  </div>
                  <div className="text-sm text-gray-600">to</div>
                  <div className="text-sm font-semibold text-gray-900">
                    {formatDate(opportunity.end_date)}
                  </div>
                </div>

                {/* Location Card */}
                <div className="bg-white rounded-lg border shadow-sm p-4">
                  <div className="flex items-center mb-2">
                    <MapPin className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-sm font-medium text-gray-700">Location</span>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">{opportunity.location || 'Not specified'}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Job Description */}
                  <div className="bg-white rounded-lg border shadow-sm">
                    <div className="px-6 py-4 border-b">
                      <h3 className="text-lg font-semibold text-gray-900">Job Description</h3>
                    </div>
                    <div className="px-6 py-4">
                      <div className="text-gray-700 whitespace-pre-wrap">
                        {opportunity.description || 'No description provided.'}
                      </div>
                    </div>
                  </div>

                  {/* Requirements */}
                  {opportunity.requirements && (
                    <div className="bg-white rounded-lg border shadow-sm">
                      <div className="px-6 py-4 border-b">
                        <h3 className="text-lg font-semibold text-gray-900">Requirements</h3>
                      </div>
                      <div className="px-6 py-4">
                        <div className="text-gray-700 whitespace-pre-wrap">
                          {opportunity.requirements}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Skills to be Developed */}
                  {opportunity.skills && (
                    <div className="bg-white rounded-lg border shadow-sm">
                      <div className="px-6 py-4 border-b">
                        <h3 className="text-lg font-semibold text-gray-900">Skills to be Developed</h3>
                      </div>
                      <div className="px-6 py-4">
                        <div className="text-gray-700 whitespace-pre-wrap">
                          {opportunity.skills}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Benefits */}
                  {opportunity.benefits && (
                    <div className="bg-white rounded-lg border shadow-sm">
                      <div className="px-6 py-4 border-b">
                        <h3 className="text-lg font-semibold text-gray-900">Benefits</h3>
                      </div>
                      <div className="px-6 py-4">
                        <div className="text-gray-700 whitespace-pre-wrap">
                          {opportunity.benefits}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Contact Information */}
                  <div className="bg-white rounded-lg border shadow-sm">
                    <div className="px-6 py-4 border-b">
                      <h3 className="text-lg font-semibold text-gray-900">Contact Information</h3>
                    </div>
                    <div className="px-6 py-4 space-y-4">
                      <div className="flex items-center">
                        <User className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-700">Contact Person</div>
                          <div className="text-gray-900">{opportunity.contact_person || 'Not specified'}</div>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <Mail className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-700">Email Address</div>
                          <div className="text-gray-900">
                            {opportunity.email ? (
                              <a 
                                href={`mailto:${opportunity.email}`} 
                                className="text-indigo-600 hover:text-indigo-800"
                              >
                                {opportunity.email}
                              </a>
                            ) : (
                              'Not specified'
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <Phone className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-700">Phone Number</div>
                          <div className="text-gray-900">
                            {opportunity.phone ? (
                              <a 
                                href={`tel:${opportunity.phone}`} 
                                className="text-indigo-600 hover:text-indigo-800"
                              >
                                {opportunity.phone}
                              </a>
                            ) : (
                              'Not specified'
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Opportunity Summary */}
                  <div className="bg-white rounded-lg border shadow-sm">
                    <div className="px-6 py-4 border-b">
                      <h3 className="text-lg font-semibold text-gray-900">Opportunity Summary</h3>
                    </div>
                    <div className="px-6 py-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">ID:</span>
                        <span className="text-sm text-gray-900">#{opportunity.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Target Strand:</span>
                        <span className="text-sm text-gray-900">{opportunity.strand}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Total Duration:</span>
                        <span className="text-sm text-gray-900">{opportunity.duration}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Total Slots:</span>
                        <span className="text-sm text-gray-900">{opportunity.slots}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Applications:</span>
                        <span className="text-sm text-gray-900">
                          {(opportunity.slots || 0) - (opportunity.available_slots || 0)} received
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-700">Status:</span>
                        <span className={`text-sm font-semibold ${
                          opportunity.status === 'Active' ? 'text-green-600' :
                          opportunity.status === 'Full' ? 'text-red-600' :
                          'text-gray-600'
                        }`}>
                          {opportunity.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default OpportunityDetailView;