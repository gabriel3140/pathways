"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Bell, Users, FileText, Briefcase, Check, X, Eye, Clock, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const mockNotifications = [
  {
    id: "1",
    type: "application",
    title: "New Student Application",
    message: "Sarah Johnson has submitted an application for Software Engineering Internship at TechCorp",
    timestamp: "2 minutes ago",
    isRead: false,
    priority: "high",
    studentName: "Sarah Johnson",
    opportunityTitle: "Software Engineering Internship at TechCorp",
  },
  {
    id: "2",
    type: "evaluation",
    title: "Pending Evaluation",
    message: "Application from Michael Chen requires your evaluation for Data Science Role",
    timestamp: "15 minutes ago",
    isRead: false,
    priority: "medium",
    studentName: "Michael Chen",
    evaluatorName: "Dr. Smith",
  },
  {
    id: "3",
    type: "opportunity",
    title: "Opportunity Update",
    message: "Marketing Internship at StartupXYZ has been updated with new requirements",
    timestamp: "1 hour ago",
    isRead: true,
    priority: "low",
    opportunityTitle: "Marketing Internship at StartupXYZ",
  },
  {
    id: "4",
    type: "application",
    title: "Application Deadline Reminder",
    message: "Reminder: 3 applications for Frontend Developer position expire in 24 hours",
    timestamp: "2 hours ago",
    isRead: false,
    priority: "high",
    opportunityTitle: "Frontend Developer Position",
  },
  {
    id: "5",
    type: "evaluation",
    title: "Evaluation Completed",
    message: "Your evaluation for Emma Wilson has been submitted successfully",
    timestamp: "3 hours ago",
    isRead: true,
    priority: "low",
    studentName: "Emma Wilson",
  },
  {
    id: "6",
    type: "opportunity",
    title: "New Opportunity Listed",
    message: "UX Designer Internship at DesignStudio has been added to the platform",
    timestamp: "5 hours ago",
    isRead: false,
    priority: "medium",
    opportunityTitle: "UX Designer Internship at DesignStudio",
  },
]

export default function NotificationPage() {
  const [notifications, setNotifications] = useState(mockNotifications)
  const [activeTab, setActiveTab] = useState("all")

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const getNotificationIcon = (type) => {
    switch (type) {
      case "application":
        return <Users className="h-5 w-5 text-blue-600" />
      case "evaluation":
        return <FileText className="h-5 w-5 text-orange-600" />
      case "opportunity":
        return <Briefcase className="h-5 w-5 text-green-600" />
      default:
        return <Bell className="h-5 w-5 text-gray-600" />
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

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, isRead: true } : notification))
    )
  }

  const markAsUnread = (id) => {
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, isRead: false } : notification))
    )
  }

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
  }

  const filteredNotifications = notifications.filter((notification) => {
    if (activeTab === "all") return true
    if (activeTab === "unread") return !notification.isRead
    return notification.type === activeTab
  })

  const getTabCount = (tab) => {
    if (tab === "all") return notifications.length
    if (tab === "unread") return unreadCount
    return notifications.filter((n) => n.type === tab).length
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 bg-gray-50 p-4 overflow-auto">
          <div className="max-w-4xl mx-auto min-h-full flex flex-col">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="relative">
                  <Bell className="h-8 w-8 text-blue-600" />
                  {unreadCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                      {unreadCount}
                    </Badge>
                  )}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">System Notifications</h1>
                  <p className="text-gray-600">
                    Stay updated with student applications, evaluations, and opportunities
                  </p>
                </div>
              </div>
            </div>

            {/* Notification Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
              <TabsList className="grid w-full grid-cols-5 mb-6">
                <TabsTrigger value="all" className="flex items-center gap-2">
                  All ({getTabCount("all")})
                </TabsTrigger>
                <TabsTrigger value="unread" className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Unread ({getTabCount("unread")})
                </TabsTrigger>
                <TabsTrigger value="application" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Applications ({getTabCount("application")})
                </TabsTrigger>
                <TabsTrigger value="evaluation" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Evaluations ({getTabCount("evaluation")})
                </TabsTrigger>
                <TabsTrigger value="opportunity" className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Opportunities ({getTabCount("opportunity")})
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="space-y-4 flex-1 overflow-auto">
                {filteredNotifications.length === 0 ? (
                  <Card className="h-full flex items-center justify-center">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Bell className="h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No notifications</h3>
                      <p className="text-gray-600 text-center">
                        {activeTab === "unread"
                          ? "You're all caught up! No unread notifications."
                          : `No ${activeTab === "all" ? "" : activeTab} notifications at the moment.`}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredNotifications.map((notification) => (
                    <Card
                      key={notification.id}
                      className={`transition-all hover:shadow-md ${
                        !notification.isRead ? "border-l-4 border-l-blue-500 bg-blue-50/30" : ""
                      }`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 mt-1">{getNotificationIcon(notification.type)}</div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                                <Badge variant="outline" className={`text-xs ${getPriorityColor(notification.priority)}`}>
                                  {notification.priority}
                                </Badge>
                                {!notification.isRead && <div className="h-2 w-2 bg-blue-500 rounded-full"></div>}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-gray-500">
                                <Clock className="h-4 w-4" />
                                {notification.timestamp}
                              </div>
                            </div>

                            <p className="text-gray-700 mb-4 leading-relaxed">{notification.message}</p>

                            {/* Additional Info */}
                            <div className="flex items-center gap-4 mb-4">
                              {notification.studentName && (
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage
                                      src={`/placeholder.svg?height=24&width=24&text=${notification.studentName.charAt(0)}`}
                                    />
                                    <AvatarFallback className="text-xs">{notification.studentName.charAt(0)}</AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm text-gray-600">{notification.studentName}</span>
                                </div>
                              )}
                              {notification.opportunityTitle && (
                                <Badge variant="secondary" className="text-xs">
                                  {notification.opportunityTitle}
                                </Badge>
                              )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2">
                              <Button size="sm" variant="outline">
                                <Eye className="h-4 w-4 mr-1" />
                                View Details
                              </Button>

                              {notification.isRead ? (
                                <Button size="sm" variant="ghost" onClick={() => markAsUnread(notification.id)}>
                                  Mark Unread
                                </Button>
                              ) : (
                                <Button size="sm" variant="ghost" onClick={() => markAsRead(notification.id)}>
                                  <Check className="h-4 w-4 mr-1" />
                                  Mark Read
                                </Button>
                              )}

                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => deleteNotification(notification.id)}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Dismiss
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
