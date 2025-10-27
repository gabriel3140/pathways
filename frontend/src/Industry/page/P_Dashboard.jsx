// P_Dashboard.jsx - Partner Dashboard with real data
import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import SideBar from '../components/Sidebar';
import Chart from '../components/admin_chart';
import { Users, Briefcase, UserCheck, UserX, RefreshCw } from 'lucide-react';
import { getApiBase } from "@/lib/apiBase";

/* ===================== API Configuration ===================== */
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

// Ensure JSON (helps avoid "Unexpected token '<'" from HTML error pages)
async function fetchJSON(url, options = {}) {
  // Get authentication token if user is logged in
  const partnerToken = localStorage.getItem("partner_token");
  const userToken = localStorage.getItem("user_token");
  const userType = localStorage.getItem("user_type");
  
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  
  // Add authentication header for partners
  if (partnerToken && userType === "partner") {
    headers["Authorization"] = `Bearer ${partnerToken}`;
  }
  // Add authentication header for other user types
  else if (userToken && userType !== "partner") {
    headers["Authorization"] = `Bearer ${userToken}`;
  }
  
  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Include cookies for Sanctum authentication
  });
  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  const data = isJson ? await res.json() : { message: await res.text() };
  if (!res.ok || (isJson && data?.ok === false)) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

/* ===================== API Functions ===================== */
const dashboardAPI = {
  getOpportunities: async () => {
    const d = await fetchJSON(`${API_BASE}/api/internships`);
    return { success: true, data: d.data || [] };
  },
  getApplications: async () => {
    const d = await fetchJSON(`${API_BASE}/api/applications`);
    return { success: true, data: d.data || [] };
  },
};

function Dashboard() {
  const [stats, setStats] = useState({
    newApplicants: 0,
    totalOpportunities: 0,
    studentsHired: 0,
    studentsDeclined: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    const partnerToken = localStorage.getItem("partner_token");
    const userToken = localStorage.getItem("user_token");
    const userType = localStorage.getItem("user_type");
    
    console.log("Dashboard authentication check:", {
      hasPartnerToken: !!partnerToken,
      hasUserToken: !!userToken,
      userType: userType,
      partnerTokenPreview: partnerToken ? partnerToken.substring(0, 20) + "..." : null,
      userTokenPreview: userToken ? userToken.substring(0, 20) + "..." : null
    });
    
    if (!partnerToken && !userToken) {
      console.log("No authentication token found, redirecting to login");
      window.location.href = "/login";
      return;
    }
    
    if (userType !== "partner") {
      console.log("User is not a partner, redirecting to login");
      window.location.href = "/login";
      return;
    }
    
    fetchDashboardData();
  }, []);

  // Refresh data when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchDashboardData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      // Check authentication before making API calls
      const partnerToken = localStorage.getItem("partner_token");
      const userToken = localStorage.getItem("user_token");
      const userType = localStorage.getItem("user_type");
      
      if (!partnerToken && !userToken) {
        throw new Error("No authentication token found. Please log in again.");
      }
      
      if (userType !== "partner") {
        throw new Error("Access denied. This dashboard is for partners only.");
      }
      
      console.log("Making API calls with authentication:", {
        hasPartnerToken: !!partnerToken,
        userType: userType,
        partnerTokenPreview: partnerToken ? partnerToken.substring(0, 20) + "..." : null
      });
      
      // Fetch both opportunities and applications
      const [opportunitiesResult, applicationsResult] = await Promise.all([
        dashboardAPI.getOpportunities(),
        dashboardAPI.getApplications(),
      ]);

      if (opportunitiesResult.success && applicationsResult.success) {
        const opportunities = opportunitiesResult.data;
        const applications = applicationsResult.data;

        // Calculate statistics
        const newStats = {
          newApplicants: applications.filter(app => app.status === 'pending').length,
          totalOpportunities: opportunities.length,
          studentsHired: applications.filter(app => app.status === 'accepted').length,
          studentsDeclined: applications.filter(app => app.status === 'declined').length,
        };

        setStats(newStats);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Dashboard data fetch error:", err);
      setError(err.message || "Failed to load dashboard data. Please check your connection and authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  return (
    <div className="flex flex-col h-screen">
      <Header />

      <div className="flex flex-1">
        <SideBar />

        {/* Main Content */}
        <main className="flex-1 p-6 bg-gray-50">
          {/* Header with Refresh Button */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Partner Dashboard</h1>
              <p className="text-gray-600">Overview of your internship opportunities and applications</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              <div className="font-semibold">Authentication Error</div>
              <div className="text-sm mt-1">{error}</div>
              <div className="text-xs mt-2 text-red-600">
                If you're seeing this error, please try logging out and logging back in.
              </div>
            </div>
          )}

          {/* Last Updated Info */}
          {lastUpdated && (
            <div className="mb-4 text-sm text-gray-500">
              Last updated: {lastUpdated}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* Stat Cards */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2">New Applicants</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {loading ? <RefreshCw className="w-8 h-8 animate-spin" /> : stats.newApplicants}
                  </p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Total Opportunities</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {loading ? <RefreshCw className="w-8 h-8 animate-spin" /> : stats.totalOpportunities}
                  </p>
                </div>
                <Briefcase className="w-8 h-8 text-green-600" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Students Hired</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {loading ? <RefreshCw className="w-8 h-8 animate-spin" /> : stats.studentsHired}
                  </p>
                </div>
                <UserCheck className="w-8 h-8 text-green-600" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Students Declined</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {loading ? <RefreshCw className="w-8 h-8 animate-spin" /> : stats.studentsDeclined}
                  </p>
                </div>
                <UserX className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-medium mb-4">Application Statistics</h3>
            <div className="h-64">
              <Chart />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
