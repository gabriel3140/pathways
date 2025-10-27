"use client"

import { useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Edit, Trash2, Building2, MapPin, Users, RefreshCw } from "lucide-react"
import EditListingForm from "../components/edit-listing-from"
import { getApiBase } from "@/lib/apiBase"

/* ===================== API Configuration ===================== */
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

// Convert API internship -> listing shape for the UI
function normalizeFromAPI(i) {
  return {
    id: i.id,
    title: i.position,
    company: i.company,
    location: i.location || "Not specified",
    status: i.status || "Active",
    applications: i.applications_count || 0,
    slots: i.slots || 0,
    availableSlots: i.available_slots || 0,
    duration: i.duration || "Not specified",
    startDate: i.start_date || "",
    endDate: i.end_date || "",
    program: i.program || "",
    description: i.description || "",
    requirements: i.requirements || "",
    techSkills: i.tech_skills || [],
    softSkills: i.soft_skills || [],
    industries: i.industries || [],
    contactPerson: i.contact_person || "",
    email: i.email || "",
    phone: i.phone || "",
  };
}

/* ===================== API Functions ===================== */
const opportunitiesAPI = {
  getAll: async () => {
    const d = await fetchJSON(`${API_BASE}/api/internships`);
    return { success: true, data: (d.data || []).map(normalizeFromAPI) };
  },
  delete: async (id) => {
    await fetchJSON(`${API_BASE}/api/internships/${id}`, {
      method: "DELETE",
    });
    return { success: true };
  },
};

export default function ListingsDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [listings, setListings] = useState([])
  const [editingListing, setEditingListing] = useState(null)
  const [showEditForm, setShowEditForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Load data on mount
  useEffect(() => {
    fetchListings();
  }, []);

  // Refresh data when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchListings();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess("");
        setError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  const fetchListings = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await opportunitiesAPI.getAll();
      if (result.success) {
        setListings(result.data);
        setSuccess("Listings loaded successfully");
      }
    } catch (err) {
      setError(err.message || "Failed to load listings. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const filteredListings = listings.filter(
    (listing) =>
      listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.location.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-500/20 text-green-600"
      case "draft":
        return "bg-yellow-500/20 text-yellow-600"
      default:
        return "bg-gray-300/40 text-gray-600"
    }
  }

  const handleDelete = async (listingId) => {
    if (!confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
      return;
    }

    setLoading(true);
    try {
      await opportunitiesAPI.delete(listingId);
      setListings(listings.filter((l) => l.id !== listingId));
      setSuccess("Listing deleted successfully");
    } catch (err) {
      setError(err.message || "Failed to delete listing. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleEdit = (listing) => {
    setEditingListing(listing)
    setShowEditForm(true)
  }

  const handleSave = async (formData) => {
    setLoading(true);
    try {
      // After saving, refresh the listings to get updated data
      await fetchListings();
      setShowEditForm(false);
      setEditingListing(null);
      setSuccess("Listing saved successfully");
    } catch (err) {
      setError(err.message || "Failed to save listing. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleCancel = () => {
    setShowEditForm(false)
    setEditingListing(null)
  }

  const handleCreateNew = () => {
    setEditingListing(null)
    setShowEditForm(true)
  }

  if (showEditForm) {
    return <EditListingForm listing={editingListing} onSave={handleSave} onCancel={handleCancel} />
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 bg-white text-gray-900 p-6 overflow-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Internship Listings</h1>
                <p className="text-gray-600 mt-2">Manage your On the Job Training postings</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={fetchListings} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white">
                  <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button onClick={handleCreateNew} className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Listing
                </Button>
              </div>
            </div>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search listings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white border border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-gray-100 border border-gray-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Total Listings</p>
                    <p className="text-2xl font-bold">{listings.length}</p>
                  </div>
                  <Building2 className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-100 border border-gray-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Active Listings</p>
                    <p className="text-2xl font-bold">{listings.filter((l) => l.status === "Active").length}</p>
                  </div>
                  <Users className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-100 border border-gray-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Total Applications</p>
                    <p className="text-2xl font-bold">{listings.reduce((sum, l) => sum + l.applications, 0)}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-100 border border-gray-300">
            <CardHeader>
              <CardTitle>Your Listings ({filteredListings.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && filteredListings.length === 0 ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 text-gray-400 mx-auto mb-4 animate-spin" />
                  <p className="text-gray-600">Loading listings...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredListings.map((listing) => (
                  <div
                    key={listing.id}
                    className="flex items-center justify-between p-4 border border-gray-300 rounded-lg hover:bg-gray-200"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{listing.title}</h3>
                        <Badge className={getStatusColor(listing.status)}>{listing.status}</Badge>
                      </div>

                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          {listing.company}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {listing.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {listing.availableSlots}/{listing.slots} slots
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {listing.applications} applications
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(listing)}
                        disabled={loading}
                        className="border-gray-400 bg-transparent text-gray-700 hover:bg-gray-300"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(listing.id)}
                        disabled={loading}
                        className="border-red-600 text-red-600 hover:bg-red-600/20"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                  ))}
                </div>
              )}

              {!loading && filteredListings.length === 0 && (
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2 text-gray-900">No listings found</h3>
                  <p className="text-gray-600">
                    {searchTerm ? "Try adjusting your search." : "Create your first listing to get started."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
