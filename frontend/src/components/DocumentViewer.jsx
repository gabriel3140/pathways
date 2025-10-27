"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  X, 
  Download, 
  Eye, 
  FileText, 
  Image, 
  File,
  Loader2,
  AlertCircle
} from "lucide-react";

export function DocumentViewer({ 
  isOpen, 
  onClose, 
  documents = [], 
  studentName = "Student" 
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  // Convert documents object to array if needed
  const documentsArray = Array.isArray(documents) 
    ? documents 
    : Object.entries(documents || {}).map(([key, doc]) => ({
        id: doc?.id || key,
        name: doc?.name || getDocumentName(key),
        url: doc?.url || '',
        size: doc?.size || 0,
        uploaded_at: doc?.uploaded_at || doc?.created_at || new Date().toISOString()
      }));

  // Helper function to get document name from key
  function getDocumentName(key) {
    const nameMap = {
      resume: 'Resume/CV',
      transcript: 'Academic Transcript',
      endorsement: 'Endorsement Letter',
      letter_of_intent: 'Letter of Intent',
      portfolio: 'Portfolio'
    };
    return nameMap[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  const documentTypes = [
    { 
      key: 'resume', 
      name: 'Resume/CV', 
      icon: FileText, 
      color: 'blue',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    { 
      key: 'transcript', 
      name: 'Academic Transcript', 
      icon: FileText, 
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    { 
      key: 'endorsement', 
      name: 'Endorsement Letter', 
      icon: FileText, 
      color: 'purple',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600'
    },
    { 
      key: 'letter_of_intent', 
      name: 'Letter of Intent', 
      icon: FileText, 
      color: 'amber',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600'
    },
    { 
      key: 'portfolio', 
      name: 'Portfolio', 
      icon: Image, 
      color: 'gray',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-600'
    }
  ];

  const handleViewDocument = async (documentUrl, documentName) => {
    if (!documentUrl) {
      alert(`${documentName} is not available`);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Open document in new tab
      window.open(documentUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(`Failed to open ${documentName}`);
      console.error('Error opening document:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDocument = async (documentUrl, documentName) => {
    if (!documentUrl) {
      alert(`${documentName} is not available`);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(documentUrl);
      if (!response.ok) throw new Error('Failed to download file');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${studentName}_${documentName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(`Failed to download ${documentName}`);
      console.error('Error downloading document:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFileIcon = (filename) => {
    if (!filename) return File;
    
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return FileText;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return Image;
      default:
        return File;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Documents for {studentName}</h2>
            <p className="text-sm text-gray-600 mt-1">View and download submitted documents</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-600">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documentsArray && documentsArray.length > 0 ? (
              documentsArray.map((document) => {
                const IconComponent = getFileIcon(document.name);
                return (
                  <Card key={document.id} className="">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-50">
                          <IconComponent className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{document.name}</CardTitle>
                          <p className="text-xs text-gray-500">
                            {document.size ? `${(document.size / 1024).toFixed(1)} KB` : ''} • 
                            {new Date(document.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDocument(document.url, document.name)}
                          disabled={loading}
                          className="flex-1"
                        >
                          {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <Eye className="h-4 w-4 mr-2" />
                          )}
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadDocument(document.url, document.name)}
                          disabled={loading}
                          className="flex-1"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="col-span-2 text-center py-8 text-gray-500">
                <File className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                <p>No documents available</p>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Documents submitted: {documentsArray ? documentsArray.length : 0}
              </span>
              <span className="text-gray-600">
                Total size: {documentsArray ? documentsArray.reduce((total, doc) => total + (doc.size || 0), 0) / 1024 : 0} KB
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
