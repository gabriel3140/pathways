import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { CheckCircle, Users, GraduationCap, AlertCircle } from "lucide-react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { getApiBase } from "@/lib/apiBase"

// --- Confirmation Modal ---
function ConfirmationModal({ open, studentName, onConfirm, onCancel }) {
    if (!open) return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
                <h2 className="text-lg font-semibold mb-2">Confirm Completion</h2>
                <p className="mb-4">
                    Are you sure you want to mark <span className="font-bold">{studentName}</span>'s immersion as completed?
                </p>
                <div className="flex justify-end gap-2">
                    <button
                        className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-4 py-2 rounded-md bg-green-600 text-white hover:bg-green-700"
                        onClick={onConfirm}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function Component() {
    const navigate = useNavigate()
    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    // Modal state
    const [modalOpen, setModalOpen] = useState(false)
    const [selectedStudent, setSelectedStudent] = useState(null)

    // API Configuration
    const API_BASE = getApiBase().replace(/\/$/, '').replace(/\/api$/, '')

    // Helper function for authenticated API calls
    async function fetchJSON(url, options = {}) {
        // Get authentication token if user is logged in
        const partnerToken = localStorage.getItem("partner_token");
        const userToken = localStorage.getItem("user_token");
        const userType = localStorage.getItem("user_type");
        
        console.log("fetchJSON Debug:", {
            url,
            hasPartnerToken: !!partnerToken,
            hasUserToken: !!userToken,
            userType,
            partnerTokenLength: partnerToken?.length,
            userTokenLength: userToken?.length,
            partnerTokenStart: partnerToken?.substring(0, 10),
            userTokenStart: userToken?.substring(0, 10)
        });
        
        const headers = {
            Accept: "application/json",
            ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
            ...(options.headers || {}),
        };
        
        // Add authentication header for partners
        if (partnerToken && userType === "partner") {
            // Check if token already has "Bearer " prefix
            const authToken = partnerToken.startsWith("Bearer ") ? partnerToken : `Bearer ${partnerToken}`;
            headers["Authorization"] = authToken;
            console.log("Using partner token for authentication:", authToken.substring(0, 20) + "...");
        }
        // Add authentication header for other user types
        else if (userToken && userType !== "partner") {
            // Check if token already has "Bearer " prefix
            const authToken = userToken.startsWith("Bearer ") ? userToken : `Bearer ${userToken}`;
            headers["Authorization"] = authToken;
            console.log("Using user token for authentication:", authToken.substring(0, 20) + "...");
        } else {
            console.log("No authentication token found!");
        }
        
        console.log("Request headers:", headers);
        
        const res = await fetch(url, {
            ...options,
            headers,
        });
        
        console.log("Response status:", res.status);
        console.log("Response headers:", Object.fromEntries(res.headers.entries()));
        
        const ct = res.headers.get("content-type") || "";
        const data = ct.includes("application/json") ? await res.json() : { message: await res.text() };
        
        if (!res.ok) {
            console.error("API Error:", {
                status: res.status,
                statusText: res.statusText,
                data: data
            });
            throw new Error(data?.message || `HTTP ${res.status}`);
        }
        return data;
    }

    // Fetch accepted applications and convert to ongoing OJT students
    useEffect(() => {
        fetchAcceptedApplications()
    }, [])

    const fetchAcceptedApplications = async () => {
        try {
            setLoading(true)
            setError("")
            
            // Check authentication status
            const partnerToken = localStorage.getItem("partner_token")
            const userToken = localStorage.getItem("user_token")
            const userType = localStorage.getItem("user_type")
            
            console.log("Authentication status:", {
                hasPartnerToken: !!partnerToken,
                hasUserToken: !!userToken,
                userType: userType,
                partnerTokenPreview: partnerToken ? partnerToken.substring(0, 20) + "..." : null,
                userTokenPreview: userToken ? userToken.substring(0, 20) + "..." : null
            })
            
            if (!partnerToken && !userToken) {
                console.log("No authentication token found, redirecting to login")
                navigate("/login")
                return
            }
            
            // Try multiple approaches to get ongoing OJT records
            let ongoingOjts = []
            
            // First try: Fetch ongoing OJT records from the new API
            try {
                const data = await fetchJSON(`${API_BASE}/api/ongoing-ojts/partner`)
                console.log("Ongoing OJT API Response:", data)
                ongoingOjts = Array.isArray(data?.data) ? data.data : []
                console.log("Ongoing OJT records found:", ongoingOjts.length)
                
                // Debug: Log the structure of the first record
                if (ongoingOjts.length > 0) {
                    console.log("First ongoing OJT record structure:", ongoingOjts[0])
                    console.log("Student data in first record:", ongoingOjts[0].student)
                    console.log("Full name field:", ongoingOjts[0].student?.full_name)
                    console.log("First name field:", ongoingOjts[0].student?.first_name)
                    console.log("Last name field:", ongoingOjts[0].student?.last_name)
                    console.log("Direct full_name field:", ongoingOjts[0].full_name)
                    console.log("OngoingOjt status:", ongoingOjts[0].status)
                    console.log("Application status:", ongoingOjts[0].application?.status)
                    console.log("Application data:", ongoingOjts[0].application)
                }
            } catch (err) {
                console.log("Ongoing OJT API failed:", err.message)
                // If authentication fails, try to get token info
                const partnerToken = localStorage.getItem("partner_token");
                const userToken = localStorage.getItem("user_token");
                const userType = localStorage.getItem("user_type");
                console.log("Current auth state:", {
                    partnerToken: partnerToken ? partnerToken.substring(0, 20) + "..." : null,
                    userToken: userToken ? userToken.substring(0, 20) + "..." : null,
                    userType
                });
            }
            
            // Second try: If no ongoing OJT records found, try fetching accepted applications as fallback
            if (ongoingOjts.length === 0) {
                console.log("No ongoing OJT records found, trying to fetch accepted applications as fallback...")
                try {
                    const data = await fetchJSON(`${API_BASE}/api/applications?status=accepted`)
                    console.log("Fallback API Response:", data)
                    const applications = Array.isArray(data?.data) ? data.data : []
                    console.log("Fallback applications found:", applications.length)
                    
                    // Convert applications to ongoing OJT format
                    ongoingOjts = applications.map((app) => {
                        // Use actual application status from database
                        const isCompleted = app.status === 'completed';
                        console.log(`Application ${app.id} status: ${app.status}, isCompleted: ${isCompleted}`);
                        
                        return {
                            id: app.id,
                            application_id: app.id,
                            student_id: app.student_id,
                            company_name: app.internship_snapshot?.company || "Unknown Company",
                            position: app.internship_snapshot?.position || "Unknown Position",
                            program: app.program || "Unknown Program",
                            year_level: app.year_level || "Unknown",
                            school_name: app.school_name || "NU Lipa",
                            status: isCompleted ? "completed" : "in_progress",
                            hours_completed: isCompleted ? (app.required_hours || 200) : 0,
                            required_hours: app.required_hours || 200,
                            start_date: app.created_at,
                            expected_end_date: app.updated_at,
                            student: {
                                student_id: app.student_id,
                                full_name: app.full_name || "Unknown Student"
                            }
                        };
                    })
                } catch (err) {
                    console.log("Fallback fetch failed:", err.message)
                }
            }
            
            console.log("Final ongoing OJT data:", ongoingOjts)
            
            // Convert ongoing OJT records to students format
            const ongoingStudents = ongoingOjts.map((ojt) => ({
                id: ojt.id,
                ojt_id: ojt.id, // Store the ongoing OJT ID separately
                name: ojt.student?.full_name || 
                      (ojt.student?.first_name && ojt.student?.last_name ? `${ojt.student.first_name} ${ojt.student.last_name}` : null) ||
                      ojt.full_name || 
                      ojt.student_name || 
                      "Unknown Student",
                section: ojt.year_level || "Unknown",
                strand: ojt.program || "Unknown Program",
                status: ojt.application?.status === 'completed' ? "Completed" : 
                       ojt.application?.status === 'pending' ? "Pending" :
                       ojt.application?.status === 'accepted' ? "In Progress" :
                       ojt.status === 'completed' ? "Completed" : "In Progress",
                applicationId: ojt.application_id,
                studentId: ojt.student_id,
                email: ojt.student?.email,
                company: ojt.company_name,
                position: ojt.position,
                appliedDate: ojt.start_date,
                acceptedDate: ojt.created_at,
                hoursCompleted: ojt.hours_completed || 0,
                requiredHours: ojt.required_hours || 200
            }))
            
            setStudents(ongoingStudents)
        } catch (err) {
            console.error("Failed to fetch accepted applications:", err)
            
            // Check if it's an authentication error
            if (err.message.includes("401") || err.message.includes("Unauthorized")) {
                setError("Authentication failed. Please log in again.")
                setTimeout(() => {
                    navigate("/login")
                }, 2000)
            } else {
                setError(err.message || "Failed to load ongoing OJT students")
                
                // Fallback to sample data if API fails
                setStudents([
        { id: 1, name: "Maria Santos", section: "12-A", strand: "STEM", status: "In Progress" },
        { id: 2, name: "Juan Dela Cruz", section: "12-B", strand: "ABM", status: "In Progress" },
        { id: 3, name: "Ana Rodriguez", section: "12-A", strand: "HUMSS", status: "Completed" },
        { id: 4, name: "Carlos Mendoza", section: "12-C", strand: "STEM", status: "In Progress" },
        { id: 5, name: "Sofia Reyes", section: "12-B", strand: "ABM", status: "In Progress" },
                ])
            }
        } finally {
            setLoading(false)
        }
    }

    // Open modal and set selected student
    const handleOpenModal = (student) => {
        setSelectedStudent(student)
        setModalOpen(true)
    }

    // Confirm completion
    const handleConfirmCompletion = async () => {
        try {
            // Store the selected student data for the evaluation page
            const studentData = {
                id: selectedStudent.ojt_id || selectedStudent.id, // Use ongoing OJT ID if available, fallback to application ID
                ojt_id: selectedStudent.ojt_id || selectedStudent.id, // Store separately for clarity
                application_id: selectedStudent.applicationId || selectedStudent.id, // Keep track of application ID
                name: selectedStudent.name,
                studentId: selectedStudent.studentId,
                company: selectedStudent.company,
                position: selectedStudent.position,
                program: selectedStudent.strand,
                yearLevel: selectedStudent.section,
                hoursCompleted: selectedStudent.hoursCompleted || 0,
                requiredHours: selectedStudent.requiredHours || 200,
                startDate: selectedStudent.appliedDate,
                endDate: new Date().toISOString().split('T')[0]
            };
            
            // Store student data in localStorage for the evaluation page
            console.log("Storing student data for evaluation:", studentData);
            console.log("Selected student data:", selectedStudent);
            localStorage.setItem('evaluation_student_data', JSON.stringify(studentData));
            
            // Mark this student as completed in localStorage
            const completedStudents = JSON.parse(localStorage.getItem('completed_students') || '[]');
            const studentId = selectedStudent.applicationId || selectedStudent.id;
            if (!completedStudents.includes(studentId)) {
                completedStudents.push(studentId);
                localStorage.setItem('completed_students', JSON.stringify(completedStudents));
                console.log("Marked student as completed:", studentId);
            }
            
            // Close modal and redirect to evaluation page
            setModalOpen(false);
            setSelectedStudent(null);
            
            // Redirect to evaluation page
            navigate('/evaluation');
            
        } catch (error) {
            console.error("Failed to prepare evaluation:", error);
            alert("Failed to prepare evaluation. Please try again.");
        }
    }

    // Function to create student notification
    const createStudentNotification = async (studentId, title, message, data = null) => {
        try {
            await fetchJSON(`${API_BASE}/api/notifications`, {
                method: "POST",
                body: JSON.stringify({
                    user_id: studentId,
                    user_type: "student",
                    type: "ojt_completion",
                    title: title,
                    message: message,
                    data: data,
                    priority: "high"
                })
            })
        } catch (error) {
            console.error("Failed to create notification:", error)
        }
    }

    // Cancel modal
    const handleCancel = () => {
        setModalOpen(false)
        setSelectedStudent(null)
    }

    const getStatusColor = (status) => {
        switch(status) {
            case "Completed":
                return "bg-green-100 text-green-800"
            case "Pending":
                return "bg-gray-100 text-gray-800"
            case "In Progress":
                return "bg-blue-100 text-blue-800"
            default:
                return "bg-yellow-100 text-yellow-800"
        }
    }

    const completedCount = students.filter((s) => s.status === "Completed").length
    const totalCount = students.length

    const getStrandColor = (strand) => {
    switch (strand) {
      case 'STEM': return 'bg-green-100 text-green-800';
      case 'ABM': return 'bg-purple-100 text-purple-800';
      case 'HUMSS': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

    return (
        <div className="flex h-screen flex-col">
            <Header />
            <div className="flex flex-1">
                <Sidebar />
                <div className="flex-1 p-4 overflow-auto">
                    <div className="flex-1 p-4 overflow-auto">
                        {/* Header */}
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold">College On the Job Training</h1>
                            <p className="text-gray-600 mt-1">Monitor and manage student OJT progress</p>
                            <div className="mt-2">
                                <button
                                    onClick={fetchAcceptedApplications}
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
                                >
                                    {loading ? "Loading..." : "Refresh Data"}
                                </button>
                            </div>
                            {error && (
                                <div className="mt-2 flex items-center text-red-600 bg-red-50 p-3 rounded-md">
                                    <AlertCircle className="h-4 w-4 mr-2" />
                                    <span className="text-sm">{error}</span>
                                </div>
                            )}
                        </div>

                        {/* Summary Cards */}
                        <div className="grid md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white rounded-lg border shadow-sm">
                                <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
                                    <h3 className="text-sm font-medium">Total Students</h3>
                                    <Users className="h-4 w-4 text-gray-500" />
                                </div>
                                <div className="p-6 pt-0">
                                    <div className="text-2xl font-bold">{totalCount}</div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg border shadow-sm">
                                <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
                                    <h3 className="text-sm font-medium">Completed</h3>
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                </div>
                                <div className="p-6 pt-0">
                                    <div className="text-2xl font-bold text-green-600">{completedCount}</div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg border shadow-sm">
                                <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
                                    <h3 className="text-sm font-medium">In Progress</h3>
                                    <GraduationCap className="h-4 w-4 text-yellow-600" />
                                </div>
                                <div className="p-6 pt-0">
                                    <div className="text-2xl font-bold text-yellow-600">{totalCount - completedCount}</div>
                                </div>
                            </div>
                        </div>
                        {/* Students Table */}
                        <div className="bg-white rounded-lg border shadow-sm">
                            <div className="p-6">
                                <h3 className="text-xl font-semibold">Student Immersion Status</h3>
                                {loading && (
                                    <p className="text-sm text-gray-500 mt-2">Loading accepted applications...</p>
                                )}
                            </div>
                            <div className="p-6 pt-0">
                                <div className="rounded-md border">
                                    <table className="w-full caption-bottom text-sm">
                                        <thead className="[&_tr]:border-b">
                                            <tr className="border-b transition-colors hover:bg-gray-50/50">
                                                <th className="h-12 px-4 text-left align-middle font-semibold text-gray-900">Name</th>
                                                <th className="h-12 px-4 text-left align-middle font-semibold text-gray-900">Program</th>
                                                <th className="h-12 px-4 text-left align-middle font-semibold text-gray-900">Company</th>
                                                <th className="h-12 px-4 text-left align-middle font-semibold text-gray-900">Position</th>
                                                <th className="h-12 px-4 text-left align-middle font-semibold text-gray-900">Status</th>
                                                <th className="h-12 px-4 text-center align-middle font-semibold text-gray-900">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="[&_tr:last-child]:border-0">
                                            {students.map((student) => (
                                                <tr key={student.id} className="border-b transition-colors hover:bg-gray-50/50">
                                                    <td className="p-4 align-middle font-medium">
                                                        <div>
                                                            <div>{student.name}</div>
                                                            <div className="text-xs text-gray-500">ID: {student.studentId}</div>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${getStrandColor(student.strand)}`}>
                                                            {student.strand}
                                                        </span>
                                                        <div className="text-xs text-gray-500 mt-1">{student.section}</div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <div className="font-medium">{student.company}</div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <div className="text-sm">{student.position}</div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${getStatusColor(student.status)}`}>
                                                            {student.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 align-middle text-center">
                                                        {student.status !== "Completed" ? (
                                                            <button
                                                                onClick={() => handleOpenModal(student)}
                                                                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-green-600 text-white hover:bg-green-700 h-9 px-3"
                                                            >
                                                                <CheckCircle className="h-4 w-4 mr-1" />
                                                                Mark Completed
                                                            </button>
                                                        ) : (
                                                            <span className="inline-flex items-center rounded-full border border-green-600 px-2.5 py-0.5 text-xs font-semibold text-green-600 bg-transparent">
                                                                ✓ Completed
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Confirmation Modal */}
                        <ConfirmationModal
                            open={modalOpen}
                            studentName={selectedStudent?.name}
                            onConfirm={handleConfirmCompletion}
                            onCancel={handleCancel}
                        />

                        {/* Footer */}
                        <div className="text-center text-sm text-gray-500 mt-8">
                            <p>This page shows students whose applications have been accepted by partners. Click "Mark Completed" to mark a student as having finished their OJT program.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
