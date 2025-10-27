"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Bell,
  BookMarkedIcon as MarkAsRead,
  Clock,
  FileText,
  Megaphone,
  CheckCircle,
  Plus,
  Users,
  Send,
} from "lucide-react"

const NotificationCreator = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "announcement",
    priority: "medium",
    targetRoles: [],
    scheduleType: "immediate",
    scheduledDate: "",
    scheduledTime: "",
  })

  const [submitStatus, setSubmitStatus] = useState(null) // { type: 'success' | 'error', message: string }

  const roles = ["Adviser", "Student", "AILPO Coordinator", "Dean", "Partners"]

  const handleRoleToggle = (role) => {
    setFormData((prev) => ({
      ...prev,
      targetRoles: prev.targetRoles.includes(role)
        ? prev.targetRoles.filter((r) => r !== role)
        : [...prev.targetRoles, role],
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Simple validation: at least one role selected
    if (formData.targetRoles.length === 0) {
      setSubmitStatus({ type: "error", message: "Please select at least one target role." })
      return
    }

    // Simulate notification "sending", replace with actual sending logic
    console.log("Creating notification:", formData)

    // On success:
    setSubmitStatus({ type: "success", message: "Notification sent successfully!" })

    // Reset form
    setFormData({
      title: "",
      description: "",
      type: "announcement",
      priority: "medium",
      targetRoles: [],
      scheduleType: "immediate",
      scheduledDate: "",
      scheduledTime: "",
    })

    // Hide message after 3 seconds
    setTimeout(() => {
      setSubmitStatus(null)
    }, 3000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-accent/10 rounded-lg">
          <Plus className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Create New Notification</h2>
          <p className="text-sm text-muted-foreground">Send alerts and announcements to specific user roles</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {submitStatus && (
          <div
            className={`p-3 rounded-md text-white ${
              submitStatus.type === "success" ? "bg-green-600" : "bg-red-600"
            }`}
          >
            {submitStatus.message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Basic Details */}
          <div>
            <div className="mb-6">
              <Label htmlFor="title" className="block mb-2">
                Notification Title
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Enter notification title..."
                required
              />
            </div>

            <div className="mb-6">
              <Label htmlFor="description" className="block mb-2">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Enter detailed description..."
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="type" className="block mb-2">
                  Notification Type
                </Label>
                <Select
                  id="type"
                  value={formData.type}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value }))}
                >
                  <SelectTrigger className="h-10 px-3 py-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="announcement">Announcement</SelectItem>
                    <SelectItem value="application-status">Application Status</SelectItem>
                    <SelectItem value="document-review">Document Review</SelectItem>
                    <SelectItem value="contract-expiration">Contract Expiration</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority" className="block mb-2">
                  Priority Level
                </Label>
                <Select
                  id="priority"
                  value={formData.priority}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger className="h-10 px-3 py-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Right Column - Targeting & Scheduling */}
          <div>
            <div className="mb-6">
              <Label className="block mb-2">Target Roles</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {roles.map((role) => (
                  <Button
                    key={role}
                    type="button"
                    size="sm"
                    onClick={() => handleRoleToggle(role)}
                    className={`justify-start rounded-md px-3 py-1 border transition-colors duration-150 ${
                      formData.targetRoles.includes(role)
                        ? "bg-gray-300 text-gray-800 border-gray-300"
                        : "bg-transparent text-gray-600 border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    {role}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <Label htmlFor="scheduleType" className="block mb-2">
                Schedule Type
              </Label>
              <Select
                id="scheduleType"
                value={formData.scheduleType}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, scheduleType: value }))}
              >
                <SelectTrigger className="h-10 px-3 py-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="immediate">Send Immediately</SelectItem>
                  <SelectItem value="scheduled">Schedule for Later</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.scheduleType === "scheduled" && (
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="scheduledDate" className="block mb-2">
                    Date
                  </Label>
                  <Input
                    id="scheduledDate"
                    type="date"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, scheduledDate: e.target.value }))}
                    required={formData.scheduleType === "scheduled"}
                  />
                </div>
                <div>
                  <Label htmlFor="scheduledTime" className="block mb-2">
                    Time
                  </Label>
                  <Input
                    id="scheduledTime"
                    type="time"
                    value={formData.scheduledTime}
                    onChange={(e) => setFormData((prev) => ({ ...prev, scheduledTime: e.target.value }))}
                    required={formData.scheduleType === "scheduled"}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" variant="outline">
            Save as Draft
          </Button>
          <Button type="submit" className="bg-gray-200 gap-2">
            <Send className="h-4 w-4" />
            {formData.scheduleType === "immediate" ? "Send Now" : "Schedule Notification"}
          </Button>
        </div>
      </form>
    </div>
  )
}

const NotificationCard = ({ notification }) => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "success":
        return "text-green-600 bg-green-50 border-green-200"
      case "low":
        return "text-blue-600 bg-blue-50 border-blue-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case "contract-expiration":
        return <Clock className="h-5 w-5" />
      case "document-review":
        return <FileText className="h-5 w-5" />
      case "application-status":
        return <CheckCircle className="h-5 w-5" />
      case "announcement":
        return <Megaphone className="h-5 w-5" />
      default:
        return <Bell className="h-5 w-5" />
    }
  }

  const formatTimestamp = (timestamp) => {
    const now = new Date()
    const diff = now.getTime() - timestamp.getTime()
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 60) {
      return `${minutes}m ago`
    } else if (hours < 24) {
      return `${hours}h ago`
    } else {
      return `${days}d ago`
    }
  }

  return (
    <Card
      className={`transition-all duration-200 hover:shadow-md ${
        !notification.isRead ? "border-l-4 border-l-accent" : ""
      }`}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className={`p-2 rounded-lg ${getPriorityColor(notification.priority)}`}>
            {getTypeIcon(notification.type)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-semibold ${!notification.isRead ? "text-foreground" : "text-muted-foreground"}`}>
                    {notification.title}
                  </h3>
                  {!notification.isRead && <div className="w-2 h-2 bg-accent rounded-full"></div>}
                </div>

                <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{notification.description}</p>

                <div className="flex items-center gap-4">
                  <Badge variant="outline" className={getPriorityColor(notification.priority)}>
                    {notification.priority}
                  </Badge>

                  <span className="text-xs text-muted-foreground">{formatTimestamp(notification.timestamp)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {notification.actionLabel && (
                  <Button size="sm" variant="outline" onClick={notification.onAction} className="bg-transparent">
                    {notification.actionLabel}
                  </Button>
                )}

                {!notification.isRead && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={notification.onMarkAsRead}
                    className="bg-green-200 text-muted-foreground hover:text-foreground"
                  >
                    Mark as Read
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function NotificationModule() {
  const [notifications, setNotifications] = useState([])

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
    <div className="flex flex-col h-screen">
      <Header />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Bell className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Notification & Alert Module</h1>
                <p className="text-muted-foreground">
                  Manage alerts for application status, document reviews, and announcements
                </p>
              </div>
            </div>

            <Card>
              <CardContent className="p-6">
                <NotificationCreator />
              </CardContent>
            </Card>

            {unreadCount > 0 && (
              <div className="flex justify-end">
                <Button onClick={markAllAsRead} variant="outline" className="gap-2 bg-transparent">
                  <MarkAsRead className="h-4 w-4" />
                  Mark All as Read
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
