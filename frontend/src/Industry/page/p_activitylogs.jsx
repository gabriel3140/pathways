"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Calendar,
  Clock,
  FileText,
  Users,
  Building,
  Upload,
  Bell,
  Edit,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react"

/* ===================== API Configuration ===================== */
import { getApiBase } from "@/lib/apiBase";
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

// Ensure JSON (helps avoid "Unexpected token '<'" from HTML error pages)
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
  if (!res.ok || (isJson && data?.ok === false)) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

/* ===================== API Functions ===================== */
const activityLogsAPI = {
  getActivities: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const url = `${API_BASE}/api/activity-logs${queryParams ? `?${queryParams}` : ''}`;
    const d = await fetchJSON(url);
    return { success: true, data: d.data || [] };
  },
  getStatistics: async () => {
    const d = await fetchJSON(`${API_BASE}/api/activity-logs/statistics`);
    return { success: true, data: d.data || {} };
  },
};


const moduleIcons = {
  "Post Internship Opportunities": FileText,
  "Edit & Manage Listings": Edit,
  "Review Student Applications": Users,
  "Submit Student Evaluations": CheckCircle,
  "Company Profile Management": Building,
  "MOA Upload": Upload,
  Notification: Bell,
};

const statusColors = {
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  unread: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

const statusIcons = {
  completed: CheckCircle,
  pending: AlertCircle,
  unread: Eye,
  failed: XCircle,
};

export default function ActivityLogsPage() {
  const [activities, setActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterModule, setFilterModule] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Load activities on mount
  useEffect(() => {
    fetchActivities();
  }, []);

  // Refresh data when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchActivities();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Refetch data when filters change
  useEffect(() => {
    fetchActivities();
  }, [searchTerm, filterModule, filterStatus]);

  const fetchActivities = async () => {
    setLoading(true);
    setError("");
    try {
      // Build query parameters
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (filterModule !== 'all') params.module = filterModule;
      if (filterStatus !== 'all') params.status = filterStatus;
      
      const result = await activityLogsAPI.getActivities(params);
      if (result.success) {
        setActivities(result.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      setError(err.message || "Failed to load activities. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchActivities();
  };

  const modules = Array.from(new Set(activities.map((activity) => activity.module)));

  // Since we're now getting filtered data from the API, we can use activities directly
  const filteredActivities = activities;

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  };

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 flex flex-col bg-background">
          <div className="container mx-auto px-4 py-4 flex-1 flex flex-col">
            {/* Header with Refresh Button */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Activity Logs</h1>
                <p className="text-muted-foreground">
                  Track all your activities across the internship management system
                </p>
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
                {error}
              </div>
            )}

            {/* Last Updated Info */}
            {lastUpdated && (
              <div className="mb-4 text-sm text-gray-500">
                Last updated: {lastUpdated}
              </div>
            )}

            <div className="space-y-6 flex-1 overflow-auto">
              {/* Activity Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Activities</p>
                        <p className="text-2xl font-bold">
                          {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : activities.length}
                        </p>
                      </div>
                      <Clock className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Completed</p>
                        <p className="text-2xl font-bold text-green-600">
                          {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : activities.filter((a) => a.status === "completed").length}
                        </p>
                      </div>
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Pending</p>
                        <p className="text-2xl font-bold text-yellow-600">
                          {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : activities.filter((a) => a.status === "pending").length}
                        </p>
                      </div>
                      <AlertCircle className="h-8 w-8 text-yellow-600" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Unread</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : activities.filter((a) => a.status === "unread").length}
                        </p>
                      </div>
                      <Bell className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activities */}
              <Card className="flex flex-col flex-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Recent Activities
                  </CardTitle>
                  <CardDescription>Monitor your actions across all system modules</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col flex-1">
                  {/* Filters */}
                  <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="flex-1">
                      <Input
                        placeholder="Search activities..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <Select value={filterModule} onValueChange={setFilterModule}>
                      <SelectTrigger className="w-full sm:w-[200px]">
                        <SelectValue placeholder="Filter by module" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Modules</SelectItem>
                        {modules.map((module) => (
                          <SelectItem key={module} value={module}>
                            {module}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-full sm:w-[150px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="unread">Unread</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Activity List */}
                  <div className="space-y-4 flex-1 overflow-auto">
                    {loading ? (
                      <div className="text-center py-8">
                        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Loading activities...</p>
                      </div>
                    ) : filteredActivities.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No activities found matching your filters.
                      </div>
                    ) : (
                      filteredActivities.map((activity) => {
                        const ModuleIcon = moduleIcons[activity.module];
                        const StatusIcon = statusIcons[activity.status];
                        const { date, time } = formatTimestamp(activity.timestamp);

                        return (
                          <Card key={activity.id} className="border-l-4 border-l-primary/20">
                            <CardContent className="pt-4">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3 flex-1">
                                  <div className="p-2 bg-primary/10 rounded-lg">
                                    <ModuleIcon className="h-4 w-4 text-primary" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h4 className="font-medium text-sm">{activity.action}</h4>
                                      <Badge variant="secondary" className={`text-xs ${statusColors[activity.status]}`}>
                                        <StatusIcon className="h-3 w-3 mr-1" />
                                        {activity.status}
                                      </Badge>
                                    </div>
                                    <p className="text-sm font-medium text-foreground mb-1">{activity.description}</p>
                                    <p className="text-xs text-muted-foreground mb-2">{activity.details}</p>
                                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                      <span className="flex items-center gap-1">
                                        <Building className="h-3 w-3" />
                                        {activity.module}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {date}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {time}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })
                    )}
                  </div>

                  {/* Load More Button */}
                  {filteredActivities.length > 0 && !loading && (
                    <div className="text-center mt-6">
                      <Button variant="outline">Load More Activities</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}