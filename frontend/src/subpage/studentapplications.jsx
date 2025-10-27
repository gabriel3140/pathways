"use client";

import React, { useState, useEffect } from "react";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileText,
  ExternalLink,
  RefreshCw
} from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

/* helper */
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

function getStatusIcon(status) {
  switch (status?.toLowerCase()) {
    case 'approved':
    case 'accepted':
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case 'rejected':
    case 'declined':
      return <XCircle className="h-4 w-4 text-red-600" />;
    case 'pending':
    case 'under_review':
      return <Clock className="h-4 w-4 text-yellow-600" />;
    default:
      return <AlertCircle className="h-4 w-4 text-gray-600" />;
  }
}

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'approved':
    case 'accepted':
      return "bg-green-100 text-green-800 border-green-200";
    case 'rejected':
    case 'declined':
      return "bg-red-100 text-red-800 border-red-200";
    case 'pending':
    case 'under_review':
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}

function formatDate(dateString) {
  if (!dateString) return "—";
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
}

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userData, setUserData] = useState({});

  useEffect(() => {
    // Load user data
    try {
      const parsed = JSON.parse(localStorage.getItem("user_data") || "{}");
      setUserData(parsed);
    } catch {
      setUserData({});
    }
  }, []);

  // Fetch applications when userData is loaded
  useEffect(() => {
    if (userData && Object.keys(userData).length > 0) {
      fetchApplications();
    }
  }, [userData]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Check if user is logged in
      const userToken = localStorage.getItem("user_token");
      if (!userToken) {
        setError("Please log in first to view your applications.");
        setLoading(false);
        return;
      }
      
      const studentId = userData?.studentId || userData?.student_id || localStorage.getItem("student_id");
      
      // Debug logging
      console.log("UserData:", userData);
      console.log("Student ID found:", studentId);
      console.log("User token:", userToken);
      
      if (!studentId) {
        setError("No student ID found. Please complete your profile first.");
        setLoading(false);
        return;
      }

      // Fetch applications from the API
      const API_BASE = getApiBase();
      const data = await fetchJSON(`${API_BASE}/applications/student/${studentId}`);
      
      if (data?.applications) {
        setApplications(data.applications);
      } else {
        setApplications([]);
      }
    } catch (e) {
      console.error("Error fetching applications:", e);
      setError(e.message || "Failed to load applications");
      // Set sample data for demonstration
      setApplications([
        {
          id: 1,
          company: "Tech Solutions Inc.",
          position: "Software Developer Intern",
          location: "Makati City",
          status: "pending",
          applied_at: "2024-01-15T10:30:00Z",
          internship_snapshot: {
            company: "Tech Solutions Inc.",
            position: "Software Developer Intern",
            location: "Makati City",
            duration: "3 months",
            tags: ["JavaScript", "React", "Node.js"],
            success_rate: 85
          },
          documents: {
            resume: { filename: "resume.pdf", url: "#" },
            transcript: { filename: "transcript.pdf", url: "#" }
          }
        },
        {
          id: 2,
          company: "Acer",
          position: "Technician For Laptops",
          location: "Quezon City",
          status: "approved",
          applied_at: "2024-01-10T14:20:00Z",
          internship_snapshot: {
            company: "Acer",
            position: "Technician For Laptops",
            location: "Quezon City",
            duration: "1 year",
            tags: ["Hardware", "Technical Support"],
            opportunity_type: "ojt",
            strand: "SACE",
            available_slots: 10
          },
          documents: {
            resume: { filename: "resume.pdf", url: "#" },
            transcript: { filename: "transcript.pdf", url: "#" }
          }
        },
        {
          id: 3,
          company: "Business Corp",
          position: "Marketing Assistant",
          location: "BGC Taguig",
          status: "rejected",
          applied_at: "2024-01-05T09:15:00Z",
          internship_snapshot: {
            company: "Business Corp",
            position: "Marketing Assistant",
            location: "BGC Taguig",
            duration: "2 months",
            tags: ["Marketing", "Social Media"],
            success_rate: 70
          },
          documents: {
            resume: { filename: "resume.pdf", url: "#" }
          }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const groupedApplications = applications.reduce((acc, app) => {
    const status = app.status?.toLowerCase() || 'unknown';
    if (!acc[status]) acc[status] = [];
    acc[status].push(app);
    return acc;
  }, {});

  const statusCounts = {
    pending: groupedApplications.pending?.length || 0,
    approved: groupedApplications.approved?.length || 0,
    rejected: groupedApplications.rejected?.length || 0,
    total: applications.length
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Studentsnavbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-muted-foreground">Loading your applications...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Studentsnavbar />

      <main className="flex-1">
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <FileText className="h-8 w-8 text-blue-600" />
                My Applications
              </h1>
              <p className="text-muted-foreground">Track your internship and OJT applications</p>
            </div>
            <Button onClick={fetchApplications} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{statusCounts.total}</p>
                    <p className="text-sm text-muted-foreground">Total Applications</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Clock className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{statusCounts.pending}</p>
                    <p className="text-sm text-muted-foreground">Pending</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{statusCounts.approved}</p>
                    <p className="text-sm text-muted-foreground">Approved</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <XCircle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{statusCounts.rejected}</p>
                    <p className="text-sm text-muted-foreground">Rejected</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {error && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-red-800">
                    <AlertCircle className="h-5 w-5" />
                    <p>{error}</p>
                  </div>
                  {error.includes("log in") && (
                    <Button 
                      onClick={() => window.location.href = "/login"}
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Go to Login
                    </Button>
                  )}
                  {error.includes("complete your profile") && (
                    <Button 
                      onClick={() => window.location.href = "/profilesetup"}
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Complete Profile
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Applications Tabs */}
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({statusCounts.total})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({statusCounts.pending})</TabsTrigger>
              <TabsTrigger value="approved">Approved ({statusCounts.approved})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({statusCounts.rejected})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {applications.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Applications Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      You haven't applied to any internships or OJT opportunities yet.
                    </p>
                    <Button onClick={() => window.location.href = "/internship"}>
                      Browse Opportunities
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                applications.map((app) => (
                  <ApplicationCard key={app.id} application={app} />
                ))
              )}
            </TabsContent>

            <TabsContent value="pending" className="space-y-4">
              {groupedApplications.pending?.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Pending Applications</h3>
                    <p className="text-muted-foreground">You don't have any pending applications.</p>
                  </CardContent>
                </Card>
              ) : (
                groupedApplications.pending?.map((app) => (
                  <ApplicationCard key={app.id} application={app} />
                ))
              )}
            </TabsContent>

            <TabsContent value="approved" className="space-y-4">
              {groupedApplications.approved?.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Approved Applications</h3>
                    <p className="text-muted-foreground">You don't have any approved applications yet.</p>
                  </CardContent>
                </Card>
              ) : (
                groupedApplications.approved?.map((app) => (
                  <ApplicationCard key={app.id} application={app} />
                ))
              )}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-4">
              {groupedApplications.rejected?.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <XCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Rejected Applications</h3>
                    <p className="text-muted-foreground">You don't have any rejected applications.</p>
                  </CardContent>
                </Card>
              ) : (
                groupedApplications.rejected?.map((app) => (
                  <ApplicationCard key={app.id} application={app} />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ApplicationCard({ application }) {
  const { internship_snapshot, status, applied_at, documents } = application;
  const snapshot = internship_snapshot || {};

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              {snapshot.company || "Unknown Company"}
            </CardTitle>
            <CardDescription className="text-base font-medium">
              {snapshot.position || "Unknown Position"}
            </CardDescription>
          </div>
          <Badge className={`${getStatusColor(status)} gap-1`}>
            {getStatusIcon(status)}
            {status?.charAt(0).toUpperCase() + status?.slice(1) || "Unknown"}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{snapshot.location || "—"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{snapshot.duration || "—"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>Applied: {formatDate(applied_at)}</span>
          </div>
          {snapshot.success_rate && (
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
              <span>Success Rate: {snapshot.success_rate}%</span>
            </div>
          )}
        </div>

        {/* OJT Specific Info */}
        {snapshot.opportunity_type === 'ojt' && (
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div>
                <span className="font-medium">Department:</span> {snapshot.strand || "—"}
              </div>
              <div>
                <span className="font-medium">Available Slots:</span> {snapshot.available_slots || "—"}
              </div>
            </div>
          </div>
        )}

        {/* Skills/Tags */}
        {snapshot.tags && snapshot.tags.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Required Skills:</p>
            <div className="flex flex-wrap gap-2">
              {snapshot.tags.map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Documents */}
        {documents && Object.keys(documents).length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Submitted Documents:</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(documents).map(([type, doc]) => (
                <Badge key={type} variant="secondary" className="gap-1">
                  <FileText className="h-3 w-3" />
                  {doc.filename || type}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="text-xs text-muted-foreground">
            Application ID: #{application.id}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1">
              <ExternalLink className="h-3 w-3" />
              View Details
            </Button>
            {status?.toLowerCase() === 'accepted' && (
              <Button 
                size="sm" 
                className="gap-1 bg-green-600 hover:bg-green-700"
                onClick={() => window.location.href = '/student-ongoing-ojt'}
              >
                <CheckCircle className="h-3 w-3" />
                View Ongoing OJT
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
