"use client"

import { useState } from "react"
import Studentsnavbar from '../components/studentsnavbar'
import Footer from '../components/footer'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, CheckCircle, XCircle, MapPin, Megaphone, Clock } from "lucide-react"

const mockNotifications = [
  {
    id: "1",
    type: "recommendation",
    title: "New Job Recommendations Available",
    message: "Based on your profile, we found 5 new job opportunities that match your skills in Software Development.",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    isRead: false,
  },
  {
    id: "2",
    type: "document_approved",
    title: "Resume Approved",
    message: "Your updated resume has been reviewed and approved. It's now visible to potential employers.",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    isRead: false,
  },
  {
    id: "3",
    type: "placement",
    title: "Interview Scheduled",
    message:
      "You have been selected for an interview with TechCorp for the Senior Developer position on Friday at 2:00 PM.",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    isRead: true,
  },
  {
    id: "4",
    type: "document_rejected",
    title: "Portfolio Needs Updates",
    message: "Your portfolio submission requires some revisions. Please check the feedback section and resubmit.",
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    isRead: true,
  },
  {
    id: "5",
    type: "system",
    title: "System Maintenance Notice",
    message:
      "Scheduled maintenance will occur this Sunday from 2:00 AM to 4:00 AM EST. Some features may be temporarily unavailable.",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    isRead: true,
  },
]

function getNotificationIcon(type) {
  switch (type) {
    case "recommendation":
      return <Bell className="h-5 w-5 text-blue-500" />
    case "document_approved":
      return <CheckCircle className="h-5 w-5 text-green-500" />
    case "document_rejected":
      return <XCircle className="h-5 w-5 text-red-500" />
    case "placement":
      return <MapPin className="h-5 w-5 text-purple-500" />
    case "system":
      return <Megaphone className="h-5 w-5 text-orange-500" />
    default:
      return <Bell className="h-5 w-5 text-muted-foreground" />
  }
}

function getNotificationBadge(type) {
  switch (type) {
    case "recommendation":
      return (
        <Badge variant="secondary" className="bg-blue-100 text-blue-700">
          Recommendation
        </Badge>
      )
    case "document_approved":
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-700">
          Approved
        </Badge>
      )
    case "document_rejected":
      return (
        <Badge variant="secondary" className="bg-red-100 text-red-700">
          Rejected
        </Badge>
      )
    case "placement":
      return (
        <Badge variant="secondary" className="bg-purple-100 text-purple-700">
          Placement
        </Badge>
      )
    case "system":
      return (
        <Badge variant="secondary" className="bg-orange-100 text-orange-700">
          System
        </Badge>
      )
    default:
      return null
  }
}

function formatTimestamp(timestamp) {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (days > 0) {
    return `${days} day${days > 1 ? "s" : ""} ago`
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? "s" : ""} ago`
  } else {
    return "Just now"
  }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications)
  const unreadCount = notifications.filter((n) => !n.isRead).length

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, isRead: true } : notification)),
    )
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, isRead: true })))
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Studentsnavbar />

      <div className="bg-yellow-400 py-2">
        <div className="container mx-auto px-4">
          <nav className="text-right space-x-8">
            <a href="/internship" className="hover:underline font-medium">
              Internship
            </a>
            <a href="/studentevaluation" className="hover:underline font-medium">
              Evaluation
            </a>
            <a href="/partners2" className="hover:underline font-medium">
              Industry Partners
            </a>
          </nav>
        </div>
      </div>

      <div className="flex-1 bg-background">
        <main className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 py-8 flex-1">
          <div className="w-full space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Bell className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">Notifications</h1>
              </div>
              <p className="text-muted-foreground">
                Stay updated with recommendation results, document approvals/rejections, placement updates, and system-wide announcements.
              </p>
            </div>

            {unreadCount > 0 && (
              <div className="flex justify-end">
                <Button onClick={markAllAsRead} variant="outline">
                  Mark all as read ({unreadCount})
                </Button>
              </div>
            )}

            {notifications.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No notifications</h3>
                  <p className="text-muted-foreground text-center">
                    You're all caught up! New notifications will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {notifications.map((notification) => (
                  <Card
                    key={notification.id}
                    className={`flex flex-col h-full transition-all hover:shadow-md ${
                      !notification.isRead ? "border-l-4 border-l-primary bg-primary/5" : ""
                    }`}
                  >
                    <CardHeader className="pb-3 flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <CardTitle className="text-lg">{notification.title}</CardTitle>
                              {!notification.isRead && <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0" />}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              {formatTimestamp(notification.timestamp)}
                              {getNotificationBadge(notification.type)}
                            </div>
                          </div>
                        </div>
                        {!notification.isRead && (
                          <Button className="bg-gray-200" variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 flex-1 flex flex-col justify-between">
                      <p className="text-muted-foreground leading-relaxed">{notification.message}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
