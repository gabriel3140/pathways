"use client";

import React, { useState, useEffect, useCallback } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    FileText, 
    Eye, 
    Download, 
    Calendar, 
    User, 
    RefreshCw, 
    AlertCircle, 
    CheckCircle,
    Clock,
    Filter,
    Search,
    Plus,
    Upload,
    Building2,
    Handshake,
    FileCheck,
    Edit,
    Trash2,
    MoreHorizontal
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

/* ===================== API Configuration ===================== */
import { getApiBase } from "@/lib/apiBase";
const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

// Ensure JSON (helps avoid "Unexpected token '<'" from HTML error pages)
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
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
const repositoryAPI = {
  getDocuments: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const url = `${API_BASE}/api/moa-documents${queryParams ? `?${queryParams}` : ''}`;
    const d = await fetchJSON(url);
    return { success: true, data: d.data || [] };
  },
  updateDocumentStatus: async (id, status, feedback = '') => {
    const d = await fetchJSON(`${API_BASE}/api/moa-documents/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status, feedback }),
    });
    return { success: true, data: d };
  },
  getStatistics: async () => {
    const d = await fetchJSON(`${API_BASE}/api/moa-documents/statistics`);
    return { success: true, data: d.data || {} };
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
};

// Document types available for upload
const DOCUMENT_TYPES = [
  { value: 'MOA/MOU', label: 'MOA/MOU' },
  { value: 'Partner Brief', label: 'Partner Brief' },
  { value: 'Endorsement Form', label: 'Endorsement Form' },
  { value: 'Confirmation of Activity', label: 'Confirmation of Activity' },
  { value: 'Other', label: 'Other' },
];

// Mock partnership details data (based on the image)
const PARTNERSHIP_DETAILS = [
  {
    id: 1,
    number: 1,
    corporateName: "Abundio Torre Memorial Elementary School",
    initials: "Abundio",
    description: "A public elementary school",
    partnershipCategory: "Project-Based Learning",
    industryType: "Education",
    effectivityPeriod: "2 years",
    dateSigned: "2024, April 30",
    expiryDate: "2026, April 29",
    status: "Active Notarized MOA",
    nextRenewal: "2026, April 29",
    hardCopyStatus: "In File",
    documents: [],
    documents: []
  },
  {
    id: 2,
    number: 2,
    corporateName: "AIT Extension",
    initials: "AITE",
    description: "The professional development center of Asian Institute of Technology in Thailand",
    partnershipCategory: "Academic Partners",
    industryType: "Training/Education",
    effectivityPeriod: "NA",
    dateSigned: "2024, Oct 9",
    expiryDate: "NA",
    status: "LOI",
    nextRenewal: "NA",
    hardCopyStatus: "In File",
    documents: [],
    documents: []
  },
  {
    id: 3,
    number: 3,
    corporateName: "AIT Extension",
    initials: "AITE",
    description: "The professional development center of Asian Institute of Technology in Thailand",
    partnershipCategory: "Academic Partners",
    industryType: "Training/Education",
    effectivityPeriod: "NA",
    dateSigned: "2024, Oct 9",
    expiryDate: "NA",
    status: "MOA",
    nextRenewal: "NA",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 4,
    number: 4,
    corporateName: "AIT Extension",
    initials: "AITE",
    description: "The professional development center of Asian Institute of Technology in Thailand",
    partnershipCategory: "Academic Partners",
    industryType: "Training/Education",
    effectivityPeriod: "NA",
    dateSigned: "2024, Oct 9",
    expiryDate: "NA",
    status: "Renewed 22 June 2024",
    nextRenewal: "2024, Oct 26",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 5,
    number: 5,
    corporateName: "AIT Extension",
    initials: "AITE",
    description: "The professional development center of Asian Institute of Technology in Thailand",
    partnershipCategory: "Academic Partners",
    industryType: "Training/Education",
    effectivityPeriod: "NA",
    dateSigned: "2024, Oct 9",
    expiryDate: "NA",
    status: "Active Notarized MOA",
    nextRenewal: "2024, Nov 14",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 6,
    number: 6,
    corporateName: "Audentes",
    initials: "Audentes",
    description: "Technology partner of schools and universities",
    partnershipCategory: "International Competency Assessment Partners",
    industryType: "Technologies",
    effectivityPeriod: "1 year",
    dateSigned: "2023, May 08",
    expiryDate: "2024, May 07",
    status: "Active Notarized MOA",
    nextRenewal: "2029, Feb 27",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 7,
    number: 7,
    corporateName: "Audentes",
    initials: "Audentes",
    description: "Technology partner of schools and universities",
    partnershipCategory: "International Competency Assessment Partners",
    industryType: "Technologies",
    effectivityPeriod: "1 year",
    dateSigned: "2023, May 08",
    expiryDate: "2024, May 07",
    status: "LOU",
    nextRenewal: "2025, June 04",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 8,
    number: 8,
    corporateName: "Audentes",
    initials: "Audentes",
    description: "Technology partner of schools and universities",
    partnershipCategory: "International Competency Assessment Partners",
    industryType: "Technologies",
    effectivityPeriod: "1 year",
    dateSigned: "2023, May 08",
    expiryDate: "2024, May 07",
    status: "Active Notarized MOA",
    nextRenewal: "2026, Feb 28",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 9,
    number: 9,
    corporateName: "Audentes",
    initials: "Audentes",
    description: "Technology partner of schools and universities",
    partnershipCategory: "International Competency Assessment Partners",
    industryType: "Technologies",
    effectivityPeriod: "1 year",
    dateSigned: "2023, May 08",
    expiryDate: "2024, May 07",
    status: "Active Notarized MOA",
    nextRenewal: "2025, July 01",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 10,
    number: 10,
    corporateName: "Audentes",
    initials: "Audentes",
    description: "Technology partner of schools and universities",
    partnershipCategory: "International Competency Assessment Partners",
    industryType: "Technologies",
    effectivityPeriod: "1 year",
    dateSigned: "2023, May 08",
    expiryDate: "2024, May 07",
    status: "Active Notarized MOA",
    nextRenewal: "2024, July 22",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 11,
    number: 11,
    corporateName: "Audentes",
    initials: "Audentes",
    description: "Technology partner of schools and universities",
    partnershipCategory: "International Competency Assessment Partners",
    industryType: "Technologies",
    effectivityPeriod: "1 year",
    dateSigned: "2023, May 08",
    expiryDate: "2024, May 07",
    status: "Active Notarized MOA",
    nextRenewal: "2028, Dec 8",
    hardCopyStatus: "In File",
    documents: []
  },
  {
    id: 12,
    number: 12,
    corporateName: "Silver Peak Group of Companies",
    initials: "SPGC",
    description: "Food business operating chains of restaurants",
    partnershipCategory: "Curriculum Enhancement Industry Partners",
    industryType: "Food",
    effectivityPeriod: "5 years",
    dateSigned: "2023, Dec 08",
    expiryDate: "2028, Dec 08",
    status: "Active Notarized MOA",
    nextRenewal: "2028, Dec 8",
    hardCopyStatus: "In File",
    documents: []
  }
];

export default function RepositoryPage() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [lastUpdated, setLastUpdated] = useState(null);
    
    // Filter states
    const [statusFilter, setStatusFilter] = useState("all");
    const [documentTypeFilter, setDocumentTypeFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    
    // Review dialog states
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [reviewStatus, setReviewStatus] = useState("");
    const [reviewFeedback, setReviewFeedback] = useState("");
    const [showReviewDialog, setShowReviewDialog] = useState(false);
    
    // Upload dialog states
    const [showUploadDialog, setShowUploadDialog] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedDocumentType, setSelectedDocumentType] = useState('MOA/MOU');
    const [uploading, setUploading] = useState(false);
    
    // Partnership details states
    const [partnershipDetails, setPartnershipDetails] = useState(PARTNERSHIP_DETAILS);
    const [partnershipSearchTerm, setPartnershipSearchTerm] = useState("");
    
    // Add Partner dialog states
    const [showAddPartnerDialog, setShowAddPartnerDialog] = useState(false);
    const [newPartner, setNewPartner] = useState({
        corporateName: "",
        initials: "",
        description: "",
        partnershipCategory: "",
        industryType: "",
        effectivityPeriod: "",
        dateSigned: "",
        expiryDate: "",
        status: "Active Notarized MOA",
        nextRenewal: "",
        hardCopyStatus: "In File",
        email: "",
        documents: []
    });
    const [addingPartner, setAddingPartner] = useState(false);
    
    // Edit Partner dialog states
    const [showEditPartnerDialog, setShowEditPartnerDialog] = useState(false);
    const [editingPartner, setEditingPartner] = useState(null);
    const [editPartner, setEditPartner] = useState({
        corporateName: "",
        initials: "",
        description: "",
        partnershipCategory: "",
        industryType: "",
        effectivityPeriod: "",
        dateSigned: "",
        expiryDate: "",
        status: "Active Notarized MOA",
        nextRenewal: "",
        hardCopyStatus: "In File",
        email: "",
        documents: []
    });
    const [updatingPartner, setUpdatingPartner] = useState(false);
    
    // Delete Partner dialog states
    const [showDeletePartnerDialog, setShowDeletePartnerDialog] = useState(false);
    const [deletingPartner, setDeletingPartner] = useState(null);
    const [deletingPartnerLoading, setDeletingPartnerLoading] = useState(false);
    
    // Document upload states for partners
    const [showDocumentUploadDialog, setShowDocumentUploadDialog] = useState(false);
    const [uploadingPartner, setUploadingPartner] = useState(null);
    const [partnerDocumentFile, setPartnerDocumentFile] = useState(null);
    const [uploadingPartnerDocument, setUploadingPartnerDocument] = useState(false);
    const [showDocumentManagerDialog, setShowDocumentManagerDialog] = useState(false);
    const [managingPartner, setManagingPartner] = useState(null);
    

    // Load documents on mount
    useEffect(() => {
        fetchDocuments();
    }, []);

    // Load partnership details from localStorage on mount
    useEffect(() => {
        const savedPartnershipDetails = localStorage.getItem('partnershipDetails');
        if (savedPartnershipDetails) {
            try {
                const parsedDetails = JSON.parse(savedPartnershipDetails);
                
                // Renumber all partners sequentially when loading from localStorage
                const renumberedDetails = parsedDetails.map((partner, index) => ({
                    ...partner,
                    number: index + 1
                }));
                
                setPartnershipDetails(renumberedDetails);
                
                // Save the renumbered data back to localStorage
                localStorage.setItem('partnershipDetails', JSON.stringify(renumberedDetails));
            } catch (error) {
                console.error('Error loading partnership details from localStorage:', error);
            }
        }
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

    // Refetch data when filters change
    useEffect(() => {
        fetchDocuments();
    }, [statusFilter, documentTypeFilter, searchTerm]);

    const fetchDocuments = async () => {
        setLoading(true);
        setError("");
        try {
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter;
            if (documentTypeFilter !== 'all') params.document_type = documentTypeFilter;
            if (searchTerm) params.search = searchTerm;
            
            const result = await repositoryAPI.getDocuments(params);
            if (result.success) {
                setDocuments(result.data || []);
                setLastUpdated(new Date().toLocaleTimeString());
            }
        } catch (err) {
            console.error('Error fetching documents:', err);
            setError(err.message || "Failed to load documents. Please check your connection and try again.");
            // Set empty array as fallback
            setDocuments([]);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        fetchDocuments();
    };

    const handleReviewDocument = (document) => {
        setSelectedDocument(document);
        setReviewStatus(document.status);
        setReviewFeedback(document.feedback || "");
        setShowReviewDialog(true);
    };

    const handleSubmitReview = async () => {
        if (!selectedDocument || !reviewStatus) return;
        
        setUpdating(true);
        setError("");
        
        try {
            await repositoryAPI.updateDocumentStatus(selectedDocument.id, reviewStatus, reviewFeedback);
            setSuccess("Document review submitted successfully!");
            setShowReviewDialog(false);
            await fetchDocuments();
        } catch (err) {
            setError(err.message || "Failed to submit review. Please try again.");
        } finally {
            setUpdating(false);
        }
    };

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (!allowedTypes.includes(file.type)) {
                setError("Please select a PDF, DOC, or DOCX file.");
                return;
            }
            
            // Validate file size (10MB max)
            const maxSize = 10 * 1024 * 1024; // 10MB in bytes
            if (file.size > maxSize) {
                setError("File size must be less than 10MB.");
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
        
        try {
            await repositoryAPI.uploadDocument(selectedFile, selectedDocumentType);
            setSuccess(`${selectedDocumentType} document uploaded successfully!`);
            setShowUploadDialog(false);
            setSelectedFile(null);
            setSelectedDocumentType('MOA/MOU');
            await fetchDocuments();
        } catch (err) {
            setError(err.message || "Failed to upload document. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleCloseUploadDialog = () => {
        setShowUploadDialog(false);
        setSelectedFile(null);
        setSelectedDocumentType('MOA/MOU');
        setError("");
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

    const getStatusIcon = (status) => {
        switch (status) {
            case "approved":
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            case "needs_revision":
                return <AlertCircle className="h-4 w-4 text-yellow-600" />;
            case "pending":
                return <Clock className="h-4 w-4 text-blue-600" />;
            case "rejected":
                return <AlertCircle className="h-4 w-4 text-red-600" />;
            default:
                return <FileText className="h-4 w-4 text-gray-600" />;
        }
    };

    // Partnership details helper functions
    const getPartnershipStatusBadge = (status) => {
        const statusConfig = {
            "Active Notarized MOA": { variant: "default", className: "bg-green-100 text-green-800" },
            "LOI": { variant: "secondary", className: "bg-blue-100 text-blue-800" },
            "MOA": { variant: "secondary", className: "bg-blue-100 text-blue-800" },
            "Renewed 22 June 2024": { variant: "default", className: "bg-yellow-100 text-yellow-800" },
            "LOU": { variant: "outline", className: "bg-gray-100 text-gray-800" }
        };
        
        const config = statusConfig[status] || { variant: "default", className: "bg-gray-100 text-gray-800" };
        
        return (
            <Badge variant={config.variant} className={config.className}>
                {status}
            </Badge>
        );
    };

    const getPartnershipStatusIcon = (status) => {
        if (status.includes("Active")) return <CheckCircle className="h-4 w-4 text-green-600" />;
        if (status.includes("Renewed")) return <RefreshCw className="h-4 w-4 text-yellow-600" />;
        if (status === "LOI" || status === "MOA") return <FileText className="h-4 w-4 text-blue-600" />;
        if (status === "LOU") return <FileCheck className="h-4 w-4 text-gray-600" />;
        return <Clock className="h-4 w-4 text-gray-600" />;
    };

    // Expiration notification functions
    const isPartnerExpiringSoon = (expiryDate) => {
        if (!expiryDate || expiryDate === "NA") return false;
        
        try {
            // Parse date formats like "2026, April 29" or "2026, Apr 29"
            const dateStr = expiryDate.trim();
            const currentDate = new Date();
            const twoMonthsFromNow = new Date();
            twoMonthsFromNow.setMonth(twoMonthsFromNow.getMonth() + 2);
            
            // Try to parse the date
            const expiryDateObj = parseCustomDate(dateStr);
            if (!expiryDateObj) return false;
            
            // Check if expiry date is within 2 months from now
            return expiryDateObj <= twoMonthsFromNow && expiryDateObj >= currentDate;
        } catch (error) {
            console.error('Error checking expiration:', error);
            return false;
        }
    };

    const parseCustomDate = (dateStr) => {
        // Handle various date formats
        if (!dateStr || dateStr === "NA") return null;
        
        try {
            // Format: "2026, April 29" or "2026, Apr 29"
            const parts = dateStr.split(',');
            if (parts.length === 2) {
                const year = parseInt(parts[0].trim());
                const monthDay = parts[1].trim();
                
                // Split month and day
                const monthDayParts = monthDay.split(' ');
                if (monthDayParts.length === 2) {
                    const monthName = monthDayParts[0].trim();
                    const day = parseInt(monthDayParts[1].trim());
                    
                    const monthMap = {
                        'January': 0, 'February': 1, 'March': 2, 'April': 3,
                        'May': 4, 'June': 5, 'July': 6, 'August': 7,
                        'September': 8, 'October': 9, 'November': 10, 'December': 11,
                        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3,
                        'May': 4, 'Jun': 5, 'Jul': 6, 'Aug': 7,
                        'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
                    };
                    
                    const month = monthMap[monthName];
                    if (month !== undefined && !isNaN(day) && !isNaN(year)) {
                        return new Date(year, month, day);
                    }
                }
            }
            
            // Try standard date parsing as fallback
            const parsed = new Date(dateStr);
            if (!isNaN(parsed.getTime())) {
                return parsed;
            }
        } catch (error) {
            console.error('Error parsing date:', error);
        }
        
        return null;
    };

    const getExpirationStatusBadge = (expiryDate) => {
        if (!expiryDate || expiryDate === "NA") {
            return <Badge className="bg-gray-100 text-gray-800">No Expiry</Badge>;
        }
        
        const expiryDateObj = parseCustomDate(expiryDate);
        if (!expiryDateObj) {
            return <Badge className="bg-gray-100 text-gray-800">Invalid Date</Badge>;
        }
        
        const currentDate = new Date();
        const daysUntilExpiry = Math.ceil((expiryDateObj - currentDate) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry < 0) {
            return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
        } else if (daysUntilExpiry <= 60) {
            return <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Expiring Soon ({daysUntilExpiry} days)
            </Badge>;
        } else {
            return <Badge className="bg-green-100 text-green-800">Active</Badge>;
        }
    };

    const getExpiringPartnersCount = () => {
        return partnershipDetails.filter(partner => isPartnerExpiringSoon(partner.expiryDate)).length;
    };

    // Debug function to test notification system
    const testExpirationNotification = (partnerId) => {
        const partner = partnershipDetails.find(p => p.id === partnerId);
        if (!partner) {
            console.error('Partner not found');
            return;
        }

        console.log('=== TESTING EXPIRATION NOTIFICATION ===');
        console.log('Partner:', partner.corporateName);
        console.log('Email:', partner.email || 'NO EMAIL SET');
        console.log('Expiry Date:', partner.expiryDate);
        
        const expiryDateObj = parseCustomDate(partner.expiryDate);
        console.log('Parsed Date:', expiryDateObj);
        
        const currentDate = new Date();
        const twoMonthsFromNow = new Date();
        twoMonthsFromNow.setMonth(twoMonthsFromNow.getMonth() + 2);
        
        console.log('Current Date:', currentDate);
        console.log('Two Months From Now:', twoMonthsFromNow);
        
        const isExpiringSoon = isPartnerExpiringSoon(partner.expiryDate);
        console.log('Is Expiring Soon:', isExpiringSoon);
        
        if (expiryDateObj) {
            const daysUntilExpiry = Math.ceil((expiryDateObj - currentDate) / (1000 * 60 * 60 * 24));
            console.log('Days Until Expiry:', daysUntilExpiry);
        }
        
        console.log('========================================');
        
        if (!partner.email) {
            alert('ERROR: No email address set for this partner!');
        } else if (!isExpiringSoon) {
            alert(`This partner is NOT expiring within 2 months. The expiry date is more than 60 days away.`);
        } else {
            alert('This partner should receive notifications. Check console and backend logs for email sending status.');
        }
    };

    // Send expiration notification email to partner
    const sendExpirationNotification = async (partner) => {
        if (!partner.email) {
            console.log(`No email set for partner: ${partner.corporateName}`);
            return;
        }

        try {
            const expiryDateObj = parseCustomDate(partner.expiryDate);
            if (!expiryDateObj) {
                console.error('Could not parse expiry date:', partner.expiryDate);
                return;
            }

            const daysUntilExpiry = Math.ceil((expiryDateObj - new Date()) / (1000 * 60 * 60 * 24));
            
            const emailData = {
                to: partner.email,
                subject: `Partnership Expiration Reminder - ${partner.corporateName}`,
                partnerName: partner.corporateName,
                expiryDate: partner.expiryDate,
                daysUntilExpiry: daysUntilExpiry,
                corporateName: partner.corporateName,
                initials: partner.initials,
                partnershipCategory: partner.partnershipCategory,
                description: partner.description
            };

            console.log('=== SENDING EXPIRATION NOTIFICATION ===');
            console.log('Email Data:', emailData);
            console.log('API Endpoint:', `${API_BASE}/api/send-expiration-notification`);
            
            const response = await fetch(`${API_BASE}/api/send-expiration-notification`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(emailData)
            });

            const responseData = await response.json();
            console.log('Response Status:', response.status);
            console.log('Response Data:', responseData);

            if (response.ok) {
                console.log(`✓ Expiration notification sent successfully to ${partner.email}`);
            } else {
                console.error('✗ Failed to send expiration notification:', responseData);
            }
            console.log('=======================================');
        } catch (error) {
            console.error('✗ Error sending expiration notification:', error);
            console.error('Error details:', error.message, error.stack);
        }
    };

    // Send welcome email to newly added partner
    const sendPartnerWelcomeEmail = async (partner) => {
        if (!partner.email) {
            console.log(`No email set for partner: ${partner.corporateName}`);
            return;
        }

        try {
            const emailData = {
                to: partner.email,
                subject: `Welcome to NU Pathways Partnership Program - ${partner.corporateName}`,
                partnerName: partner.corporateName,
                corporateName: partner.corporateName,
                initials: partner.initials,
                partnershipCategory: partner.partnershipCategory,
                industryType: partner.industryType,
                description: partner.description,
                effectivityPeriod: partner.effectivityPeriod,
                dateSigned: partner.dateSigned,
                expiryDate: partner.expiryDate,
                status: partner.status
            };

            console.log('=== SENDING PARTNER WELCOME EMAIL ===');
            console.log('Email Data:', emailData);
            console.log('API Endpoint:', `${API_BASE}/api/send-partner-welcome`);
            
            const response = await fetch(`${API_BASE}/api/send-partner-welcome`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(emailData)
            });

            // Check if response is JSON or HTML
            const contentType = response.headers.get('content-type');
            let responseData;
            
            if (contentType && contentType.includes('application/json')) {
                responseData = await response.json();
            } else {
                // If not JSON, it's probably an HTML error page
                const textResponse = await response.text();
                responseData = { message: `Server error: ${response.status} ${response.statusText}` };
                console.warn('Received HTML response instead of JSON:', textResponse.substring(0, 200));
            }

            console.log('Response Status:', response.status);
            console.log('Response Data:', responseData);

            if (response.ok) {
                console.log(`✓ Welcome email sent successfully to ${partner.email}`);
                // Show success message for email
                setSuccess(prev => prev ? `${prev} Welcome email sent to ${partner.email}.` : `Welcome email sent to ${partner.email}.`);
                setTimeout(() => setSuccess(""), 3000);
            } else {
                console.warn(`⚠ Welcome email endpoint not available (${response.status}). Email functionality needs backend implementation.`);
                console.log('This is expected if the backend endpoint /api/send-partner-welcome has not been implemented yet.');
            }
            console.log('====================================');
        } catch (error) {
            console.warn('⚠ Welcome email could not be sent (endpoint not available):', error.message);
            console.log('This is expected if the backend endpoint /api/send-partner-welcome has not been implemented yet.');
            console.log('====================================');
        }
    };

    // Call this function periodically (e.g., daily or on page load)
    useEffect(() => {
        let isMounted = true;
        let lastCheckTime = null;
        
        // Function to check and send notifications for expiring partners
        const checkAndSendExpirationNotifications = async () => {
            try {
                // Get last check time from localStorage
                const storedLastCheck = localStorage.getItem('lastExpirationCheck');
                const now = Date.now();
                
                // Only run if it's been at least 23 hours since last check (to avoid too frequent checks)
                if (storedLastCheck && (now - parseInt(storedLastCheck)) < 23 * 60 * 60 * 1000) {
                    console.log('Skipping expiration check - checked recently');
                    return;
                }
                
                // Filter for expiring partners
                const expiringPartners = partnershipDetails.filter(partner => 
                    isPartnerExpiringSoon(partner.expiryDate) && partner.email
                );

                if (expiringPartners.length === 0) {
                    console.log('No partners expiring within 2 months');
                    // Update last check time even if no partners expiring
                    localStorage.setItem('lastExpirationCheck', now.toString());
                    return;
                }

                console.log(`Found ${expiringPartners.length} partners expiring within 2 months`);

                // Send notifications
                for (const partner of expiringPartners) {
                    try {
                        console.log(`Processing partner: ${partner.corporateName} (Email: ${partner.email || 'NO EMAIL'})`);
                        
                        // Check if we've already notified this partner recently
                        const partnerKey = `notification_sent_${partner.id}`;
                        const lastNotification = localStorage.getItem(partnerKey);
                        
                        // Only send if we haven't notified in the last 7 days
                        if (lastNotification && (now - parseInt(lastNotification)) < 7 * 24 * 60 * 60 * 1000) {
                            console.log(`Skipping notification for ${partner.corporateName} - notified recently`);
                            continue;
                        }
                        
                        console.log(`Sending notification to ${partner.email}...`);
                        await sendExpirationNotification(partner);
                        console.log(`✓ Notification sent successfully to ${partner.email}`);
                        
                        // Store that we sent a notification to this partner
                        localStorage.setItem(partnerKey, now.toString());
                        
                        // Add a small delay between emails to avoid overwhelming the server
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    } catch (error) {
                        console.error(`Failed to send notification to ${partner.email}:`, error);
                    }
                }
                
                // Update last check time
                localStorage.setItem('lastExpirationCheck', now.toString());
            } catch (error) {
                console.error('Error checking expiration notifications:', error);
            }
        };
        
        // Initial check on mount (runs once when component loads)
        const runInitialCheck = async () => {
            if (isMounted) {
                console.log('Running initial expiration check on page load...');
                await checkAndSendExpirationNotifications();
            }
        };
        
        runInitialCheck();
        
        // Set up daily check (runs every 24 hours)
        const interval = setInterval(() => {
            if (isMounted) {
                console.log('Running daily expiration check...');
                checkAndSendExpirationNotifications();
            }
        }, 24 * 60 * 60 * 1000); // 24 hours

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [partnershipDetails]); // Run when partnershipDetails changes

    // Filter partnership details
    const filteredPartnershipDetails = partnershipDetails.filter(partner => {
        const matchesSearch = !partnershipSearchTerm || 
            partner.corporateName.toLowerCase().includes(partnershipSearchTerm.toLowerCase()) ||
            partner.initials.toLowerCase().includes(partnershipSearchTerm.toLowerCase()) ||
            partner.description.toLowerCase().includes(partnershipSearchTerm.toLowerCase());
        
        return matchesSearch;
    });


    // Add Partner functions
    const handleAddPartner = async () => {
        if (!newPartner.corporateName || !newPartner.initials || !newPartner.description) {
            setError("Please fill in all required fields (Corporate Name, Initials, Description)");
            return;
        }

        if (!newPartner.email) {
            setError("Please provide an email address for the partner");
            return;
        }

        setAddingPartner(true);
        try {
            // Generate new partner ID and number
            const newId = Math.max(...partnershipDetails.map(p => p.id)) + 1;
            const newNumber = Math.max(...partnershipDetails.map(p => p.number)) + 1;

            const partnerToAdd = {
                id: newId,
                number: newNumber,
                ...newPartner,
                // Auto-generate initials if not provided
                initials: newPartner.initials || newPartner.corporateName.split(' ').map(word => word[0]).join('').toUpperCase()
            };

            // Add to local state
            const updatedPartnershipDetails = [partnerToAdd, ...partnershipDetails];
            setPartnershipDetails(updatedPartnershipDetails);
            
            // Save to localStorage for persistence
            localStorage.setItem('partnershipDetails', JSON.stringify(updatedPartnershipDetails));
            
            // Send welcome email to the partner (don't await to avoid blocking UI)
            sendPartnerWelcomeEmail(partnerToAdd);
            
            // Reset form
            setNewPartner({
                corporateName: "",
                initials: "",
                description: "",
                partnershipCategory: "",
                industryType: "",
                effectivityPeriod: "",
                dateSigned: "",
                expiryDate: "",
                status: "Active Notarized MOA",
                nextRenewal: "",
                hardCopyStatus: "In File",
    documents: []
            });
            
            setShowAddPartnerDialog(false);
            setSuccess(`Partner "${partnerToAdd.corporateName}" has been successfully added to the repository!`);
            
            // Clear success message after 5 seconds
            setTimeout(() => setSuccess(""), 5000);
            
        } catch (error) {
            setError("Failed to add partner. Please try again.");
            console.error("Error adding partner:", error);
        } finally {
            setAddingPartner(false);
        }
    };

    const resetAddPartnerForm = () => {
        setNewPartner({
            corporateName: "",
            initials: "",
            description: "",
            partnershipCategory: "",
            industryType: "",
            effectivityPeriod: "",
            dateSigned: "",
            expiryDate: "",
            status: "Active Notarized MOA",
            nextRenewal: "",
            hardCopyStatus: "In File",
            email: "",
            documents: []
        });
        setError("");
    };

    // Edit Partner functions
    const handleEditPartner = (partner) => {
        setEditingPartner(partner);
        setEditPartner({
            corporateName: partner.corporateName || "",
            initials: partner.initials || "",
            description: partner.description || "",
            partnershipCategory: partner.partnershipCategory || "",
            industryType: partner.industryType || "",
            effectivityPeriod: partner.effectivityPeriod || "",
            dateSigned: partner.dateSigned || "",
            expiryDate: partner.expiryDate || "",
            status: partner.status || "Active Notarized MOA",
            nextRenewal: partner.nextRenewal || "",
            hardCopyStatus: partner.hardCopyStatus || "In File",
            email: partner.email || ""
        });
        setShowEditPartnerDialog(true);
    };

    const handleUpdatePartner = async () => {
        if (!editPartner.corporateName || !editPartner.initials || !editPartner.description) {
            setError("Please fill in all required fields (Corporate Name, Initials, Description)");
            return;
        }

        setUpdatingPartner(true);
        try {
            const updatedPartner = {
                ...editingPartner,
                ...editPartner,
                initials: editPartner.initials.toUpperCase()
            };

            // Update local state
            const updatedPartnershipDetails = partnershipDetails.map(partner => 
                partner.id === editingPartner.id ? updatedPartner : partner
            );
            
            setPartnershipDetails(updatedPartnershipDetails);
            
            // Save to localStorage for persistence
            localStorage.setItem('partnershipDetails', JSON.stringify(updatedPartnershipDetails));
            
            setShowEditPartnerDialog(false);
            setEditingPartner(null);
            setSuccess(`Partner "${updatedPartner.corporateName}" has been successfully updated!`);
            
            setTimeout(() => setSuccess(""), 5000);
            
        } catch (error) {
            setError("Failed to update partner. Please try again.");
            console.error("Error updating partner:", error);
        } finally {
            setUpdatingPartner(false);
        }
    };

    const resetEditPartnerForm = () => {
        setEditPartner({
            corporateName: "",
            initials: "",
            description: "",
            partnershipCategory: "",
            industryType: "",
            effectivityPeriod: "",
            dateSigned: "",
            expiryDate: "",
            status: "Active Notarized MOA",
            nextRenewal: "",
            hardCopyStatus: "In File",
            email: "",
            documents: []
        });
        setEditingPartner(null);
        setError("");
    };

    // Delete Partner functions
    const handleDeletePartner = (partner) => {
        setDeletingPartner(partner);
        setShowDeletePartnerDialog(true);
    };

    const confirmDeletePartner = async () => {
        if (!deletingPartner) return;

        setDeletingPartnerLoading(true);
        try {
            // Update local state - filter out deleted partner
            const filteredPartnershipDetails = partnershipDetails.filter(partner => partner.id !== deletingPartner.id);
            
            // Renumber all remaining partners sequentially
            const updatedPartnershipDetails = filteredPartnershipDetails.map((partner, index) => ({
                ...partner,
                number: index + 1
            }));
            
            setPartnershipDetails(updatedPartnershipDetails);
            
            // Save to localStorage for persistence
            localStorage.setItem('partnershipDetails', JSON.stringify(updatedPartnershipDetails));
            
            setShowDeletePartnerDialog(false);
            setDeletingPartner(null);
            setSuccess(`Partner "${deletingPartner.corporateName}" has been successfully deleted!`);
            
            setTimeout(() => setSuccess(""), 5000);
            
        } catch (error) {
            setError("Failed to delete partner. Please try again.");
            console.error("Error deleting partner:", error);
        } finally {
            setDeletingPartnerLoading(false);
        }
    };

    // Document upload functions for partners
    const handleUploadPartnerDocument = (partner) => {
        setUploadingPartner(partner);
        setShowDocumentUploadDialog(true);
    };

    const handlePartnerFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
            if (!allowedTypes.includes(file.type)) {
                setError("Please select a PDF, DOC, DOCX, JPEG, or PNG file.");
                return;
            }
            
            // Validate file size (10MB max)
            const maxSize = 10 * 1024 * 1024; // 10MB in bytes
            if (file.size > maxSize) {
                setError("File size must be less than 10MB.");
                return;
            }
            
            setPartnerDocumentFile(file);
            setError("");
        }
    };

    const handlePartnerDocumentUpload = async () => {
        if (!partnerDocumentFile || !uploadingPartner) return;
        
        setUploadingPartnerDocument(true);
        setError("");
        
        try {
            // Simulate document upload - in real implementation, this would upload to server
            const documentUrl = URL.createObjectURL(partnerDocumentFile);
            const documentId = Date.now().toString(); // Generate unique ID
            
            const newDocument = {
                id: documentId,
                name: partnerDocumentFile.name,
                url: documentUrl,
                uploadDate: new Date().toISOString(),
                size: partnerDocumentFile.size,
                type: partnerDocumentFile.type
            };
            
            // Update partner with new document
            const updatedPartnershipDetails = partnershipDetails.map(partner => 
                partner.id === uploadingPartner.id 
                    ? { 
                        ...partner, 
                        hardCopyStatus: partner.documents?.length > 0 ? "Multiple Documents" : "Document Uploaded",
                        documents: [...(partner.documents || []), newDocument]
                    }
                    : partner
            );
            
            setPartnershipDetails(updatedPartnershipDetails);
            
            // Save to localStorage for persistence
            localStorage.setItem('partnershipDetails', JSON.stringify(updatedPartnershipDetails));
            
            setShowDocumentUploadDialog(false);
            setUploadingPartner(null);
            setPartnerDocumentFile(null);
            setSuccess(`Document for "${uploadingPartner.corporateName}" has been successfully uploaded!`);
            
            setTimeout(() => setSuccess(""), 5000);
            
        } catch (err) {
            setError("Failed to upload document. Please try again.");
            console.error("Error uploading partner document:", err);
        } finally {
            setUploadingPartnerDocument(false);
        }
    };

    const handleManagePartnerDocuments = (partner) => {
        setManagingPartner(partner);
        setShowDocumentManagerDialog(true);
    };

    const handleDeletePartnerDocument = (partnerId, documentId) => {
        // Update local state
        const updatedPartnershipDetails = partnershipDetails.map(partner => 
            partner.id === partnerId 
                ? { 
                    ...partner, 
                    documents: partner.documents?.filter(doc => doc.id !== documentId) || [],
                    hardCopyStatus: partner.documents?.length <= 1 ? "In File" : "Multiple Documents"
                }
                : partner
        );
        
        setPartnershipDetails(updatedPartnershipDetails);
        
        // Save to localStorage for persistence
        localStorage.setItem('partnershipDetails', JSON.stringify(updatedPartnershipDetails));
        
        setSuccess("Document deleted successfully!");
        setTimeout(() => setSuccess(""), 3000);
    };

    const handleClosePartnerDocumentDialog = () => {
        setShowDocumentUploadDialog(false);
        setUploadingPartner(null);
        setPartnerDocumentFile(null);
        setError("");
    };

    // Partnership category options
    const partnershipCategories = [
        "Project-Based Learning",
        "Academic Partners", 
        "Internship Industry Partners",
        "International Competency Assessment Partners",
        "Curriculum Enhancement Industry Partners",
        "Research Partners",
        "Community Partners"
    ];

    // Industry type options
    const industryTypes = [
        "Education",
        "Training/Education",
        "Technologies",
        "Food",
        "Engineering",
        "Real Estate",
        "Government",
        "Healthcare",
        "Finance",
        "Manufacturing",
        "Retail",
        "Consulting"
    ];

    // Status options
    const statusOptions = [
        "Active Notarized MOA",
        "LOI",
        "MOA", 
        "LOU",
        "Renewed 22 June 2024",
        "Pending Review",
        "Expired"
    ];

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
                                <h1 className="text-3xl font-bold">Partnership Repository</h1>
                                <p className="text-muted-foreground">Comprehensive management system for partnership agreements, Documents, and partner information</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowUploadDialog(true)}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                Add MOA
                            </button>
                            <button
                                onClick={handleRefresh}
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                        </div>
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
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-700">{success}</AlertDescription>
                        </Alert>
                    )}

                    {/* Tabs */}
                    <Tabs defaultValue="moa-documents" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="moa-documents" className="flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                 Documents
                            </TabsTrigger>
                            <TabsTrigger value="partnership-details" className="flex items-center gap-2">
                                <Handshake className="h-4 w-4" />
                                Partnership Details
                            </TabsTrigger>
                        </TabsList>

                        {/* MOA Documents Tab */}
                        <TabsContent value="moa-documents" className="space-y-6">

                    {/* Last Updated Info */}
                    {lastUpdated && (
                        <div className="text-sm text-gray-500">
                            Last updated: {lastUpdated}
                        </div>
                    )}

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Total MOAs</p>
                                        <p className="text-2xl font-bold">
                                            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : documents.length}
                                        </p>
                                    </div>
                                    <FileText className="h-8 w-8 text-muted-foreground" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                                        <p className="text-2xl font-bold text-blue-600">
                                            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : documents.filter(m => m.status === 'pending').length}
                                        </p>
                                    </div>
                                    <Clock className="h-8 w-8 text-blue-600" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Approved</p>
                                        <p className="text-2xl font-bold text-green-600">
                                            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : documents.filter(m => m.status === 'approved').length}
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
                                        <p className="text-sm font-medium text-muted-foreground">Needs Revision</p>
                                        <p className="text-2xl font-bold text-yellow-600">
                                            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : documents.filter(m => m.status === 'needs_revision').length}
                                        </p>
                                    </div>
                                    <AlertCircle className="h-8 w-8 text-yellow-600" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <Label htmlFor="search">Search Documments</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="search"
                                            placeholder="Search by partner name or file name..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>
                                <div className="sm:w-[200px]">
                                    <Label htmlFor="status-filter">Filter by Status</Label>
                                    <Input
                                        id="status-filter"
                                        placeholder="Filter by status..."
                                        value={statusFilter === "all" ? "" : statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value || "all")}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* MOA Documents Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Documents</CardTitle>
                            <CardDescription>Review and manage submitted documents from partners</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Partner</TableHead>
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
                                        ) : documents.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                    <p>No documents found</p>
                                                    <p className="text-sm">Try adjusting your filters</p>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            documents.map((moa) => (
                                                <TableRow key={moa.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-4 w-4 text-gray-600" />
                                                            <span className="font-medium">
                                                                {moa.partner?.name || moa.partner?.email || 'Unknown Partner'}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {getStatusIcon(moa.status)}
                                                            <span className="truncate max-w-[200px]" title={moa.original_name}>
                                                                {moa.original_name}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <Calendar className="h-4 w-4" />
                                                            {new Date(moa.upload_date).toLocaleDateString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{getStatusBadge(moa.status)}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Button 
                                                                variant="outline" 
                                                                size="sm"
                                                                onClick={() => handleReviewMOA(moa)}
                                                            >
                                                                <Eye className="h-4 w-4 mr-1" />
                                                                Review
                                                            </Button>
                                                            {moa.file_url && (
                                                                <Button 
                                                                    variant="outline" 
                                                                    size="sm"
                                                                    onClick={() => window.open(moa.file_url, '_blank')}
                                                                >
                                                                    <Download className="h-4 w-4 mr-1" />
                                                                    Download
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

                    {/* Review Dialog */}
                    <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
                        <DialogContent className="bg-white max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Review Document</DialogTitle>
                                <DialogDescription>Review and update the status of the document</DialogDescription>
                            </DialogHeader>
                            {selectedDocument && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm font-medium">Partner</Label>
                                            <p className="text-sm text-muted-foreground">
                                                {selectedDocument.partner?.name || selectedDocument.partner?.email || 'Unknown Partner'}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Document</Label>
                                            <p className="text-sm text-muted-foreground">{selectedDocument.original_name}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">Upload Date</Label>
                                            <p className="text-sm text-muted-foreground">
                                                {new Date(selectedDocument.upload_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium">File Size</Label>
                                            <p className="text-sm text-muted-foreground">{selectedDocument.file_size}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <Label className="mb-2" htmlFor="review-status">Status</Label>
                                        <Input
                                            id="review-status"
                                            placeholder="e.g., pending, approved, needs_revision, rejected"
                                            value={reviewStatus}
                                            onChange={(e) => setReviewStatus(e.target.value)}
                                            className="bg-white"
                                        />
                                    </div>

                                    <div>
                                        <Label className="mb-2" htmlFor="review-feedback">Feedback (Optional)</Label>
                                        <Textarea
                                            id="review-feedback"
                                            placeholder="Provide feedback for the partner..."
                                            value={reviewFeedback}
                                            onChange={(e) => setReviewFeedback(e.target.value)}
                                            className="min-h-[100px]"
                                        />
                                    </div>

                                    <div className="flex justify-end gap-2">
                                        <Button 
                                            variant="outline" 
                                            onClick={() => setShowReviewDialog(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button 
                                            className="bg-green-600 hover:bg-green-700 text-white"
                                            onClick={handleSubmitReview}
                                            disabled={updating || !reviewStatus}
                                        >
                                            {updating ? (
                                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                            ) : null}
                                            Submit Review
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>

                    {/* Upload MOA Dialog */}
                    <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
                        <DialogContent className="bg-white max-w-md">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Upload className="h-5 w-5" />
                                    Upload Document
                                </DialogTitle>
                                <DialogDescription>
                                    Upload a new Memorandum of Agreement document (PDF, DOC, or DOCX)
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="moa-file">Select File</Label>
                                    <Input
                                        id="moa-file"
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileSelect}
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Supported formats: PDF, DOC, DOCX (Max 10MB)
                                    </p>
                                </div>

                                {selectedFile && (
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-blue-600" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">
                                                    {selectedFile.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-end gap-2">
                                    <Button 
                                        variant="outline" 
                                        onClick={handleCloseUploadDialog}
                                        disabled={uploading}
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        onClick={handleUpload}
                                        disabled={!selectedFile || uploading}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                    >
                                        {uploading ? (
                                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                            <Upload className="h-4 w-4 mr-2" />
                                        )}
                                        {uploading ? 'Uploading...' : 'Upload MOA'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                        </TabsContent>

                        {/* Partnership Details Tab */}
                        <TabsContent value="partnership-details" className="space-y-6">
                            {/* Expiration Alert Notification */}
                            {getExpiringPartnersCount() > 0 && (
                                <Alert className="border-yellow-200 bg-yellow-50">
                                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                                    <AlertDescription className="text-yellow-800">
                                        <strong className="font-semibold">Notification:</strong> There {getExpiringPartnersCount() === 1 ? 'is' : 'are'} <strong>{getExpiringPartnersCount()}</strong> partner{getExpiringPartnersCount() > 1 ? 's' : ''} expiring within the next 2 months. Please review and take necessary action.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Partnership Details Filters */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Filter className="h-5 w-5" />
                                        Filters
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <Label htmlFor="partnership-search">Search Partners</Label>
                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="partnership-search"
                                                    placeholder="Search by name, initials, or description..."
                                                    value={partnershipSearchTerm}
                                                    onChange={(e) => setPartnershipSearchTerm(e.target.value)}
                                                    className="pl-10"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Partnership Details Table */}
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <Building2 className="h-5 w-5" />
                                                Partners Details
                                            </CardTitle>
                                            <CardDescription>Comprehensive overview of all partnership agreements and their status</CardDescription>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button 
                                                onClick={() => {
                                                    // Test notification for first partner
                                                    if (partnershipDetails.length > 0) {
                                                        testExpirationNotification(partnershipDetails[0].id);
                                                    } else {
                                                        alert('No partners available to test');
                                                    }
                                                }}
                                                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
                                                title="Test expiration notification for debugging"
                                            >
                                                <AlertCircle className="h-4 w-4" />
                                                Test Notification
                                            </Button>
                                            <Button 
                                                onClick={() => setShowAddPartnerDialog(true)}
                                                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add Partner
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="bg-blue-600 text-white">
                                                    <TableHead className="text-white">Number</TableHead>
                                                    <TableHead className="text-white">Corporate Name</TableHead>
                                                    <TableHead className="text-white">Initials</TableHead>
                                                    <TableHead className="text-white">Description</TableHead>
                                                    <TableHead className="text-white">Partnership Category</TableHead>
                                                    <TableHead className="text-white">Industry Type</TableHead>
                                                    <TableHead className="text-white">Effectivity Period</TableHead>
                                                    <TableHead className="text-white">Date Signed [DD-MM-YY]</TableHead>
                                                    <TableHead className="text-white">Expiry Date [DD-MM-YY]</TableHead>
                                                    <TableHead className="text-white">Expiration Status</TableHead>
                                                    <TableHead className="text-white">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredPartnershipDetails.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                                                            <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                            <p>No partnership details found</p>
                                                            <p className="text-sm">Try adjusting your filters</p>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    filteredPartnershipDetails.map((partner, index) => (
                                                        <TableRow 
                                                            key={partner.id} 
                                                            className={index % 2 === 0 ? "bg-blue-50" : "bg-yellow-50"}
                                                        >
                                                            <TableCell className="font-medium">{partner.number}</TableCell>
                                                            <TableCell className="font-medium">{partner.corporateName}</TableCell>
                                                            <TableCell>{partner.initials}</TableCell>
                                                            <TableCell className="max-w-xs truncate" title={partner.description}>
                                                                {partner.description}
                                                            </TableCell>
                                                            <TableCell>{partner.partnershipCategory}</TableCell>
                                                            <TableCell>{partner.industryType}</TableCell>
                                                            <TableCell>{partner.effectivityPeriod}</TableCell>
                                                            <TableCell>{partner.dateSigned}</TableCell>
                                                            <TableCell>{partner.expiryDate}</TableCell>
                                                            <TableCell>
                                                                {getExpirationStatusBadge(partner.expiryDate)}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2">
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleEditPartner(partner)}
                                                                        className="h-8 w-8 p-0 hover:bg-blue-50"
                                                                    >
                                                                        <Edit className="h-4 w-4 text-blue-600" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleDeletePartner(partner)}
                                                                        className="h-8 w-8 p-0 hover:bg-red-50"
                                                                    >
                                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                                    </Button>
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

                            {/* Partnership Status Details Table */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileCheck className="h-5 w-5" />
                                        Details
                                    </CardTitle>
                                    <CardDescription>Partnership status and renewal information</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="bg-blue-600 text-white">
                                                    <TableHead className="text-white">Corporate Name</TableHead>
                                                    <TableHead className="text-white">Status of Partnership</TableHead>
                                                    <TableHead className="text-white">Schedule of Next Renewal [DD-MM-YY]</TableHead>
                                                    <TableHead className="text-white">Expiration Status</TableHead>
                                                    <TableHead className="text-white">Hard Copy of Notarized Document</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredPartnershipDetails.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                            <FileCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                            <p>No partnership details found</p>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    filteredPartnershipDetails.map((partner, index) => (
                                                        <TableRow 
                                                            key={partner.id} 
                                                            className={index % 2 === 0 ? "bg-blue-50" : "bg-yellow-50"}
                                                        >
                                                            <TableCell className="font-medium">{partner.corporateName}</TableCell>
                                                            <TableCell>
                                                                {getPartnershipStatusBadge(partner.status)}
                                                            </TableCell>
                                                            <TableCell>{partner.nextRenewal}</TableCell>
                                                            <TableCell>
                                                                {getExpirationStatusBadge(partner.expiryDate)}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm">{partner.hardCopyStatus}</span>
                                                                    <div className="flex items-center gap-1">
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            onClick={() => handleUploadPartnerDocument(partner)}
                                                                            className="h-6 px-2 text-xs"
                                                                        >
                                                                            <Upload className="h-3 w-3 mr-1" />
                                                                            Upload
                                                                        </Button>
                                                                        {(partner.documents?.length || 0) > 0 && (
                                                                            <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                                onClick={() => handleManagePartnerDocuments(partner)}
                                                                                className="h-6 px-2 text-xs"
                                                                            >
                                                                                <FileText className="h-3 w-3 mr-1" />
                                                                                Manage ({partner.documents?.length || 0})
                                                                            </Button>
                                                                        )}
                                                                    </div>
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
                        </TabsContent>
                    </Tabs>

                    {/* Add Partner Dialog */}
                    <Dialog open={showAddPartnerDialog} onOpenChange={(open) => {
                        setShowAddPartnerDialog(open);
                        if (!open) resetAddPartnerForm();
                    }}>
                        <DialogContent className="bg-white max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Plus className="h-5 w-5" />
                                    Add New Partner
                                </DialogTitle>
                                <DialogDescription>
                                    Add a new partnership to the repository. Fill in the required information below.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                {/* Basic Information */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="corporate-name">Corporate Name *</Label>
                                        <Input
                                            id="corporate-name"
                                            value={newPartner.corporateName}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, corporateName: e.target.value }))}
                                            placeholder="e.g., ABC Corporation"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="initials">Initials *</Label>
                                        <Input
                                            id="initials"
                                            value={newPartner.initials}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, initials: e.target.value.toUpperCase() }))}
                                            placeholder="e.g., ABC"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="description">Description *</Label>
                                    <Textarea
                                        id="description"
                                        value={newPartner.description}
                                        onChange={(e) => setNewPartner(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Brief description of the partner organization..."
                                        className="mt-1"
                                        rows={3}
                                    />
                                </div>

                                {/* Partnership Details */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="partnership-category">Partnership Category</Label>
                                        <Input
                                            id="partnership-category"
                                            value={newPartner.partnershipCategory}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, partnershipCategory: e.target.value }))}
                                            placeholder="e.g., Project-Based Learning, Academic Partners, etc."
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="industry-type">Industry Type</Label>
                                        <Input
                                            id="industry-type"
                                            value={newPartner.industryType}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, industryType: e.target.value }))}
                                            placeholder="e.g., Education, Technologies, Food, etc."
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Contract Details */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="effectivity-period">Effectivity Period</Label>
                                        <Input
                                            id="effectivity-period"
                                            value={newPartner.effectivityPeriod}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, effectivityPeriod: e.target.value }))}
                                            placeholder="e.g., 2 years, 5 years"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="date-signed">Date Signed</Label>
                                        <Input
                                            id="date-signed"
                                            value={newPartner.dateSigned}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, dateSigned: e.target.value }))}
                                            placeholder="e.g., 2024, April 30"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="expiry-date">Expiry Date</Label>
                                        <Input
                                            id="expiry-date"
                                            value={newPartner.expiryDate}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, expiryDate: e.target.value }))}
                                            placeholder="e.g., 2026, April 29"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Status and Renewal */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="status">Status</Label>
                                        <Input
                                            id="status"
                                            value={newPartner.status}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, status: e.target.value }))}
                                            placeholder="e.g., Active Notarized MOA, LOI, MOA, LOU, etc."
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="next-renewal">Next Renewal Date</Label>
                                        <Input
                                            id="next-renewal"
                                            value={newPartner.nextRenewal}
                                            onChange={(e) => setNewPartner(prev => ({ ...prev, nextRenewal: e.target.value }))}
                                            placeholder="e.g., 2026, April 29"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="hard-copy-status">Hard Copy Status</Label>
                                    <Input
                                        id="hard-copy-status"
                                        value={newPartner.hardCopyStatus}
                                        onChange={(e) => setNewPartner(prev => ({ ...prev, hardCopyStatus: e.target.value }))}
                                        placeholder="e.g., In File, Pending, Not Available, etc."
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="partner-email">Partner Email Address *</Label>
                                    <Input
                                        id="partner-email"
                                        type="email"
                                        value={newPartner.email}
                                        onChange={(e) => setNewPartner(prev => ({ ...prev, email: e.target.value }))}
                                        placeholder="e.g., contact@company.com"
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Email address where expiration notifications will be sent (2 months before expiry)
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <Button 
                                        variant="outline" 
                                        onClick={() => {
                                            setShowAddPartnerDialog(false);
                                            resetAddPartnerForm();
                                        }}
                                        disabled={addingPartner}
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                        onClick={handleAddPartner}
                                        disabled={addingPartner || !newPartner.corporateName || !newPartner.initials || !newPartner.description}
                                    >
                                        {addingPartner ? (
                                            <>
                                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                Adding Partner...
                                            </>
                                        ) : (
                                            <>
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Partner
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {/* Edit Partner Dialog */}
                    <Dialog open={showEditPartnerDialog} onOpenChange={(open) => {
                        setShowEditPartnerDialog(open);
                        if (!open) resetEditPartnerForm();
                    }}>
                        <DialogContent className="bg-white max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Edit className="h-5 w-5" />
                                    Edit Partner
                                </DialogTitle>
                                <DialogDescription>
                                    Update the partnership information below.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                {/* Basic Information */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="edit-corporate-name">Corporate Name *</Label>
                                        <Input
                                            id="edit-corporate-name"
                                            value={editPartner.corporateName}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, corporateName: e.target.value }))}
                                            placeholder="e.g., ABC Corporation"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="edit-initials">Initials *</Label>
                                        <Input
                                            id="edit-initials"
                                            value={editPartner.initials}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, initials: e.target.value.toUpperCase() }))}
                                            placeholder="e.g., ABC"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="edit-description">Description *</Label>
                                    <Textarea
                                        id="edit-description"
                                        value={editPartner.description}
                                        onChange={(e) => setEditPartner(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Brief description of the partner organization..."
                                        className="mt-1"
                                        rows={3}
                                    />
                                </div>

                                {/* Partnership Details */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="edit-partnership-category">Partnership Category</Label>
                                        <Input
                                            id="edit-partnership-category"
                                            value={editPartner.partnershipCategory}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, partnershipCategory: e.target.value }))}
                                            placeholder="e.g., Project-Based Learning, Academic Partners, etc."
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="edit-industry-type">Industry Type</Label>
                                        <Input
                                            id="edit-industry-type"
                                            value={editPartner.industryType}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, industryType: e.target.value }))}
                                            placeholder="e.g., Education, Technologies, Food, etc."
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Contract Details */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="edit-effectivity-period">Effectivity Period</Label>
                                        <Input
                                            id="edit-effectivity-period"
                                            value={editPartner.effectivityPeriod}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, effectivityPeriod: e.target.value }))}
                                            placeholder="e.g., 2 years, 5 years"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="edit-date-signed">Date Signed</Label>
                                        <Input
                                            id="edit-date-signed"
                                            value={editPartner.dateSigned}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, dateSigned: e.target.value }))}
                                            placeholder="e.g., 2024, April 30"
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="edit-expiry-date">Expiry Date</Label>
                                        <Input
                                            id="edit-expiry-date"
                                            value={editPartner.expiryDate}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, expiryDate: e.target.value }))}
                                            placeholder="e.g., 2026, April 29"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Status and Renewal */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="edit-status">Status</Label>
                                        <Input
                                            id="edit-status"
                                            value={editPartner.status}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, status: e.target.value }))}
                                            placeholder="e.g., Active Notarized MOA, LOI, MOA, LOU, etc."
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="edit-next-renewal">Next Renewal Date</Label>
                                        <Input
                                            id="edit-next-renewal"
                                            value={editPartner.nextRenewal}
                                            onChange={(e) => setEditPartner(prev => ({ ...prev, nextRenewal: e.target.value }))}
                                            placeholder="e.g., 2026, April 29"
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="edit-hard-copy-status">Hard Copy Status</Label>
                                    <Input
                                        id="edit-hard-copy-status"
                                        value={editPartner.hardCopyStatus}
                                        onChange={(e) => setEditPartner(prev => ({ ...prev, hardCopyStatus: e.target.value }))}
                                        placeholder="e.g., In File, Pending, Not Available, etc."
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="edit-partner-email">Partner Email Address *</Label>
                                    <Input
                                        id="edit-partner-email"
                                        type="email"
                                        value={editPartner.email}
                                        onChange={(e) => setEditPartner(prev => ({ ...prev, email: e.target.value }))}
                                        placeholder="e.g., contact@company.com"
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Email address where expiration notifications will be sent (2 months before expiry)
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <Button 
                                        variant="outline" 
                                        onClick={() => {
                                            setShowEditPartnerDialog(false);
                                            resetEditPartnerForm();
                                        }}
                                        disabled={updatingPartner}
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        className="bg-blue-600 hover:bg-blue-700 text-white"
                                        onClick={handleUpdatePartner}
                                        disabled={updatingPartner || !editPartner.corporateName || !editPartner.initials || !editPartner.description}
                                    >
                                        {updatingPartner ? (
                                            <>
                                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                Updating Partner...
                                            </>
                                        ) : (
                                            <>
                                                <Edit className="h-4 w-4 mr-2" />
                                                Update Partner
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {/* Delete Partner Dialog */}
                    <Dialog open={showDeletePartnerDialog} onOpenChange={(open) => {
                        if (deletingPartnerLoading) return; // Prevent closing while deleting
                        setShowDeletePartnerDialog(open);
                        if (!open) {
                            setDeletingPartner(null);
                        }
                    }}>
                        <DialogContent className="bg-white max-w-md">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5 text-red-600" />
                                    Delete Partner
                                </DialogTitle>
                                <DialogDescription>
                                    Are you sure you want to delete this partner? This action cannot be undone.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                {deletingPartner && (
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <h4 className="font-medium text-gray-900">{deletingPartner.corporateName}</h4>
                                        <p className="text-sm text-gray-600">{deletingPartner.initials}</p>
                                        <p className="text-sm text-gray-500 mt-1">{deletingPartner.description}</p>
                                    </div>
                                )}
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <Button 
                                        variant="outline" 
                                        onClick={() => {
                                            setShowDeletePartnerDialog(false);
                                            setDeletingPartner(null);
                                        }}
                                        disabled={deletingPartnerLoading}
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        variant="destructive"
                                        onClick={confirmDeletePartner}
                                        disabled={deletingPartnerLoading}
                                        className="bg-red-600 hover:bg-red-700 text-white"
                                    >
                                        {deletingPartnerLoading ? (
                                            <>
                                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                Deleting...
                                            </>
                                        ) : (
                                            <>
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                Delete Partner
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {/* Partner Document Upload Dialog */}
                    <Dialog open={showDocumentUploadDialog} onOpenChange={setShowDocumentUploadDialog}>
                        <DialogContent className="bg-white max-w-md">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Upload className="h-5 w-5" />
                                    Upload Partner Document
                                </DialogTitle>
                                <DialogDescription>
                                    Upload a notarized document for {uploadingPartner?.corporateName}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="partner-document-file">Select Document</Label>
                                    <Input
                                        id="partner-document-file"
                                        type="file"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                        onChange={handlePartnerFileSelect}
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Supported formats: PDF, DOC, DOCX, JPEG, PNG (Max 10MB)
                                    </p>
                                </div>

                                {partnerDocumentFile && (
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-blue-600" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">
                                                    {partnerDocumentFile.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {(partnerDocumentFile.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-end gap-2">
                                    <Button 
                                        variant="outline" 
                                        onClick={handleClosePartnerDocumentDialog}
                                        disabled={uploadingPartnerDocument}
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        onClick={handlePartnerDocumentUpload}
                                        disabled={!partnerDocumentFile || uploadingPartnerDocument}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                    >
                                        {uploadingPartnerDocument ? (
                                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                            <Upload className="h-4 w-4 mr-2" />
                                        )}
                                        {uploadingPartnerDocument ? 'Uploading...' : 'Upload Document'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {/* Document Manager Dialog */}
                    <Dialog open={showDocumentManagerDialog} onOpenChange={setShowDocumentManagerDialog}>
                        <DialogContent className="bg-white max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Document Manager - {managingPartner?.corporateName}
                                </DialogTitle>
                                <DialogDescription>
                                    Manage documents for this partnership. Upload new documents or delete existing ones.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                {/* Upload New Document */}
                                <div className="border rounded-lg p-4">
                                    <h3 className="font-medium mb-3">Upload New Document</h3>
                                    <div className="flex items-center gap-4">
                                        <Input
                                            type="file"
                                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                            onChange={handlePartnerFileSelect}
                                            className="flex-1"
                                        />
                                        <Button 
                                            onClick={handlePartnerDocumentUpload}
                                            disabled={!partnerDocumentFile || uploadingPartnerDocument}
                                            className="bg-green-600 hover:bg-green-700 text-white"
                                        >
                                            {uploadingPartnerDocument ? (
                                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                            ) : (
                                                <Upload className="h-4 w-4 mr-2" />
                                            )}
                                            {uploadingPartnerDocument ? 'Uploading...' : 'Upload'}
                                        </Button>
                                    </div>
                                    {partnerDocumentFile && (
                                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                                            Selected: {partnerDocumentFile.name} ({(partnerDocumentFile.size / 1024 / 1024).toFixed(2)} MB)
                                        </div>
                                    )}
                                </div>

                                {/* Existing Documents */}
                                <div className="border rounded-lg p-4">
                                    <h3 className="font-medium mb-3">Existing Documents ({(managingPartner?.documents?.length || 0)})</h3>
                                    {managingPartner?.documents?.length === 0 ? (
                                        <p className="text-muted-foreground text-center py-8">No documents uploaded yet.</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {managingPartner?.documents?.map((doc, index) => (
                                                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <FileText className="h-4 w-4 text-blue-600" />
                                                        <div>
                                                            <p className="font-medium text-sm">{doc.name}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                Uploaded: {new Date(doc.uploadDate).toLocaleDateString()} • 
                                                                Size: {(doc.size / 1024 / 1024).toFixed(2)} MB
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => window.open(doc.url, '_blank')}
                                                            className="h-8 px-3 text-xs"
                                                        >
                                                            <Eye className="h-3 w-3 mr-1" />
                                                            View
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleDeletePartnerDocument(managingPartner.id, doc.id)}
                                                            className="h-8 px-3 text-xs text-red-600 hover:text-red-700"
                                                        >
                                                            <Trash2 className="h-3 w-3 mr-1" />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <Button 
                                        variant="outline" 
                                        onClick={() => setShowDocumentManagerDialog(false)}
                                    >
                                        Close
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                </div>
            </div>
        </div>
    );
}