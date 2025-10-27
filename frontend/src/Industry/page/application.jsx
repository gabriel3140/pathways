"use client";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { DocumentViewer } from "../../components/DocumentViewer";
import { getApiBase } from "@/lib/apiBase";
import {
  Users, Eye, Check, X, Clock, FileText, Mail, Phone, Calendar, Download, Search
} from "lucide-react";

/* -------------------- Config / Helpers -------------------- */
// Use one base URL everywhere via helper
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

function toApiUrl(u) {
  if (!u) return u;
  if (/^https?:\/\//i.test(u)) return u;
  return `${API_BASE}${u.startsWith('/') ? u : `/${u}`}`;
}

async function fetchJSON(url, options = {}) {
  // Get authentication token if user is logged in
  const partnerToken = localStorage.getItem("partner_token");
  const userToken = localStorage.getItem("user_token");
  const userType = localStorage.getItem("user_type");
  
  const headers = {
    Accept: "application/json",
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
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
  });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

/* --------------------------------------------------------- */

export default function StudentApplications() {
  const navigate = useNavigate();

  // filters / view
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  const [viewingApplication, setViewingApplication] = useState(null);
  const [showConfirmAction, setShowConfirmAction] = useState(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedApplicationForDocs, setSelectedApplicationForDocs] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setLoadErr("");
        const data = await fetchJSON(`${API_BASE}/api/applications`);
        const list = Array.isArray(data?.data) ? data.data : [];

        const mapped = list.map((a) => {
          // Try multiple possible backend fields for program
          const program =
            a.program ||
            a.student_program ||
            a.academic_program ||
            a.profile?.academic_program ||
            a.student?.academic_program ||
            "—";

          return {
            id: a.id,
            studentId: a.student_id,
            firstName: a.first_name || a.full_name?.split(" ")[0] || "",
            lastName: a.last_name || (a.full_name?.split(" ").slice(1).join(" ") || ""),
            fullName: a.full_name || "",
            email: a.email,
            phone: a.phone,
            program,
            yearLevel: a.year_level || "—",
            school: a.school_name || "National University Lipa",
            opportunityId: a.internship_id,
            companyName: a.internship_snapshot?.company || a.company || "—",
            position: a.internship_snapshot?.position || a.position || "—",
            applicationDate: a.created_at || new Date().toISOString(),
            status: a.status || "pending",
            // GWA removed from UI (but we keep it here if you need later)
            gwa: a.gwa || "—",
            requiredHours: a.required_hours || 486,
            documents: {
              resume: !!a.documents?.resume?.id,
              transcript: !!a.documents?.transcript?.id,
              endorsementLetter: !!a.documents?.endorsement?.id,
              letterOfIntent: !!a.documents?.letter_of_intent?.id,
              portfolio: !!a.documents?.portfolio?.id,
            },
            pdfFiles: {
              resume: toApiUrl(a.documents?.resume?.url || ""),
              transcript: toApiUrl(a.documents?.transcript?.url || ""),
              endorsementLetter: toApiUrl(a.documents?.endorsement?.url || ""),
              letterOfIntent: toApiUrl(a.documents?.letter_of_intent?.url || ""),
              portfolio: toApiUrl(a.documents?.portfolio?.url || ""),
            },
            // Raw documents for DocumentViewer (uses database field names)
            rawDocuments: a.documents || {},
            coverLetter: a.cover_message || "",
            skills: a.skills || [],
            achievements: a.achievements || [],
          };
        });

        setApplications(mapped);
      } catch (e) {
        setLoadErr(e.message || "Failed to load applications.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        (app.firstName + " " + app.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(app.studentId).includes(searchTerm);

      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      const matchesProgram = programFilter === "all" || app.program === programFilter;

      return matchesSearch && matchesStatus && matchesProgram;
    });
  }, [applications, searchTerm, statusFilter, programFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":      return "bg-yellow-100 text-yellow-800";
      case "accepted":     return "bg-green-100 text-green-800";
      case "declined":     return "bg-red-100 text-red-800";
      case "under_review": return "bg-blue-100 text-blue-800";
      default:             return "bg-gray-100 text-gray-800";
    }
  };

  const getProgramColor = (program) => {
    switch (program) {
      case "Computer Science":        return "bg-blue-100 text-blue-800";
      case "Information Technology":  return "bg-indigo-100 text-indigo-800";
      case "Business Administration": return "bg-purple-100 text-purple-800";
      case "Industrial Engineering":  return "bg-orange-100 text-orange-800";
      case "Environmental Science":   return "bg-green-100 text-green-800";
      default:                        return "bg-gray-100 text-gray-800";
    }
  };

  const getDocumentStatus = (documents) => {
    const required = ["resume", "transcript", "endorsementLetter", "letterOfIntent"];
    const submitted = required.filter((doc) => documents[doc]).length;
    return `${submitted}/${required.length}`;
  };

  /* ------------- Document viewer ------------- */
  function handleViewDocuments(application) {
    setSelectedApplicationForDocs(application);
    setShowDocumentViewer(true);
  }

  /* ------------- Status update (sends email) ------------- */
  async function handleStatusUpdate(applicationId, newStatus) {
    try {
      const data = await fetchJSON(`${API_BASE}/api/applications/${applicationId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      // Update table
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status: newStatus } : a))
      );

      // If the view modal is open for this record, update it too (so it reflects Accepted/Declined instantly)
      setViewingApplication((prev) =>
        prev && prev.id === applicationId ? { ...prev, status: newStatus } : prev
      );

      // Close the confirm dialog
      setShowConfirmAction(null);

      if (data?.email_sent) {
        alert(`Application ${newStatus}. Email notification sent to the student.`);
      } else {
        alert(`Application ${newStatus}. (Email could not be sent, please verify mail settings.)`);
      }
    } catch (e) {
      alert(e.message || "Update failed");
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">OJT Student Applications</h1>
            <p className="text-gray-600 mt-1">
              Review and manage college student applications for On the Job Training opportunities
            </p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg border shadow-sm mb-6">
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search students, companies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border rounded-md w-full"
                  />
                </div>

                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border rounded-md px-3 py-2">
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="accepted">Accepted</option>
                  <option value="declined">Declined</option>
                </select>

                <select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)} className="border rounded-md px-3 py-2">
                  <option value="all">All Programs</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Business Administration">Business Administration</option>
                  <option value="Industrial Engineering">Industrial Engineering</option>
                  <option value="Environmental Science">Environmental Science</option>
                </select>

                <button className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg border shadow-sm">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-yellow-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Pending</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {applications.filter((a) => a.status === "pending").length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border shadow-sm">
              <div className="flex items-center">
                <Check className="h-8 w-8 text-green-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Accepted</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {applications.filter((a) => a.status === "accepted").length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border shadow-sm">
              <div className="flex items-center">
                <X className="h-8 w-8 text-red-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Declined</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {applications.filter((a) => a.status === "declined").length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border shadow-sm">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Total</p>
                  <p className="text-2xl font-semibold text-gray-900">{applications.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg border shadow-sm">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center">
                <FileText className="h-5 w-5 mr-2 text-indigo-600" />
                OJT Applications ({filteredApplications.length}) {loading && <span className="ml-2 text-xs text-gray-500">Loading…</span>}
                {loadErr && <span className="ml-2 text-xs text-red-600">{loadErr}</span>}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OJT Opportunity</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                    {/* GWA column removed */}
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Documents</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Files</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{app.firstName} {app.lastName}</div>
                          <div className="text-sm text-gray-500">ID: {app.studentId}</div>
                          <div className="text-xs text-gray-400">{app.school}</div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{app.companyName}</div>
                          <div className="text-sm text-gray-500">{app.position}</div>
                          <div className="text-xs text-gray-400">{app.requiredHours} hours</div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getProgramColor(app.program)}`}>
                          {app.program}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">{app.yearLevel}</div>
                      </td>

                      {/* GWA column removed */}

                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900">{getDocumentStatus(app.documents)}</div>
                        <div className="text-xs text-gray-500">required submitted</div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col space-y-2">
                          <div className="text-xs text-gray-500">
                            {Object.values(app.pdfFiles).filter(url => url).length} files
                          </div>
                          <button
                            onClick={() => handleViewDocuments(app)}
                            className="text-blue-600 hover:text-blue-800 text-xs bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded flex items-center w-fit transition-colors"
                            title="View all documents"
                          >
                            <Eye className="h-3 w-3 mr-1" /> 
                            View Documents
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                          {new Date(app.applicationDate).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Contact column */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1 text-sm">
                          {app.email ? (
                            <a href={`mailto:${app.email}`} className="text-blue-600 hover:text-blue-800 inline-flex items-center">
                              <Mail className="h-4 w-4 mr-1" /> {app.email}
                            </a>
                          ) : (
                            <span className="text-gray-400">No email</span>
                          )}
                          {app.phone ? (
                            <a href={`tel:${app.phone}`} className="text-gray-700 hover:text-gray-900 inline-flex items-center">
                              <Phone className="h-4 w-4 mr-1" /> {app.phone}
                            </a>
                          ) : (
                            <span className="text-gray-400">No phone</span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(app.status)}`}>
                          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setViewingApplication(app)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {app.status === "pending" && (
                            <>
                              <button
                                onClick={() => setShowConfirmAction({ application: app, action: "accept" })}
                                className="text-green-600 hover:text-green-900"
                                title="Accept Application"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setShowConfirmAction({ application: app, action: "decline" })}
                                className="text-red-600 hover:text-red-900"
                                title="Decline Application"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* View modal + Confirm modal (same layout as your design) */}
          {showConfirmAction && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg p-6 max-w-md w-full">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {showConfirmAction.action === "accept" ? "Accept OJT Application" : "Decline OJT Application"}
                  </h3>
                  <button onClick={() => setShowConfirmAction(null)} className="text-gray-400 hover:text-gray-500">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mb-5">
                  <p className="text-sm text-gray-500">
                    Are you sure you want to {showConfirmAction.action} the OJT application from{" "}
                    <span className="font-semibold">
                      {showConfirmAction.application.firstName} {showConfirmAction.application.lastName}
                    </span>{" "}
                    for the position of <span className="font-semibold">{showConfirmAction.application.position}</span>?
                  </p>
                </div>
                <div className="flex justify-end space-x-3">
                  <button type="button" className="border border-gray-300 rounded px-4 py-2 text-sm font-medium hover:bg-gray-100" onClick={() => setShowConfirmAction(null)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={`px-4 py-2 rounded text-sm font-medium text-white ${showConfirmAction.action === "accept" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
                    onClick={() =>
                      handleStatusUpdate(
                        showConfirmAction.application.id,
                        showConfirmAction.action === "accept" ? "accepted" : "declined"
                      )
                    }
                  >
                    {showConfirmAction.action === "accept" ? "Accept" : "Decline"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Optional: a simple view modal if you had one before */}
          {viewingApplication && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setViewingApplication(null)}>
              <div className="bg-white rounded-lg p-6 w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Application Details</h3>
                  <button onClick={() => setViewingApplication(null)} className="text-gray-500 hover:text-gray-700">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">Student</div>
                    <div className="font-medium">{viewingApplication.firstName} {viewingApplication.lastName}</div>
                    <div className="text-gray-500 text-xs">ID: {viewingApplication.studentId}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Program</div>
                    <div className="font-medium">{viewingApplication.program}</div>
                    <div className="text-gray-500 text-xs">{viewingApplication.yearLevel}</div>
                  </div>

                  <div>
                    <div className="text-gray-500">Company</div>
                    <div className="font-medium">{viewingApplication.companyName}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Position</div>
                    <div className="font-medium">{viewingApplication.position}</div>
                  </div>

                  <div>
                    <div className="text-gray-500">Applied</div>
                    <div className="font-medium">{new Date(viewingApplication.applicationDate).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Status</div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(viewingApplication.status)}`}>
                      {viewingApplication.status.charAt(0).toUpperCase() + viewingApplication.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-gray-500 text-sm">Files</div>
                    <button
                      onClick={() => handleViewDocuments(viewingApplication)}
                      className="text-blue-600 hover:text-blue-800 text-xs bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded inline-flex items-center transition-colors"
                    >
                      <Eye className="h-3 w-3 mr-1" /> View All Documents
                    </button>
                  </div>
                  <div className="text-xs text-gray-500">
                    {Object.values(viewingApplication.pdfFiles).filter(url => url).length} documents available
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button className="border rounded px-4 py-2 text-sm" onClick={() => setViewingApplication(null)}>
                    Close
                  </button>
                  {viewingApplication.status === "pending" && (
                    <>
                      <button
                        className="bg-green-600 hover:bg-green-700 text-white rounded px-4 py-2 text-sm"
                        onClick={() => setShowConfirmAction({ application: viewingApplication, action: "accept" })}
                      >
                        Accept
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white rounded px-4 py-2 text-sm"
                        onClick={() => setShowConfirmAction({ application: viewingApplication, action: "decline" })}
                      >
                        Decline
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Document Viewer Modal */}
          <DocumentViewer
            isOpen={showDocumentViewer}
            onClose={() => setShowDocumentViewer(false)}
            documents={selectedApplicationForDocs?.rawDocuments || {}}
            studentName={`${selectedApplicationForDocs?.firstName || ''} ${selectedApplicationForDocs?.lastName || ''}`.trim()}
          />
        </main>
      </div>
    </div>
  );
}
