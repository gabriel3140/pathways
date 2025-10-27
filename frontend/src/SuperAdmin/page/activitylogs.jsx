"use client"

import React from "react"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Clock, Download, Eye, Filter, Search, Settings, User, FileText } from "lucide-react"
import { Badge } from "@/components/ui/badge"

// Sample activity data
const activities = [
  {
    id: 1,
    time: "16:45:00",
    activity: "Session Login",
    page: "Dashboard",
    category: "Authentication",
    duration: "2h 15m",
    details: "Logged in from trusted device",
  },
  {
    id: 2,
    time: "16:40:00",
    activity: "Report Generated",
    page: "Analytics Dashboard",
    category: "Reports",
    duration: "5m",
    details: "Generated monthly user activity report",
  },
  {
    id: 3,
    time: "16:35:00",
    activity: "Page Visit",
    page: "User Management",
    category: "Navigation",
    duration: "12m",
    details: "Reviewed user accounts and permissions",
  },
  {
    id: 4,
    time: "16:20:00",
    activity: "Settings Changed",
    page: "System Settings",
    category: "Configuration",
    duration: "8m",
    details: "Updated notification preferences",
  },
  {
    id: 5,
    time: "16:10:00",
    activity: "API Key Generated",
    page: "API Management",
    category: "Security",
    duration: "3m",
    details: "Created new API key for integration service",
  },
  {
    id: 6,
    time: "15:55:00",
    activity: "User Account Modified",
    page: "User Management",
    category: "User Administration",
    duration: "7m",
    details: "Modified permissions for user sarah@company.com",
  },
  {
    id: 7,
    time: "15:40:00",
    activity: "Database Backup",
    page: "Database Management",
    category: "Maintenance",
    duration: "15m",
    details: "Initiated manual backup of production database",
  },
  {
    id: 8,
    time: "15:25:00",
    activity: "Security Alert Review",
    page: "Security Dashboard",
    category: "Security",
    duration: "10m",
    details: "Reviewed and dismissed false positive alerts",
  },
  {
    id: 9,
    time: "15:10:00",
    activity: "Content Published",
    page: "Content Management",
    category: "Publishing",
    duration: "8m",
    details: "Published new help documentation",
  },
  {
    id: 10,
    time: "14:55:00",
    activity: "System Maintenance",
    page: "System Control",
    category: "Maintenance",
    duration: "25m",
    details: "Scheduled system maintenance for tonight",
  },
]

// Category badge colors
const categoryColors = {
  Authentication: "bg-blue-100 text-blue-800 border-blue-200",
  Reports: "bg-green-100 text-green-800 border-green-200",
  Navigation: "bg-blue-100 text-blue-800 border-blue-200",
  Configuration: "bg-purple-100 text-purple-800 border-purple-200",
  Security: "bg-red-100 text-red-800 border-red-200",
  "User Administration": "bg-orange-100 text-orange-800 border-orange-200",
  Maintenance: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Publishing: "bg-teal-100 text-teal-800 border-teal-200",
}

// Activity icons
const activityIcons = {
  "Session Login": <User className="h-4 w-4" />,
  "Report Generated": <FileText className="h-4 w-4" />,
  "Page Visit": <Eye className="h-4 w-4" />,
  "Settings Changed": <Settings className="h-4 w-4" />,
}

export default function PersonalActivityLog() {
  const [searchTerm, setSearchTerm] = useState("")
  const [activityType, setActivityType] = useState("all")
  const [category, setCategory] = useState("all")
  const [dateRange, setDateRange] = useState("")

  // Get unique activity types and categories
  const activityTypes = ["all", ...new Set(activities.map((a) => a.activity))]
  const categories = ["all", ...new Set(activities.map((a) => a.category))]

  // Filter activities based on search and filters
  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      searchTerm === "" ||
      activity.activity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.page.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = activityType === "all" || activity.activity === activityType
    const matchesCategory = category === "all" || activity.category === category

    return matchesSearch && matchesType && matchesCategory
  })

  // Calculate metrics
  const totalSessions = 3
  const timeSpent = "8h 23m"
  const pagesVisited = 7

  const getActivityIcon = (activity) => {
    return activityIcons[activity] || <Clock className="h-4 w-4" />
  }

  return (
     <div className="flex flex-col h-screen">
      <Header/>

      <div className="flex flex-1">
        <Sidebar/>
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Activity Log</h1>
        <p className="text-muted-foreground mt-1">Track your personal admin activities and usage patterns</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Sessions</p>
              <h2 className="text-3xl font-bold mt-1">{totalSessions}</h2>
              <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
            </div>
            <User className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Time Spent</p>
              <h2 className="text-3xl font-bold mt-1">{timeSpent}</h2>
              <p className="text-xs text-muted-foreground mt-1">Active time</p>
            </div>
            <Clock className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pages Visited</p>
              <h2 className="text-3xl font-bold mt-1">{pagesVisited}</h2>
              <p className="text-xs text-muted-foreground mt-1">Unique pages</p>
            </div>
            <Eye className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Filters</h2>
              <p className="text-sm text-muted-foreground">Filter your personal activities by various criteria</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Search</p>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Activity Type</p>
                <Select value={activityType} onValueChange={setActivityType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All activities" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {activityTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type === "all" ? "All activities" : type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Category</p>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat === "all" ? "All categories" : cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Date Range</p>
                <Input type="date" value={dateRange} onChange={(e) => setDateRange(e.target.value)} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Table */}
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-semibold">Your Activities</h2>
              <p className="text-sm text-muted-foreground">
                Showing {filteredActivities.length} of {activities.length} activities
              </p>
            </div>
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead>Page/Location</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell className="font-mono">{activity.time}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getActivityIcon(activity.activity)}
                        {activity.activity}
                      </div>
                    </TableCell>
                    <TableCell>{activity.page}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${
                          categoryColors[activity.category] || "bg-gray-100 text-gray-800 border-gray-200"
                        }`}
                      >
                        {activity.category}
                      </Badge>
                    </TableCell>
                    <TableCell>{activity.duration}</TableCell>
                    <TableCell className="max-w-xs truncate">{activity.details}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
    </div>
    </div>
  )
}
