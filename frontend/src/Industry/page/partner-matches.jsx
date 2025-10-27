"use client";

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getApiBase } from "@/lib/apiBase";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Users, Target, MapPin, Calendar, ArrowLeft, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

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

export default function PartnerMatches() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matches, setMatches] = useState(null);

  useEffect(() => {
    if (id) {
      fetchMatches();
    }
  }, [id]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError("");
      
      const data = await fetchJSON(`${API_BASE}/api/immersion-opportunities/partner-matches?opportunity_id=${id}&limit=50`);
      
      if (data.status === 'success') {
        setMatches(data.data);
      } else {
        setError(data.message || 'Failed to fetch matches');
      }
    } catch (err) {
      setError(err.message || 'Failed to load student matches');
    } finally {
      setLoading(false);
    }
  };

  const getMatchColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    if (score >= 40) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const getMatchLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Poor Match';
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600">Loading student matches...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button 
                onClick={() => window.close()}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!matches) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="p-6">
            <div className="text-center">
              <p className="text-gray-600">No data available</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const { opportunity, student_matches, total_matches } = matches;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
              <button 
                onClick={() => window.close()}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Opportunities
              </button>
              
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Student Matches</h1>
                  <p className="text-gray-600">Students who match your opportunity</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">{total_matches}</div>
                  <div className="text-sm text-gray-600">Total Matches</div>
                </div>
              </div>
            </div>

            {/* Opportunity Info */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Opportunity Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">{opportunity.position}</h3>
                    <p className="text-gray-600">{opportunity.company_name}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {opportunity.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {opportunity.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {opportunity.available_slots} slots
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium">Department:</span>
                        <Badge variant="outline" className="ml-2">{opportunity.strand}</Badge>
                      </div>
                      {opportunity.preferred_roles && opportunity.preferred_roles.length > 0 && (
                        <div>
                          <span className="text-sm font-medium">Preferred Roles:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {opportunity.preferred_roles.map((role, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {role}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {opportunity.preferred_locations && opportunity.preferred_locations.length > 0 && (
                        <div>
                          <span className="text-sm font-medium">Preferred Locations:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {opportunity.preferred_locations.map((location, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {location}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Student Matches */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">Matching Students</h2>
              
              {student_matches.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Matches Found</h3>
                    <p className="text-gray-600">
                      No students currently match this opportunity's requirements.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {student_matches.map((match, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">
                            {match.student.first_name} {match.student.last_name}
                          </CardTitle>
                          <Badge className={getMatchColor(match.match_score)}>
                            {match.match_score}%
                          </Badge>
                        </div>
                        <CardDescription>
                          {getMatchLabel(match.match_score)}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium">ID:</span>
                            <span className="text-gray-600">{match.student.student_id}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium">Department:</span>
                            <Badge variant="outline" className="text-xs">
                              {match.student.department}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium">Program:</span>
                            <span className="text-gray-600">{match.student.academic_program}</span>
                          </div>
                        </div>

                        {match.student.preferred_roles && match.student.preferred_roles.length > 0 && (
                          <div>
                            <span className="text-sm font-medium">Preferred Roles:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {match.student.preferred_roles.slice(0, 3).map((role, roleIndex) => (
                                <Badge key={roleIndex} variant="outline" className="text-xs">
                                  {role}
                                </Badge>
                              ))}
                              {match.student.preferred_roles.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{match.student.preferred_roles.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}

                        {match.student.preferred_locations && match.student.preferred_locations.length > 0 && (
                          <div>
                            <span className="text-sm font-medium">Preferred Locations:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {match.student.preferred_locations.slice(0, 2).map((location, locIndex) => (
                                <Badge key={locIndex} variant="outline" className="text-xs">
                                  {location}
                                </Badge>
                              ))}
                              {match.student.preferred_locations.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{match.student.preferred_locations.length - 2} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

