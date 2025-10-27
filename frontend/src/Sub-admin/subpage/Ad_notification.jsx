"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { formatDistanceToNow } from "date-fns"
import { FileText, CheckCircle, Megaphone } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const NotificationContext = createContext(undefined)

function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider")
  }
  return context
}

const initialNotifications = [
  {
    id: "1",
    type: "submission",
    title: "New Document Submission",
    message: "John Doe submitted the document for On the Job Training application",
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    read: false,
    priority: "medium",
    metadata: {
      studentName: "John Doe",
      courseName: "Mathematics", // keep or customize as needed
      documentName: "OJT Application Document #3",
    },
  },
  {
    id: "2",
    type: "evaluation",
    title: "Pending Evaluation",
    message: "Physics Lab Report document by Sarah Wilson requires evaluation",
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: false,
    priority: "high",
    metadata: {
      studentName: "Sarah Wilson",
      courseName: "Physics",
      documentName: "OJT Application Document for Physics",
    },
  },
  {
    id: "4",
    type: "announcement",
    title: "System Announcement",
    message: "Scheduled maintenance on Sunday 2-4 PM",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: true,
    priority: "medium",
    metadata: {
      adminName: "System Administrator",
    },
  },
  {
    id: "5",
    type: "announcement",
    title: "New Policy Update",
    message: "Updated grading policy effective next semester",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    read: false,
    priority: "low",
    metadata: {
      adminName: "Dr. Smith",
    },
  },
]

function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(initialNotifications)

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    )
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })))
  }

  const addNotification = (newNotification) => {
    const notification = {
      ...newNotification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false,
    }
    setNotifications((prev) => [notification, ...prev])
  }

  // Simulate real-time notifications
  useEffect(() => {
    const interval = setInterval(() => {
      const mockNotifications = [
        {
          type: "submission",
          title: "New Document Submission",
          message: "Emma Davis submitted the OJT application document",
          priority: "medium",
          metadata: {
            studentName: "Emma Davis",
            courseName: "Chemistry",
            documentName: "OJT Application Document - Chemistry Lab",
          },
        },
        {
          type: "evaluation",
          title: "Evaluation Reminder",
          message: "Biology Quiz document by Alex Brown needs grading",
          priority: "high",
          metadata: {
            studentName: "Alex Brown",
            courseName: "Biology",
            documentName: "OJT Application Document for Biology Quiz",
          },
        },
      ]

      if (Math.random() > 0.7) {
        const randomNotification =
          mockNotifications[Math.floor(Math.random() * mockNotifications.length)]
        addNotification(randomNotification)
      }
    }, 45000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <NotificationContext.Provider
          value={{
            notifications,
            unreadCount,
            markAsRead,
            markAllAsRead,
            addNotification,
          }}
        >
          {children}
        </NotificationContext.Provider>
      </div>
    </div>
  )
}

const typeConfig = {
  submission: {
    icon: FileText,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    label: "Submission",
  },
  evaluation: {
    icon: CheckCircle,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    label: "Evaluation",
  },
  announcement: {
    icon: Megaphone,
    color: "text-green-600",
    bgColor: "bg-green-50",
    label: "Announcement",
  },
}

const priorityConfig = {
  low: "border-gray-200",
  medium: "border-yellow-200",
  high: "border-red-200",
}

function NotificationItem({ notification, onClick }) {
  const { markAsRead } = useNotifications()
  const config = typeConfig[notification.type]
  const Icon = config.icon

  const handleClick = () => {
    if (!notification.read) {
      markAsRead(notification.id)
    }
    if (onClick) onClick()
  }

  return (
    <div
      className={cn(
        "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50",
        priorityConfig[notification.priority],
        !notification.read && "bg-blue-50/30 border-blue-200",
      )}
      onClick={handleClick}
    >
      <div className="flex items-start space-x-3">
        <div className={cn("p-1.5 rounded-full", config.bgColor)}>
          <Icon className={cn("h-4 w-4", config.color)} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <Badge variant="outline" className="text-xs">
              {config.label}
            </Badge>
            {notification.priority === "high" && (
              <Badge variant="destructive" className="text-xs">
                High Priority
              </Badge>
            )}
          </div>

          <h4 className={cn("text-sm font-medium text-gray-900 mb-1", !notification.read && "font-semibold")}>
            {notification.title}
          </h4>

          <p className="text-xs text-gray-600 mb-2">{notification.message}</p>

          {notification.metadata && (
            <div className="text-xs text-gray-500 space-y-1">
              {notification.metadata.studentName && <div>Student: {notification.metadata.studentName}</div>}
              {notification.metadata.courseName && <div>Course: {notification.metadata.courseName}</div>}
              {notification.metadata.documentName && <div>Document: {notification.metadata.documentName}</div>}
              {notification.metadata.adminName && <div>From: {notification.metadata.adminName}</div>}
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400">
              {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
            </span>
            {!notification.read && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
          </div>
        </div>
      </div>
    </div>
  )
}

function NotificationCenter() {
  const { notifications, unreadCount, markAllAsRead } = useNotifications()

  const submissionNotifications = notifications.filter((n) => n.type === "submission")
  const evaluationNotifications = notifications.filter((n) => n.type === "evaluation")
  const announcementNotifications = notifications.filter((n) => n.type === "announcement")

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Notifications
              {unreadCount > 0 && <Badge variant="secondary">{unreadCount} new</Badge>}
            </CardTitle>
            <CardDescription>Stay updated with latest activities</CardDescription>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Clear all
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-2 mt-4">
            <div className="max-h-96 overflow-y-auto space-y-1">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))
              ) : (
                <div className="text-center text-gray-500 text-sm py-8">No notifications</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="unread" className="space-y-2 mt-4">
            <div className="max-h-96 overflow-y-auto space-y-1">
              {notifications.filter((n) => !n.read).length > 0 ? (
                notifications
                  .filter((n) => !n.read)
                  .map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} />
                  ))
              ) : (
                <div className="text-center text-gray-500 text-sm py-8">No unread notifications</div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 pt-4 border-t space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Quick Stats</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex justify-between">
              <span>Submissions:</span>
              <Badge variant="outline" className="text-xs">
                {submissionNotifications.length}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span>Evaluations:</span>
              <Badge variant="outline" className="text-xs">
                {evaluationNotifications.length}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span>Announcements:</span>
              <Badge variant="outline" className="text-xs">
                {announcementNotifications.length}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  return (
    <NotificationProvider>
      <div className="min-h-screen bg-gray-50">
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Dashboard Overview</CardTitle>
                  <CardDescription>Monitor student activities and administrative tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">24</div>
                      <div className="text-sm text-gray-600">New Submissions</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">8</div>
                      <div className="text-sm text-gray-600">Pending Reviews</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">12</div>
                      <div className="text-sm text-gray-600">Announcements</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest document submissions and system updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">New document submitted by John Doe</p>
                        <p className="text-xs text-gray-500">Mathematics - OJT Application Document #3</p>
                      </div>
                      <span className="text-xs text-gray-400">2 min ago</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Evaluation pending for Physics Lab Report document</p>
                        <p className="text-xs text-gray-500">Submitted by Sarah Wilson</p>
                      </div>
                      <span className="text-xs text-gray-400">15 min ago</span>
                    </div>
                    {/* Removed flagged/plagiarism recent activity */}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <NotificationCenter />
            </div>
          </div>
        </main>
      </div>
    </NotificationProvider>
  )
}
