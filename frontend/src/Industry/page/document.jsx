"use client";

import React, { useState, useEffect } from "react";
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, Eye, RotateCcw, Calendar, User, RefreshCw, Download, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  const isJson = ct.includes("application/json");
  const data = isJson ? await res.json() : { message: await res.text() };
  if (!res.ok || (isJson && data?.ok === false)) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

/* ===================== API Functions ===================== */
const documentsAPI = {
  getDocuments: async () => {
    const d = await fetchJSON(`${API_BASE}/api/moa-documents`);
    return { success: true, data: d.data || [] };
  },
  uploadDocument: async (file, documentType) => {
    const formData = new FormData();
    formData.append('moa_file', file);
    formData.append('document_type', documentType);
    
    const res = await fetch(`${API_BASE}/api/moa-documents`, {
      method: 'POST',
      body: formData,
    });
    
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.message || `HTTP ${res.status}`);
    }
    return data;
  },
  deleteDocument: async (id) => {
    const d = await fetchJSON(`${API_BASE}/api/moa-documents/${id}`, {
      method: 'DELETE',
    });
    return { success: true, data: d };
  },
};

// Document types available for upload
const DOCUMENT_TYPES = [
  { value: 'MOA/MOU', label: 'MOA/MOU' },
  { value: 'Partner Brief', label: 'Partner Brief' },
  { value: 'Endorsement Form', label: 'Endorsement Form' },
  { value: 'Confirmation of Activity', label: 'Confirmation of Activity' },
  { value: 'Other', label: 'Other' },
];

