"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Studentsnavbar from "../components/studentsnavbar";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  MapPin, Clock, Star, Building, Users, Globe, Upload, FileText,
  CheckCircle, ArrowLeft, Download, Trash2, Edit3, Calendar, Loader2
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getApiBase } from "@/lib/apiBase";

/* ---------- JSON helper (for non-file calls) ---------- */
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
  const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

/* Simple program options (match your app’s programs) */
const PROGRAMS = [
  "Computer Science",
  "Information Technology",
  "Business Administration",
  "Industrial Engineering",
  "Environmental Science",
  "Accountancy",
  "Financial Management",
  "Marketing Management",
  "Tourism",
  "Nursing",
  "Medical Technology",
  "Psychology",
  "Civil Engineering",
  "Architecture",
];

export default function Company() {
  const { id } = useParams(); // optional, supports /company or /company/:id
  const navigate = useNavigate();
  const location = useLocation();

  // Instant data from state/sessionStorage (fast Company page)
  const statePosting = location.state?.internship;
  const cachedPosting = (() => {
    try { return JSON.parse(sessionStorage.getItem("selected_internship") || "null"); } catch { return null; }
  })();
  const initial = statePosting || cachedPosting || null;

  const [post, setPost] = useState(initial);
  const [loading, setLoading] = useState(!initial && !!id);
  const [loadErr, setLoadErr] = useState("");

  // Prefill applicant from saved profile, if any
  const userData = (() => {
    try { return JSON.parse(localStorage.getItem("user_data") || "{}"); } catch { return {}; }
  })();

  const [fullName, setFullName] = useState(
    userData?.firstName ? `${userData.firstName} ${userData.lastName || ""}`.trim() : ""
  );
  const [email, setEmail] = useState(userData?.email || "");
  const [phone, setPhone] = useState("");
  const [cover, setCover] = useState("");

  /* NEW: Program (prefill then allow change) */
  const [program, setProgram] = useState(userData?.academicProgram || "");

  // ---------- REAL file upload state ----------
  // doc.key values are used by backend in `doc_type`
  const [uploadedDocuments, setUploadedDocuments] = useState([
    { key: "resume",            name: "Resume/CV",            required: true,  uploaded: false },
    { key: "letter_of_intent",  name: "Letter of Intent",     required: true,  uploaded: false },
    { key: "transcript",        name: "Academic Transcript",  required: true,  uploaded: false }, 
    { key: "endorsement",       name: "Endorsement Form",     required: true,  uploaded: false },
    { key: "portfolio",         name: "Portfolio (Optional)", required: false, uploaded: false },
  ]);
  // one <input type="file"> per doc row for a clean UI
  const fileInputsRef = useRef({});

  // ---------- Load posting by id if needed ----------
  useEffect(() => {
    (async () => {
      if (post || !id) return;
      try {
        setLoading(true);
        setLoadErr("");
        
        // Determine if this is an OJT opportunity or internship based on the data structure
        // Check if we have opportunityType from state or if the post has OJT-specific fields
        const isOJT = post?.opportunityType === 'ojt' || post?.type === 'ojt' || 
                     (post?.company_name && post?.strand) || 
                     (post?.available_slots !== undefined && post?.slots !== undefined);
        
        let data, i;
        
        if (isOJT) {
          // Fetch from immersion opportunities API
          const API_BASE = getApiBase();
          data = await fetchJSON(`${API_BASE}/immersion-opportunities/${id}`);
          i = data?.data || {};
          
          setPost({
            id: i.id,
            company: i.company_name,
            position: i.position,
            location: i.location || "—",
            duration: i.duration || "—",
            matchScore: post?.matchScore || 0,
            logo: "/placeholder.svg?height=80&width=80",
            tags: (i.preferred_roles || []).slice(0, 4),
            description: i.description || "",
            successRate: 0, // OJT opportunities don't have success rate
            employees: null,
            website: null,
            founded: null,
            industry: null,
            benefits: (i.benefits ? String(i.benefits).split("\n").filter(b => b.trim()) : []),
            requirements: (i.requirements ? String(i.requirements).split("\n").filter(r => r.trim()) : []),
            responsibilities: (i.skills ? String(i.skills).split("\n").filter(r => r.trim()) : []),
            // OJT-specific fields
            opportunityType: 'ojt',
            strand: i.strand,
            available_slots: i.available_slots,
            slots: i.slots,
            start_date: i.start_date,
            end_date: i.end_date,
            contact_person: i.contact_person,
            email: i.email,
            phone: i.phone,
            approval_status: i.approval_status,
          });
        } else {
          // Fetch from internships API
          const API_BASE = getApiBase();
          data = await fetchJSON(`${API_BASE}/internships/${id}`);
          i = data?.data || {};
          
          setPost({
            id: i.id,
            company: i.company,
            position: i.position,
            location: i.location || "—",
            duration: i.duration || "—",
            matchScore: 0,
            logo: "/placeholder.svg?height=80&width=80",
            tags: (i.tech_skills || []).slice(0, 4),
            description: i.description || "",
            successRate: i.success_rate || 0,
            employees: i.employees || null,
            website: i.website || null,
            founded: i.founded || null,
            industry: (i.industries && i.industries[0]) || null,
            benefits: (i.benefits ? String(i.benefits).split(",").filter(b => b.trim()) : []),
            requirements: (i.requirements ? String(i.requirements).split("\n").filter(r => r.trim()) : []),
            responsibilities: (i.responsibilities ? String(i.responsibilities).split("\n").filter(r => r.trim()) : []),
            opportunityType: 'internship',
          });
        }
      } catch (e) {
        setLoadErr(e.message || "Failed to load posting.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, post]);

  // ---------- Upload helpers ----------
  function markDoc(docKey, patch) {
    setUploadedDocuments((prev) =>
      prev.map((d) => (d.key === docKey ? { ...d, ...patch } : d))
    );
  }

  async function uploadDocument(docKey, file) {
    if (!file) return;
    const studentId = userData?.studentId || localStorage.getItem("student_id") || "";
    if (!studentId) {
      alert("Please finish your student profile first.");
      return;
    }
    // Extract numeric ID from composite ID (e.g., "ojt-1" -> "1")
    const internshipId = post?.id || id;
    const numericId = typeof internshipId === 'string' && internshipId.includes('-') 
      ? internshipId.split('-')[1] 
      : internshipId;

    try {
      markDoc(docKey, { uploading: true, error: "" });
      const form = new FormData();
      form.append("file", file);
      form.append("doc_type", docKey);
      form.append("student_id", String(studentId));
      if (numericId) {
        form.append("internship_id", String(numericId));
      }

      const API_BASE = getApiBase();
      const res = await fetch(`${API_BASE}/uploads`, {
        method: "POST",
        body: form, // don't set Content-Type; browser sets multipart boundary
      });

      const ct = res.headers.get("content-type") || "";
      const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Upload failed");

      markDoc(docKey, {
        uploading: false,
        uploaded: true,
        fileId: data.id,
        url: data.url,
        fileName: data.filename || file.name,
        size: data.size || `${Math.round(file.size / 1024)} KB`,
        uploadDate: new Date().toISOString().slice(0, 10),
      });
    } catch (e) {
      markDoc(docKey, { uploading: false, error: e.message || "Upload failed" });
      alert(e.message || "Upload failed");
    }
  }

  async function deleteDocument(docKey) {
    const doc = uploadedDocuments.find((d) => d.key === docKey);
    if (!doc?.fileId) {
      markDoc(docKey, { uploaded: false, url: null, fileId: null });
      return;
    }
    try {
      markDoc(docKey, { deleting: true });
      const API_BASE = getApiBase();
      const res = await fetch(`${API_BASE}/uploads/${doc.fileId}`, { method: "DELETE" });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Delete failed");
      }
      markDoc(docKey, {
        deleting: false,
        uploaded: false,
        url: null,
        fileId: null,
        fileName: null,
        size: null,
        uploadDate: null,
      });
    } catch (e) {
      markDoc(docKey, { deleting: false });
      alert(e.message || "Delete failed");
    }
  }

  // ---------- Submit Application ----------
  const canSubmit = useMemo(() => {
    const requiredOk = uploadedDocuments.filter((d) => d.required).every((d) => d.uploaded);
    return !!post?.id && !!fullName && !!email && !!phone && !!program && requiredOk;
  }, [uploadedDocuments, fullName, email, phone, program, post]);

  async function submitApplication() {
    try {
      const studentId = userData?.studentId || localStorage.getItem("student_id");
      if (!studentId) {
        alert("Please complete your student profile first.");
        return;
      }

      // Extract numeric ID from composite ID (e.g., "ojt-1" -> "1")
      const internshipId = post?.id || id;
      const numericId = typeof internshipId === 'string' && internshipId.includes('-') 
        ? internshipId.split('-')[1] 
        : internshipId;

      const docsMap = uploadedDocuments.reduce((acc, d) => {
        if (d.fileId) acc[d.key] = { id: d.fileId, url: d.url, filename: d.fileName };
        return acc;
      }, {});

      const payload = {
        student_id: String(studentId),
        immersion_opportunity_id: Number(numericId), // Fixed: Changed from internship_id to immersion_opportunity_id
        full_name: fullName,
        email,
        phone,
        program,               // NEW
        academic_program: program, // also send with this key for compatibility
        cover_message: cover,

        // snapshot so reviewers can read details without another join
        internship_snapshot: {
          company: post.company,
          position: post.position,
          location: post.location,
          duration: post.duration,
          tags: post.tags || [],
          success_rate: post.successRate || 0,
          // Add OJT-specific fields if applicable
          ...(post.opportunityType === 'ojt' && {
            opportunity_type: 'ojt',
            strand: post.strand,
            available_slots: post.available_slots,
            slots: post.slots,
            start_date: post.start_date,
            end_date: post.end_date,
            contact_person: post.contact_person,
            email: post.email,
            phone: post.phone,
            approval_status: post.approval_status,
          }),
        },

        // uploaded documents (ids/links)
        documents: docsMap,
      };

      const API_BASE = getApiBase();
      await fetchJSON(`${API_BASE}/applications`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      alert("Application submitted!");
      navigate("/internship", { replace: true });
    } catch (e) {
      alert(e.message || "Failed to submit.");
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Studentsnavbar />

      {/* Secondary nav (kept) */}
      <div className="bg-yellow-400 py-2">
        <div className="container mx-auto px-4">
          <nav className="text-right space-x-8">
            <a href="/internship" className="hover:underline font-medium">Internship</a>
            <a href="/studentevaluation" className="hover:underline font-medium">Evaluation</a>
            <a href="/partners2" className="hover:underline font-medium">Industry Partners</a>
          </nav>
        </div>
      </div>

      <main className="flex-1 bg-background">
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-8">
          {/* Back */}
          <div className="mb-6">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Matches
            </button>
          </div>

          {/* Loading / Error */}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading posting…
            </div>
          )}
          {loadErr && (
            <div className="mb-6 rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-800">
              {loadErr}
            </div>
          )}

          {/* Grid */}
          {post && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Details */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-card border-border overflow-hidden rounded-xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-6">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={post.logo || "/placeholder.svg"} alt={post.company} />
                        <AvatarFallback className="text-lg">{(post.company || "C")[0]}</AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h1 className="text-2xl font-bold">{post.position}</h1>
                            <p className="text-lg text-muted-foreground">{post.company}</p>
                          </div>
                          <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">
                            {post.matchScore ?? 0}% Match
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-1"><MapPin className="w-4 h-4" />{post.location}</div>
                          <div className="flex items-center gap-1"><Clock className="w-4 h-4" />{post.duration}</div>
                          {post.opportunityType === 'ojt' ? (
                            <div className="flex items-center gap-1"><Users className="w-4 h-4 text-blue-500" />{post.available_slots || 0} slots available</div>
                          ) : (
                            <div className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-500" />{post.successRate}% success rate</div>
                          )}
                        </div>

                        {!!post.tags?.length && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {post.tags.map((t) => (
                              <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="text-muted-foreground whitespace-pre-wrap">{post.description}</p>
                  </CardContent>
                </Card>

                {/* Company Info - Only show if there's actual data */}
                {(post.industry || post.employees || post.website || post.founded || post.benefits?.length || post.opportunityType === 'ojt') && (
                  <Card className="bg-card border-border overflow-hidden rounded-xl">
                    <CardHeader><CardTitle>{post.opportunityType === 'ojt' ? 'OJT Information' : 'Company Information'}</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {post.opportunityType === 'ojt' && post.strand && (
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Department:</span>
                            <span className="text-sm font-medium">{post.strand}</span>
                          </div>
                        )}
                        {post.opportunityType === 'ojt' && post.available_slots !== undefined && (
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Available Slots:</span>
                            <span className="text-sm font-medium">{post.available_slots} of {post.slots}</span>
                          </div>
                        )}
                        {post.opportunityType === 'ojt' && post.start_date && (
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Start Date:</span>
                            <span className="text-sm font-medium">{new Date(post.start_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {post.opportunityType === 'ojt' && post.end_date && (
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">End Date:</span>
                            <span className="text-sm font-medium">{new Date(post.end_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {post.industry && (
                          <div className="flex items-center gap-2">
                            <Building className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Industry:</span>
                            <span className="text-sm font-medium">{post.industry}</span>
                          </div>
                        )}
                        {post.employees && (
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Size:</span>
                            <span className="text-sm font-medium">{post.employees}</span>
                          </div>
                        )}
                        {post.website && (
                          <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Website:</span>
                            <a href={post.website.startsWith('http') ? post.website : `https://${post.website}`} 
                               target="_blank" rel="noopener noreferrer" 
                               className="text-sm font-medium text-blue-600 hover:text-blue-800 underline">
                              {post.website}
                            </a>
                          </div>
                        )}
                        {post.founded && (
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Founded:</span>
                            <span className="text-sm font-medium">{post.founded}</span>
                          </div>
                        )}
                      </div>

                      {!!(post.benefits?.length) && (
                        <div>
                          <h4 className="font-medium mb-2">Benefits & Perks</h4>
                          <div className="flex flex-wrap gap-2">
                            {post.benefits.map((b, idx) => (
                              <Badge key={`${idx}-${b}`} variant="outline" className="text-xs">{b}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {post.opportunityType === 'ojt' && post.contact_person && (
                        <div>
                          <h4 className="font-medium mb-2">Contact Information</h4>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Contact Person:</span>
                              <span className="text-sm font-medium">{post.contact_person}</span>
                            </div>
                            {post.email && (
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Email:</span>
                                <a href={`mailto:${post.email}`} className="text-sm font-medium text-blue-600 hover:text-blue-800 underline">
                                  {post.email}
                                </a>
                              </div>
                            )}
                            {post.phone && (
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Phone:</span>
                                <a href={`tel:${post.phone}`} className="text-sm font-medium text-blue-600 hover:text-blue-800 underline">
                                  {post.phone}
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Requirements & Responsibilities (if any) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {!!(post.requirements?.length) && (
                    <Card className="bg-card border-border overflow-hidden rounded-xl">
                      <CardHeader><CardTitle>Requirements</CardTitle></CardHeader>
                      <CardContent>
                        <ul className="space-y-3">
                          {post.requirements.map((req, index) => (
                            <li key={index} className="flex items-start gap-3 text-sm">
                              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-muted-foreground leading-relaxed">{req}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                  
                  {!!(post.responsibilities?.length) && (
                    <Card className="bg-card border-border overflow-hidden rounded-xl">
                      <CardHeader><CardTitle>Responsibilities</CardTitle></CardHeader>
                      <CardContent>
                        <ul className="space-y-3">
                          {post.responsibilities.map((resp, index) => (
                            <li key={index} className="flex items-start gap-3 text-sm">
                              <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              <span className="text-muted-foreground leading-relaxed">{resp}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Application Sidebar */}
              <div className="space-y-6">
                <Card className="bg-card border-border overflow-hidden rounded-xl">
                  <CardHeader>
                    <CardTitle>Document Management</CardTitle>
                    <CardDescription>Upload required files before submitting</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-muted/50 rounded-lg border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Submission Deadline</span>
                      </div>
                      <p className="text-sm text-muted-foreground">—</p>
                    </div>

                    <div className="space-y-3">
                      {uploadedDocuments.map((doc) => (
                        <div
                          key={doc.key}
                          className={`p-4 border rounded-lg ${
                            doc.uploaded ? "border-green-200 bg-green-50" : "border-border bg-background"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-start gap-3">
                              <FileText className={`w-4 h-4 mt-0.5 ${doc.uploaded ? "text-green-600" : "text-muted-foreground"}`} />
                              <div>
                                <p className="text-sm font-medium">
                                  {doc.name} {doc.required && <span className="text-destructive">*</span>}
                                </p>
                                {doc.uploaded ? (
                                  <div className="text-xs text-muted-foreground space-x-3">
                                    <span>{doc.fileName}</span>
                                    <span>{doc.size}</span>
                                    <span>{doc.uploadDate}</span>
                                  </div>
                                ) : (
                                  <p className="text-xs text-muted-foreground">
                                    {doc.uploading ? "Uploading…" : "Not uploaded"}
                                    {doc.error ? <span className="text-red-600 ml-2">{doc.error}</span> : null}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {/* real file input (hidden) */}
                              <input
                                type="file"
                                ref={(el) => (fileInputsRef.current[doc.key] = el)}
                                style={{ display: "none" }}
                                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                onChange={(e) => uploadDocument(doc.key, e.target.files?.[0])}
                              />

                              {!doc.uploaded ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8"
                                  disabled={doc.uploading}
                                  onClick={() => fileInputsRef.current[doc.key]?.click()}
                                >
                                  <Upload className="w-3 h-3 mr-1" />
                                  {doc.uploading ? "Uploading…" : "Upload"}
                                </Button>
                              ) : (
                                <>
                                  <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-10 p-0"
                                    title="Download"
                                  >
                                    <a href={doc.url} target="_blank" rel="noreferrer">
                                      <Download className="w-3 h-3" />
                                    </a>
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-10 p-0"
                                    onClick={() => fileInputsRef.current[doc.key]?.click()}
                                    title="Replace"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-10 p-0 text-red-600"
                                    onClick={() => deleteDocument(doc.key)}
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-border">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          {uploadedDocuments.filter((d) => d.uploaded).length} of{" "}
                          {uploadedDocuments.filter((d) => d.required).length} required uploaded
                        </span>
                        <span className="text-muted-foreground">Max file size: 5MB each</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border overflow-hidden rounded-xl">
                  <CardHeader>
                    <CardTitle>Apply for this Position</CardTitle>
                    <CardDescription>Complete your details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name" />
                      </div>

                      <div>
                        <Label htmlFor="email">Email Address</Label>
                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your.email@example.com" />
                      </div>

                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+63 9xx xxx xxxx" />
                      </div>

                      {/* NEW: Program selection */}
                      <div>
                        <Label htmlFor="program">Program</Label>
                        <select
                          id="program"
                          value={program}
                          onChange={(e) => setProgram(e.target.value)}
                          className="mt-1 w-full border rounded-md px-3 py-2 bg-white"
                        >
                          <option value="">Select your program</option>
                          {PROGRAMS.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        <p className="text-xs text-muted-foreground mt-1">
                          This will help the company and the coordinator review your fit.
                        </p>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="coverMessage">Cover Message</Label>
                      <Textarea id="coverMessage" className="min-h-[100px]" value={cover} onChange={(e) => setCover(e.target.value)} placeholder="Tell us why you're interested..." />
                    </div>

                    <div className="pt-4 border-t border-border">
                      <Button disabled={!canSubmit} onClick={submitApplication} className="w-full bg-gray-900 text-white hover:bg-black">
                        {post?.opportunityType === 'ojt' ? 'Apply for OJT' : 'Submit Application'}
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        By submitting, you agree to our terms and conditions.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
