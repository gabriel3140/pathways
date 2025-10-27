"use client"

import { useState } from "react"
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import { Bell, CheckCircle, XCircle, FileCheck, Clock, User, GraduationCap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const mockNotifications = [
  {
    id: "1",
    type: "dean_review",
    title: "Submission Requires Dean Review",
    message: "Academic appeal submission for grade reconsideration in Advanced Marketing Strategy course.",
    studentName: "Sarah Johnson",
    studentId: "BSIT-2024-001",
    timestamp: "2 hours ago",
    isRead: false,
    priority: "high",
    actionRequired: true,
  },
  {
    id: "2",
    type: "application_approved",
    title: "Application Approved",
    message: "Internship placement application has been approved for Goldman Sachs summer program.",
    studentName: "Michael Chen",
    studentId: "BSCS-2024-002",
    timestamp: "4 hours ago",
    isRead: false,
    priority: "medium",
  },
  {
    id: "3",
    type: "contract_update",
    title: "Contract Update Required",
    message: "Student employment contract needs revision due to updated work-study regulations.",
    studentName: "Emily Rodriguez",
    studentId: "BSMT-2023-045",
    timestamp: "6 hours ago",
    isRead: true,
    priority: "medium",
    actionRequired: true,
  },
  {
    id: "4",
    type: "application_rejected",
    title: "Application Rejected",
    message: "Study abroad application rejected due to incomplete documentation. Student requires guidance.",
    studentName: "David Kim",
    studentId: "BSA-2024-003",
    timestamp: "1 day ago",
    isRead: false,
    priority: "high",
    actionRequired: true,
  },
  {
    id: "5",
    type: "dean_review",
    title: "Academic Probation Review",
    message: "Student academic performance review required for probation status evaluation.",
    studentName: "Jessica Williams",
    studentId: "BSBA-2023-078",
    timestamp: "1 day ago",
    isRead: true,
    priority: "high",
    actionRequired: true,
  },
  {
    id: "6",
    type: "contract_update",
    title: "Scholarship Contract Renewal",
    message: "Merit scholarship contract is up for renewal. Performance evaluation completed.",
    studentName: "Alex Thompson",
    studentId: "BSN-2022-156",
    timestamp: "2 days ago",
    isRead: true,
    priority: "low",
  },
]

export default function NotificationModule() {
  const [notifications, setNotifications] = useState(mockNotifications)
  const [activeTab, setActiveTab] = useState("all")

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif)),
    )
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })))
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case "dean_review":
        return <GraduationCap className="h-5 w-5 text-orange-500" />
      case "application_approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "application_rejected":
        return <XCircle className="h-5 w-5 text-red-500" />
      case "contract_update":
        return <FileCheck className="h-5 w-5 text-blue-500" />
      default:
        return <Bell className="h-5 w-5 text-gray-500" />
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const filterNotifications = (filter) => {
    switch (filter) {
      case "unread":
        return notifications.filter((n) => !n.isRead)
      case "action_required":
        return notifications.filter((n) => n.actionRequired)
      case "dean_review":
        return notifications.filter((n) => n.type === "dean_review")
      case "applications":
        return notifications.filter((n) => n.type === "application_approved" || n.type === "application_rejected")
      case "contracts":
        return notifications.filter((n) => n.type === "contract_update")
      default:
        return notifications
    }
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length
  const actionRequiredCount = notifications.filter((n) => n.actionRequired && !n.isRead).length

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />

        {/* Notification area - fills the white space */}
        <div className="flex-1 h-full bg-white p-8 overflow-auto">
          {/* Title and badges */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Bell className="h-6 w-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold leading-tight">Dean Notification Center</h2>
                <p className="text-gray-500 leading-tight">Student submissions, applications, and contract updates</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Badge variant="destructive" className="px-2 py-1">
                  {unreadCount} unread
                </Badge>
              )}
              {actionRequiredCount > 0 && (
                <Badge variant="outline" className="px-2 py-1 border-orange-200 text-orange-700">
                  {actionRequiredCount} action required
                </Badge>
              )}
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                Mark All Read
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
              <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
              <TabsTrigger value="action_required">Action Required</TabsTrigger>
              <TabsTrigger value="dean_review">Dean Review</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="contracts">Contracts</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              <div className="h-[600px] overflow-y-auto pr-4">
                <div className="space-y-4">
                  {filterNotifications(activeTab).map((notification, index) => (
                    <div key={notification.id}>
                      <div
                        className={`p-4 rounded-lg border transition-all hover:shadow-md cursor-pointer ${
                          !notification.isRead ? "bg-blue-50 border-blue-200" : "bg-white border-gray-200"
                        }`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 mt-1">{getNotificationIcon(notification.type)}</div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3
                                    className={`font-semibold text-sm ${
                                      !notification.isRead ? "text-gray-900" : "text-gray-700"
                                    }`}
                                  >
                                    {notification.title}
                                  </h3>
                                  {!notification.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                                </div>

                                <p className="text-sm text-gray-600 mb-2">{notification.message}</p>

                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                  <div className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    <span className="font-medium">{notification.studentName}</span>
                                    <span>({notification.studentId})</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{notification.timestamp}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-2">
                                <Badge variant="outline" className={`text-xs ${getPriorityColor(notification.priority)}`}>
                                  {notification.priority.toUpperCase()}
                                </Badge>
                                {notification.actionRequired && (
                                  <Badge variant="outline" className="text-xs border-orange-200 text-orange-700">
                                    Action Required
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {notification.actionRequired && (
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <div className="flex gap-2">
                                  <Button size="sm" variant="default">
                                    Review
                                  </Button>
                                  <Button size="sm" variant="outline">
                                    View Details
                                  </Button>
                                  <Button size="sm" variant="ghost">
                                    Assign
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Separator */}
                      {index < filterNotifications(activeTab).length - 1 && <hr className="my-2 border-t border-gray-200" />}
                    </div>
                  ))}

                  {filterNotifications(activeTab).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium mb-2">No notifications found</p>
                      <p className="text-sm">{"You're all caught up!"}</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
