"use client"
import { MapPin, Building, User, Calendar, Clock, CheckCircle, XCircle } from "lucide-react"

function ViewImmersion({ student, onClose, onUpdateStatus }) {
  if (!student || !student.immersion) {
    return (
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Immersion Details</h2>
        <p>No immersion data available for this student.</p>
        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
            Close
          </button>
        </div>
      </div>
    )
  }

  const { immersion } = student

  const formatDate = (dateString) => {
    if (!dateString) return "Not set"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Immersion Details</h2>
        <div>
          {immersion.status === "pending" && (
            <div className="flex space-x-2">
              <button
                onClick={() => onUpdateStatus(student.id, "approved")}
                className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 flex items-center"
              >
                <CheckCircle size={16} className="mr-1" /> Approve
              </button>
              <button
                onClick={() => onUpdateStatus(student.id, "rejected")}
                className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 flex items-center"
              >
                <XCircle size={16} className="mr-1" /> Reject
              </button>
            </div>
          )}
          {immersion.status === "approved" && (
            <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-green-100 text-green-800">
              <CheckCircle size={16} className="mr-1" /> Approved
            </span>
          )}
          {immersion.status === "rejected" && (
            <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-red-100 text-red-800">
              <XCircle size={16} className="mr-1" /> Rejected
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4">Student Information</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium">{student.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Student ID</p>
              <p className="font-medium">{student.studentId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Section</p>
              <p className="font-medium">{student.section}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Strand</p>
              <p className="font-medium">{student.strand}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Address</p>
              <p className="font-medium">{student.address}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-4">Immersion Site Details</h3>
          <div className="space-y-3">
            <div className="flex items-start">
              <Building className="text-gray-500 mr-2 mt-0.5" size={18} />
              <div>
                <p className="text-sm text-gray-500">Company Name</p>
                <p className="font-medium">{immersion.site}</p>
              </div>
            </div>
            <div className="flex items-start">
              <MapPin className="text-gray-500 mr-2 mt-0.5" size={18} />
              <div>
                <p className="text-sm text-gray-500">Site Address</p>
                <p className="font-medium">{immersion.address}</p>
              </div>
            </div>
            <div className="flex items-start">
              <User className="text-gray-500 mr-2 mt-0.5" size={18} />
              <div>
                <p className="text-sm text-gray-500">Supervisor</p>
                <p className="font-medium">{immersion.supervisor}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-4">Schedule Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start">
            <Calendar className="text-gray-500 mr-2 mt-0.5" size={18} />
            <div>
              <p className="text-sm text-gray-500">Start Date</p>
              <p className="font-medium">{formatDate(immersion.startDate)}</p>
            </div>
          </div>
          <div className="flex items-start">
            <Calendar className="text-gray-500 mr-2 mt-0.5" size={18} />
            <div>
              <p className="text-sm text-gray-500">End Date</p>
              <p className="font-medium">{formatDate(immersion.endDate)}</p>
            </div>
          </div>
          <div className="flex items-start">
            <Clock className="text-gray-500 mr-2 mt-0.5" size={18} />
            <div>
              <p className="text-sm text-gray-500">Required Hours</p>
              <p className="font-medium">{immersion.hours} hours</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
          Close
        </button>
      </div>
    </div>
  )
}

export default ViewImmersion
