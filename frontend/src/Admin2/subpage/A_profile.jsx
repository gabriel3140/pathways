"use client"

import { useState, useRef, useEffect } from "react"
import { Camera, Save, User, Mail, Phone, MapPin, GraduationCap, Upload, AlertCircle, CheckCircle, X } from "lucide-react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import ChangePasswordModal from "../components/a_change-password-modal"
import { getApiBase } from "@/lib/apiBase"

// Use centralized API base helper (dev: localhost, prod: domain)
const API_BASE_URL = getApiBase()

// Toast notification component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  const bgColor = type === "success" ? "bg-green-50 border-green-200" : type === "error" ? "bg-red-50 border-red-200" : "bg-blue-50 border-blue-200"
  const textColor = type === "success" ? "text-green-800" : type === "error" ? "text-red-800" : "text-blue-800"
  const Icon = type === "success" ? CheckCircle : type === "error" ? AlertCircle : AlertCircle

  return (
    <div className={`fixed top-4 right-4 p-4 border rounded-lg flex items-center gap-3 max-w-sm ${bgColor} ${textColor} z-50 shadow-lg`}>
      <Icon className="w-5 h-5 flex-shrink-0" />
      <p className="text-sm font-medium">{message}</p>
      <button onClick={onClose} className="ml-2">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export default function OJTCoordinatorProfile() {
  const [profileImage, setProfileImage] = useState(null)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    department: "",
    employeeId: "",
  })
  const [originalData, setOriginalData] = useState(null)
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isImageUploading, setIsImageUploading] = useState(false)
  const [toast, setToast] = useState(null)

  const fileInputRef = useRef(null)

  const showToast = (message, type = "info") => {
    setToast({ message, type })
  }

  // Fetch user profile on component mount
  useEffect(() => {
    fetchUserProfile()
  }, [])

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("user_token")
      if (!token) {
        showToast("Please login first", "error")
        setTimeout(() => {
          window.location.href = "/login"
        }, 1500)
        return
      }

      console.log("🔄 Fetching OJT Coordinator profile from:", `${API_BASE_URL}/users/me`)

      const response = await fetch(`${API_BASE_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      console.log("📡 Profile response status:", response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("📦 Profile data:", data)

      if (data.ok && data.user) {
        // Split name into first and last name if available
        const nameParts = (data.user.name || "").split(" ")
        const firstName = nameParts[0] || ""
        const lastName = nameParts.slice(1).join(" ") || ""

        const userData = {
          firstName: firstName,
          lastName: lastName,
          email: data.user.email || "",
          phone: data.user.phone || "",
          address: data.user.address || "",
          department: data.user.department || "",
          employeeId: data.user.employee_id || data.user.id || "",
        }
        setFormData(userData)
        setOriginalData(userData)
        
        // Set profile image if available
        if (data.user.profile_image) {
          const imageUrl = `${API_BASE_URL.replace('/api', '')}/storage/${data.user.profile_image}`
          setProfileImage(imageUrl)
          console.log("✅ Profile image loaded:", imageUrl)
        } else {
          console.log("ℹ️ No profile image found in database")
        }
      } else {
        console.error("❌ Failed to load profile:", data)
        showToast(data.message || "Failed to load profile", "error")
      }
    } catch (error) {
      console.error("❌ Error fetching profile:", error)
      showToast("Error loading profile. Please try again.", "error")
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file (JPG, PNG, GIF).", "error")
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be smaller than 5MB.", "error")
      return
    }

    console.log("📸 Starting image upload:", file.name)

    // Preview the image
    const reader = new FileReader()
    reader.onload = (e) => {
      setProfileImage(e.target.result)
      console.log("✅ Image preview loaded")
    }
    reader.readAsDataURL(file)

    // Upload to server
    setIsImageUploading(true)
    try {
      const token = localStorage.getItem("user_token")
      if (!token) {
        showToast("Please login first", "error")
        window.location.href = "/login"
        return
      }

      const formDataToUpload = new FormData()
      formDataToUpload.append("profile_image", file)

      console.log("🚀 Uploading to server:", `${API_BASE_URL}/users/upload-profile-image`)

      const response = await fetch(`${API_BASE_URL}/users/upload-profile-image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToUpload,
      })

      console.log("📡 Response status:", response.status)

      const data = await response.json()
      console.log("📦 Response data:", data)

      if (data.ok) {
        showToast("Profile picture updated successfully!", "success")
        if (data.profile_image_url) {
          setProfileImage(data.profile_image_url)
          console.log("✅ Profile image URL:", data.profile_image_url)
        }
        // Refresh user data to get the updated profile_image field
        await fetchUserProfile()
        // Dispatch event to notify headers to refresh
        window.dispatchEvent(new Event('profileUpdated'))
      } else {
        console.error("❌ Upload failed:", data.message)
        showToast(data.message || "Failed to upload profile image", "error")
        // Restore previous image on failure
        await fetchUserProfile()
      }
    } catch (error) {
      console.error("❌ Error uploading image:", error)
      showToast("Error uploading profile image. Please try again.", "error")
      // Restore previous image on failure
      await fetchUserProfile()
    } finally {
      setIsImageUploading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    // Validation
    if (!formData.firstName || formData.firstName.trim() === "") {
      showToast("First name is required", "error")
      return
    }
    if (!formData.lastName || formData.lastName.trim() === "") {
      showToast("Last name is required", "error")
      return
    }

    setIsSaving(true)
    try {
      const token = localStorage.getItem("user_token")
      if (!token) {
        showToast("Please login first", "error")
        window.location.href = "/login"
        return
      }

      // Combine first and last name
      const fullName = `${formData.firstName} ${formData.lastName}`.trim()

      console.log("💾 Saving profile data:", {
        name: fullName,
        phone: formData.phone,
        address: formData.address,
        department: formData.department,
      })

      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fullName,
          phone: formData.phone,
          address: formData.address,
          department: formData.department,
        }),
      })

      console.log("📡 Save response status:", response.status)

      const data = await response.json()
      console.log("📦 Save response data:", data)

      if (data.ok) {
        showToast("Profile information saved successfully!", "success")
        // Update original data to reflect saved changes
        setOriginalData(formData)
        // Update user data in localStorage if it exists
        const userData = JSON.parse(localStorage.getItem("user_data") || "{}")
        localStorage.setItem("user_data", JSON.stringify({ ...userData, ...data.user }))
        localStorage.setItem("display_name", data.user.name || 'User')
        console.log("✅ Profile saved successfully")
        // Dispatch event to notify headers to refresh
        window.dispatchEvent(new Event('profileUpdated'))
      } else {
        console.error("❌ Failed to save profile:", data.message)
        showToast(data.message || "Failed to save profile", "error")
      }
    } catch (error) {
      console.error("❌ Error saving profile:", error)
      showToast("Error saving profile. Please try again.", "error")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    // Reset to original data
    if (originalData) {
      setFormData(originalData)
      showToast("Changes cancelled", "info")
    }
  }

  const handleChangePassword = () => {
    setIsChangePasswordModalOpen(true)
  }

  if (isLoading) {
    return (
      <div className="flex h-screen flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <div className="flex-1 min-h-screen bg-gray-50 p-4 lg:p-6 xl:p-8 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading profile...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 min-h-screen bg-gray-50 p-4 lg:p-6 xl:p-8">
          <div className="w-full max-w-none flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl lg:text-3xl xl:text-4xl font-bold text-gray-900">OJT Coordinator Profile</h1>
                <p className="text-gray-600 mt-1">Manage your coordinator account and OJT program settings</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 px-3 py-2 rounded-xl flex items-center font-semibold text-sm w-fit">
                <GraduationCap className="w-4 h-4 mr-2" />
                OJT Coordinator
              </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Profile Picture Section */}
              <div className="bg-white rounded-lg p-6 shadow-sm flex flex-col items-center xl:col-span-1">
                <h2 className="text-xl font-semibold mb-2">Profile Picture</h2>
                <p className="text-gray-500 text-sm mb-4 text-center">
                  Upload your coordinator profile picture. Recommended size: 400x400px
                </p>
                <div className="relative mb-4">
                  <div className="w-32 h-32 rounded-full object-cover border-2 border-gray-200 overflow-hidden bg-gray-100 flex items-center justify-center">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="OJT Coordinator Profile"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error("Image failed to load:", profileImage)
                          e.target.style.display = "none"
                          e.target.parentElement.innerHTML = '<div class="text-gray-400 text-3xl">👤</div>'
                        }}
                      />
                    ) : (
                      <div className="text-gray-400 text-3xl">👤</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isImageUploading}
                    className="absolute bottom-0 right-0 bg-white rounded-full border border-gray-200 w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    title="Change Picture"
                  >
                    {isImageUploading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600"></div>
                    ) : (
                      <Camera className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isImageUploading}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isImageUploading}
                  className="w-full py-2 bg-gray-100 border border-gray-300 rounded-md cursor-pointer flex items-center justify-center mb-2 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isImageUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600 mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Change Picture
                    </>
                  )}
                </button>
                <p className="text-xs text-gray-500 text-center">
                  Supported formats: JPG, PNG, GIF
                  <br />
                  Maximum size: 5MB
                </p>
              </div>

              {/* Personal Information - spans 2 columns on xl screens */}
              <div className="bg-white rounded-lg p-6 shadow-sm xl:col-span-2">
                <h2 className="text-xl font-semibold mb-2">Coordinator Information</h2>
                <p className="text-gray-500 text-sm mb-4">
                  Update your personal details and OJT coordination information
                </p>
                <form className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="firstName" className="block font-medium mb-1">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                          className="w-full pl-10 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="lastName" className="block font-medium mb-1">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => handleInputChange("lastName", e.target.value)}
                          className="w-full pl-10 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block font-medium mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full pl-10 pr-3 py-2 rounded-md border border-gray-300 bg-gray-100 cursor-not-allowed"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="phone" className="block font-medium mb-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => handleInputChange("phone", e.target.value)}
                          placeholder="+63 917 123 4567"
                          className="w-full pl-10 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="employeeId" className="block font-medium mb-1">
                        Coordinator ID
                      </label>
                      <input
                        id="employeeId"
                        value={formData.employeeId}
                        disabled
                        className="w-full px-3 py-2 rounded-md border border-gray-300 bg-gray-100 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="address" className="block font-medium mb-1">
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleInputChange("address", e.target.value)}
                        className="w-full pl-10 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="department" className="block font-medium mb-1">
                      Department
                    </label>
                    <input
                      id="department"
                      value={formData.department}
                      onChange={(e) => handleInputChange("department", e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                </form>
              </div>
            </div>

            {/* Security Section - Full width */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-2">Security Settings</h2>
              <p className="text-gray-500 text-sm mb-4">
                Manage your coordinator account security and access permissions
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md">
                <button
                  onClick={handleChangePassword}
                  className="px-6 py-2 border border-gray-300 rounded-md bg-gray-100 hover:bg-gray-200 font-medium transition-all"
                >
                  Change Password
                </button>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex flex-col sm:flex-row justify-end gap-4">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving || isImageUploading}
                className="px-6 py-2 border border-gray-300 rounded-md bg-gray-100 hover:bg-gray-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || isImageUploading}
                className="px-6 py-2 border-none rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <ChangePasswordModal isOpen={isChangePasswordModalOpen} onClose={() => setIsChangePasswordModalOpen(false)} />
    </div>
  )
}