export default function DocumentSubmissions() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedDocumentType, setSelectedDocumentType] = useState('MOA/MOU');
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [lastUpdated, setLastUpdated] = useState(null);

    // Load documents on mount
    useEffect(() => {
        fetchDocuments();
    }, []);

    // Refresh data when page becomes visible
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                fetchDocuments();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, []);

    const fetchDocuments = async () => {
        setLoading(true);
        setError("");
        try {
            const result = await documentsAPI.getDocuments();
            if (result.success) {
                setSubmissions(result.data);
                setLastUpdated(new Date().toLocaleTimeString());
            }
        } catch (err) {
            setError(err.message || "Failed to load documents. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (event) => {
        const file = event.target.files && event.target.files[0];
        if (file) {
            // Validate file type
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (!allowedTypes.includes(file.type)) {
                setError("Please select a valid file type (PDF, DOC, or DOCX)");
                return;
            }
            
            // Validate file size (10MB max)
            if (file.size > 10 * 1024 * 1024) {
                setError("File size must be less than 10MB");
                return;
            }
            
            setSelectedFile(file);
            setError("");
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        
        setUploading(true);
        setError("");
        setSuccess("");
        
        try {
            const result = await documentsAPI.uploadDocument(selectedFile, selectedDocumentType);
            setSuccess(`${selectedDocumentType} document uploaded successfully!`);
            setSelectedFile(null);
            setSelectedDocumentType('MOA/MOU');
            
            // Reset file input
            const fileInput = document.getElementById("document-file");
            if (fileInput) fileInput.value = "";
            
            // Refresh the list
            await fetchDocuments();
            
        } catch (err) {
            setError(err.message || "Failed to upload document. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleReupload = async (id) => {
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = ".pdf,.doc,.docx";
        fileInput.onchange = async (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                setUploading(true);
                setError("");
                
                try {
                    await documentsAPI.uploadDocument(file, selectedDocumentType);
                    setSuccess("Document re-uploaded successfully!");
                    await fetchDocuments();
                } catch (err) {
                    setError(err.message || "Failed to re-upload document.");
                } finally {
                    setUploading(false);
                }
            }
        };
        fileInput.click();
    };

    const handleRefresh = () => {
        fetchDocuments();
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "approved":
                return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
            case "needs_revision":
                return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Needs Revision</Badge>;
            case "pending":
                return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Pending Review</Badge>;
            case "rejected":
                return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <div className="flex h-screen flex-col">
            <Header />
            <div className="flex flex-1">
                <Sidebar />
                <div className="container mx-auto p-6 space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <FileText className="h-8 w-8 text-blue-600" />
                            <div>
                                <h1 className="text-3xl font-bold">Document Submissions</h1>
                                <p className="text-muted-foreground">Upload and manage partnership documents</p>
                            </div>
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
                        <Alert className="border-red-200 bg-red-50">
                            <AlertCircle className="h-4 w-4 text-red-600" />
                            <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </Alert>
                    )}

                    {/* Success Message */}
                    {success && (
                        <Alert className="border-green-200 bg-green-50">
                            <FileText className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-700">{success}</AlertDescription>
                        </Alert>
                    )}

                    {/* Last Updated Info */}
                    {lastUpdated && (
                        <div className="text-sm text-gray-500">
                            Last updated: {lastUpdated}
                        </div>
                    )}

                    {/* Upload Section */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="h-5 w-5" />
                                Upload New Document
                            </CardTitle>
                            <CardDescription>
                                Upload partnership documents for Super Admin review. Accepted formats: PDF, DOC, DOCX
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="document-type">Document Type</Label>
                                <Select value={selectedDocumentType} onValueChange={setSelectedDocumentType}>
                                    <SelectTrigger>
                                        <SelectValue placeholder= "Select document type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DOCUMENT_TYPES.map((type) => (
                                            <SelectItem key={type.value} value={type.value}>
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="document-file">Select Document</Label>
                                <Input
                                    id="document-file"
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleFileSelect}
                                    className="cursor-pointer"
                                />
                            </div>
                            {selectedFile && (
                                <Alert>
                                    <FileText className="h-4 w-4" />
                                    <AlertDescription>
                                        Selected file: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                                        <br />
                                        Document type: <strong>{selectedDocumentType}</strong>
                                    </AlertDescription>
                                </Alert>
                            )}
                            <Button 
                                onClick={handleUpload} 
                                disabled={!selectedFile || uploading} 
                                className="bg-indigo-900 text-white w-full sm:w-auto"
                            >
                                {uploading ? (
                                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <Upload className="h-4 w-4 mr-2" />
                                )}
                                {uploading ? "Uploading..." : "Upload Document"}
                            </Button>
                        </CardContent>
                    </Card>
                    {/* Submissions Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Document Submissions</CardTitle>
                            <CardDescription>Track the status of your submitted documents</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Document Type</TableHead>
                                            <TableHead>Document Name</TableHead>
                                            <TableHead>Upload Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loading ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-8">
                                                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                                                    <p className="text-muted-foreground">Loading documents...</p>
                                                </TableCell>
                                            </TableRow>
                                        ) : submissions.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                    <p>No document submissions yet</p>
                                                    <p className="text-sm">Upload your first document above</p>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            submissions.map((submission) => (
                                                <TableRow key={submission.id}>
                                                    <TableCell>
                                                        <Badge variant="outline">{submission.document_type || 'MOA/MOU'}</Badge>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="h-4 w-4 text-blue-600" />
                                                            <span className="truncate max-w-[200px]" title={submission.original_name}>
                                                                {submission.original_name}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <Calendar className="h-4 w-4" />
                                                            {new Date(submission.upload_date).toLocaleDateString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{getStatusBadge(submission.status)}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Dialog>
                                                            <DialogTrigger asChild>
                                                                <Button variant="outline" size="sm">
                                                                    <Eye className="h-4 w-4 mr-1" />
                                                                    View
                                                                </Button>
                                                            </DialogTrigger>
                                                            <DialogContent className="bg-white max-w-2xl">
                                                                <DialogHeader>
                                                                    <DialogTitle>Document Details</DialogTitle>
                                                                    <DialogDescription>Document information and feedback</DialogDescription>
                                                                </DialogHeader>
                                                                <div className="space-y-4">
                                                                    <div className="grid grid-cols-2 gap-4">
                                                                        <div>
                                                                            <Label className="text-sm font-medium">Document Type</Label>
                                                                            <p className="text-sm text-muted-foreground">{submission.document_type || 'MOA/MOU'}</p>
                                                                        </div>
                                                                        <div>
                                                                            <Label className="text-sm font-medium">File Name</Label>
                                                                            <p className="text-sm text-muted-foreground">{submission.original_name}</p>
                                                                        </div>
                                                                        <div>
                                                                            <Label className="text-sm font-medium">Upload Date</Label>
                                                                            <p className="text-sm text-muted-foreground">
                                                                                {new Date(submission.upload_date).toLocaleDateString()}
                                                                            </p>
                                                                        </div>
                                                                        <div>
                                                                            <Label className="text-sm font-medium">File Size</Label>
                                                                            <p className="text-sm text-muted-foreground">{submission.file_size}</p>
                                                                        </div>
                                                                        <div>
                                                                            <Label className="text-sm font-medium">Status</Label>
                                                                            <div className="mt-1">{getStatusBadge(submission.status)}</div>
                                                                        </div>
                                                                        {submission.partner && (
                                                                            <div>
                                                                                <Label className="text-sm font-medium">Submitted By</Label>
                                                                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                                                                    <User className="h-3 w-3" />
                                                                                    {submission.partner.name || submission.partner.email}
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                        {submission.reviewer && (
                                                                            <div>
                                                                                <Label className="text-sm font-medium">Reviewed By</Label>
                                                                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                                                                    <User className="h-3 w-3" />
                                                                                    {submission.reviewer.name || submission.reviewer.email}
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    {submission.feedback && (
                                                                        <div>
                                                                            <Label className="text-sm font-medium">Admin Feedback</Label>
                                                                            <Textarea value={submission.feedback} readOnly className="mt-2 min-h-[100px]" />
                                                                        </div>
                                                                    )}
                                                                    {submission.file_url && (
                                                                        <div>
                                                                            <Label className="text-sm font-medium">Download Document</Label>
                                                                            <Button 
                                                                                variant="outline" 
                                                                                size="sm" 
                                                                                onClick={() => window.open(submission.file_url, '_blank')}
                                                                                className="mt-2"
                                                                            >
                                                                                <Download className="h-4 w-4 mr-2" />
                                                                                Download Document
                                                                            </Button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </DialogContent>
                                                        </Dialog>
                                                        {submission.status === "needs_revision" && (
                                                            <Button variant="outline" size="sm" onClick={() => handleReupload(submission.id)}>
                                                                <RotateCcw className="h-4 w-4 mr-1" />
                                                                Re-upload
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
