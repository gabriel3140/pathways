"use client";

import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Users, Target, Star, ArrowLeft, CheckCircle, XCircle, AlertCircle, Loader2, Building } from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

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

export default function OJTOpportunity() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOpportunity();
    } else if (location.state?.opportunity) {
      setOpportunity(location.state.opportunity);
      setLoading(false);
    }
  }, [id, location.state]);

  const fetchOpportunity = async () => {
    try {
      setLoading(true);
      setError("");
      
      const data = await fetchJSON(`${API_BASE}/api/immersion-opportunities/${id}`);
      
      if (data.status === 'success') {
        setOpportunity(data.data);
      } else {
        setError(data.message || 'Failed to fetch opportunity');
      }
    } catch (err) {
      setError(err.message || 'Failed to load opportunity details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      
      // Store opportunity data for application process
      sessionStorage.setItem("selected_internship", JSON.stringify({
        ...opportunity,
        opportunityType: 'ojt',
        matchScore: location.state?.opportunity?.matchScore || 0,
        timestamp: new Date().toISOString()
      }));
      
      // Navigate to application page
      navigate("/company", { state: { internship: opportunity } });
    } catch (err) {
      console.error("Error applying to opportunity:", err);
    } finally {
      setApplying(false);
    }
  };

  const getMatchColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (score >= 40) return 'bg-orange-100 text-orange-800 border-orange-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getApprovalStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Studentsnavbar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                <p className="text-gray-600">Loading opportunity details...</p>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Studentsnavbar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error || "Opportunity not found"}</p>
              <Button onClick={() => navigate("/internship")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Opportunities
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Studentsnavbar />
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => navigate("/internship")}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Opportunities
            </Button>
            
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{opportunity.position}</h1>
                <p className="text-xl text-gray-600 flex items-center gap-2">
                  <Building className="h-5 w-5 text-gray-500" />
                  {opportunity.company_name}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50 px-3 py-1">
                  OJT Opportunity
                </Badge>
                {location.state?.opportunity?.matchScore && (
                  <Badge className={`px-3 py-1 ${getMatchColor(location.state.opportunity.matchScore)}`}>
                    <Star className="h-3 w-3 mr-1" />
                    {location.state.opportunity.matchScore}% Match
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">Location:</span>
                      <span className="text-gray-700">{opportunity.location || 'Not specified'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">Duration:</span>
                      <span className="text-gray-700">{opportunity.duration || 'Not specified'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">Available Slots:</span>
                      <span className="text-gray-700">
                        {opportunity.available_slots || 0} of {opportunity.slots || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-gray-500" />
                      <span className="font-medium">Department:</span>
                      <Badge variant="outline" className="text-blue-700 border-blue-200">
                        {opportunity.strand || 'Not specified'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Description</h3>
                    {opportunity.description ? (
                      <p className="text-gray-700">{opportunity.description}</p>
                    ) : (
                      <p className="text-gray-600 italic">
                        Join our dynamic team as a Web Developer intern and gain hands-on experience in modern web development. 
                        You'll work on real projects, collaborate with experienced developers, and build skills that will 
                        prepare you for a successful career in technology.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  {opportunity.requirements && opportunity.requirements !== 'TEst' ? (
                    <div className="text-gray-700 whitespace-pre-line">{opportunity.requirements}</div>
                  ) : (
                    <div className="text-gray-500 italic">
                      <p>• Currently enrolled in a Computer Science or related program</p>
                      <p>• Basic knowledge of web development technologies</p>
                      <p>• Strong communication and teamwork skills</p>
                      <p>• Ability to work independently and meet deadlines</p>
                      <p>• Willingness to learn and adapt to new technologies</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>Skills & Technologies</CardTitle>
                </CardHeader>
                <CardContent>
                  {opportunity.skills && opportunity.skills !== 'TEst' ? (
                    <div className="text-gray-700 whitespace-pre-line">{opportunity.skills}</div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">HTML/CSS</Badge>
                        <Badge variant="secondary">JavaScript</Badge>
                        <Badge variant="secondary">React</Badge>
                        <Badge variant="secondary">Node.js</Badge>
                        <Badge variant="secondary">PHP</Badge>
                        <Badge variant="secondary">MySQL</Badge>
                        <Badge variant="secondary">Git</Badge>
                        <Badge variant="secondary">Responsive Design</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Experience with modern web development frameworks and tools preferred.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Benefits */}
              <Card>
                <CardHeader>
                  <CardTitle>Benefits</CardTitle>
                </CardHeader>
                <CardContent>
                  {opportunity.benefits && opportunity.benefits !== 'test' ? (
                    <div className="text-gray-700 whitespace-pre-line">{opportunity.benefits}</div>
                  ) : (
                    <div className="text-gray-700 space-y-2">
                      <p>• Hands-on experience with real-world projects</p>
                      <p>• Mentorship from experienced developers</p>
                      <p>• Certificate of completion</p>
                      <p>• Networking opportunities</p>
                      <p>• Potential for future employment</p>
                      <p>• Professional development and skill enhancement</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Application Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Apply Now</CardTitle>
                  <CardDescription>Ready to start your OJT journey?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Duration:</span>
                      <span className="text-sm font-medium">{opportunity.duration}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Start Date:</span>
                      <span className="text-sm font-medium">
                        {formatDate(opportunity.start_date)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">End Date:</span>
                      <span className="text-sm font-medium">
                        {formatDate(opportunity.end_date)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Available Slots:</span>
                      <span className="text-sm font-medium text-green-600">
                        {opportunity.available_slots} remaining
                      </span>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={handleApply}
                    disabled={applying || opportunity.available_slots === 0}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {applying ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : opportunity.available_slots === 0 ? (
                      <>
                        <XCircle className="h-4 w-4 mr-2" />
                        No Slots Available
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Apply for OJT
                      </>
                    )}
                  </Button>
                  
                  {opportunity.available_slots === 0 && (
                    <p className="text-sm text-red-600 text-center mt-2">
                      This opportunity is currently full. Check back later for availability.
                    </p>
                  )}
                  
                  {opportunity.available_slots > 0 && opportunity.available_slots <= 2 && (
                    <p className="text-sm text-orange-600 text-center mt-2">
                      ⚠️ Limited slots remaining - Apply soon!
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Company Contact */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <span className="text-sm font-medium">Contact Person:</span>
                    <p className="text-sm text-gray-600">
                      {opportunity.contact_person || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Email:</span>
                    <p className="text-sm text-gray-600">
                      {opportunity.email ? (
                        <a 
                          href={`mailto:${opportunity.email}`}
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {opportunity.email}
                        </a>
                      ) : (
                        'Not specified'
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Phone:</span>
                    <p className="text-sm text-gray-600">
                      {opportunity.phone ? (
                        <a 
                          href={`tel:${opportunity.phone}`}
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {opportunity.phone}
                        </a>
                      ) : (
                        'Not specified'
                      )}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Approval Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Approval Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 mb-2">
                    {getApprovalStatusIcon(opportunity.approval_status)}
                    <span className="font-medium capitalize">{opportunity.approval_status}</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    This opportunity has been {opportunity.approval_status} by AILPO and is available for applications.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

