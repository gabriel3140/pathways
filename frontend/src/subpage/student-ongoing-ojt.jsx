"use client";

import React, { useState, useEffect } from "react";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  FileText,
  RefreshCw,
  GraduationCap,
  Users,
  Star
} from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

/* helper */
async function fetchJSON(url, options = {}) {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  
  const res = await fetch(url, {
    ...options,
    headers,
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

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'in progress':
      return 'bg-yellow-100 text-yellow-800';
    case 'accepted':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getStatusIcon(status) {
  switch (status?.toLowerCase()) {
    case 'completed':
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case 'in progress':
      return <Clock className="h-4 w-4 text-yellow-600" />;
    case 'accepted':
      return <AlertCircle className="h-4 w-4 text-blue-600" />;
    default:
      return <AlertCircle className="h-4 w-4 text-gray-600" />;
  }
}

function OjtCard({ ojt }) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{ojt.position}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              {ojt.company}
            </CardDescription>
          </div>
          <Badge className={getStatusColor(ojt.status)}>
            <div className="flex items-center gap-1">
              {getStatusIcon(ojt.status)}
              {ojt.status}
            </div>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span>Started: {new Date(ojt.acceptedDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-gray-500" />
            <span>Program: {ojt.strand}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-500" />
            <span>Year Level: {ojt.section}</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-gray-500" />
            <span>Application ID: {ojt.applicationId}</span>
          </div>
        </div>
        
        {ojt.status === 'In Progress' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-800">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">OJT in Progress</span>
            </div>
            <p className="text-sm text-blue-700 mt-1">
              Your OJT is currently ongoing. Complete your required hours and tasks as assigned by your supervisor.
            </p>
          </div>
        )}
        
        {ojt.status === 'Completed' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm font-medium">OJT Completed</span>
            </div>
            <p className="text-sm text-green-700 mt-1">
              Congratulations! You have successfully completed your OJT program.
            </p>
            <div className="mt-3">
              <Button 
                onClick={() => window.location.href = '/student-evaluation'}
                className="bg-green-600 hover:bg-green-700 text-white text-sm"
                size="sm"
              >
                <Star className="h-4 w-4 mr-1" />
                Evaluate Company Experience
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function StudentOngoingOjt() {
  const [ojtPrograms, setOjtPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOngoingOjt();
  }, []);

  const fetchOngoingOjt = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Get student ID from localStorage
      const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
      const studentId = userData.studentId;
      
      if (!studentId) {
        throw new Error("Student ID not found. Please log in again.");
      }
      
      // Fetch ongoing OJT records for the current student using the new API
      const API_BASE = getApiBase();
      const data = await fetchJSON(`${API_BASE}/ongoing-ojts/student/${studentId}`);
      const ongoingOjts = Array.isArray(data?.data) ? data.data : [];
      
      // Convert ongoing OJT records to the expected format
      const ongoingOjt = ongoingOjts.map((ojt) => ({
        id: ojt.id,
        applicationId: ojt.application_id,
        studentId: ojt.student_id,
        company: ojt.company_name || "Unknown Company",
        position: ojt.position || "Unknown Position",
        strand: ojt.program || "Unknown Program",
        section: ojt.year_level || "Unknown",
        status: ojt.status === 'completed' ? "Completed" : "In Progress",
        acceptedDate: ojt.start_date,
        appliedDate: ojt.created_at,
        hoursCompleted: ojt.hours_completed || 0,
        requiredHours: ojt.required_hours || 200,
        expectedEndDate: ojt.expected_end_date,
        actualEndDate: ojt.actual_end_date
      }));
      
      setOjtPrograms(ongoingOjt);
    } catch (err) {
      console.error("Failed to fetch ongoing OJT:", err);
      setError(err.message || "Failed to load ongoing OJT programs");
      
      // Fallback sample data
      setOjtPrograms([
        {
          id: 1,
          applicationId: 1,
          studentId: "STU001",
          company: "Tech Solutions Inc.",
          position: "Software Developer Intern",
          strand: "Computer Science",
          section: "4th Year",
          status: "In Progress",
          acceptedDate: "2024-01-15T00:00:00Z",
          appliedDate: "2024-01-10T00:00:00Z"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const statusCounts = {
    total: ojtPrograms.length,
    inProgress: ojtPrograms.filter(ojt => ojt.status === 'In Progress').length,
    completed: ojtPrograms.filter(ojt => ojt.status === 'Completed').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Studentsnavbar />

      <main className="flex-1">
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <GraduationCap className="h-8 w-8 text-blue-600" />
                My Ongoing OJT
              </h1>
              <p className="text-muted-foreground">Track your On-the-Job Training progress</p>
            </div>
            <Button onClick={fetchOngoingOjt} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{statusCounts.total}</p>
                    <p className="text-sm text-muted-foreground">Total OJT Programs</p>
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
                    <p className="text-2xl font-bold">{statusCounts.inProgress}</p>
                    <p className="text-sm text-muted-foreground">In Progress</p>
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
                    <p className="text-2xl font-bold">{statusCounts.completed}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* OJT Programs */}
          <div className="space-y-4">
            {loading ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <RefreshCw className="h-8 w-8 mx-auto mb-4 animate-spin text-blue-600" />
                  <p className="text-muted-foreground">Loading your OJT programs...</p>
                </CardContent>
              </Card>
            ) : ojtPrograms.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <GraduationCap className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Ongoing OJT Programs</h3>
                  <p className="text-muted-foreground mb-4">
                    You don't have any ongoing OJT programs yet. Apply to opportunities to get started.
                  </p>
                  <Button onClick={() => window.location.href = "/internship"}>
                    Browse Opportunities
                  </Button>
                </CardContent>
              </Card>
            ) : (
              ojtPrograms.map((ojt) => (
                <OjtCard key={ojt.id} ojt={ojt} />
              ))
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
