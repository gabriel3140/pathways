"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Calendar,
  Clock,
  FileText,
  User,
  Bell,
  CheckCircle,
  AlertCircle,
  Upload,
  ChevronDown,
  ChevronRight,
} from "lucide-react"
import { useState } from "react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const moduleIcons = {
  "Profile Setup": User,
  "Smart Matching": CheckCircle,
  "Application Submission": Upload,
  "Application Status": AlertCircle,
  "Document Management": FileText,
  "Post-Internship Assessment": FileText,
  Notification: Bell,
}

const statusColors = {
  completed: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  failed: "bg-red-100 text-red-800 border-red-200",
}

export function ActivityLogsList({ logs }) {
  const [expandedItems, setExpandedItems] = useState(new Set())

  const toggleExpanded = (id) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedItems(newExpanded)
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  if (logs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No activities found</h3>
          <p className="text-muted-foreground text-center">
            No activities match your current filters. Try adjusting your search criteria.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Timeline</CardTitle>
        <CardDescription>Detailed log of all student activities across internship modules</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {logs.map((log) => {
            const IconComponent = moduleIcons[log.module] || FileText
            const { date, time } = formatTimestamp(log.timestamp)
            const isExpanded = expandedItems.has(log.id)

            return (
              <Collapsible key={log.id} open={isExpanded} onOpenChange={() => toggleExpanded(log.id)}>
                <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <IconComponent className="w-5 h-5 text-primary" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-foreground">{log.action}</h4>
                            <Badge variant="outline" className="text-xs">
                              {log.module}
                            </Badge>
                            <Badge variant="outline" className={`text-xs ${statusColors[log.status]}`}>
                              {log.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{log.description}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {date}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {time}
                            </div>
                          </div>
                        </div>

                        {log.details && (
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="flex-shrink-0">
                              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                              Details
                            </Button>
                          </CollapsibleTrigger>
                        )}
                      </div>
                    </div>
                  </div>

                  {log.details && (
                    <CollapsibleContent className="mt-4">
                      <div className="ml-14 p-4 bg-muted/30 rounded-lg">
                        <h5 className="font-medium mb-2">Activity Details</h5>
                        <div className="space-y-2 text-sm">
                          {Object.entries(log.details).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-muted-foreground capitalize">
                                {key.replace(/([A-Z])/g, " $1").trim()}:
                              </span>
                              <span className="font-medium">
                                {Array.isArray(value) ? value.join(", ") : String(value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CollapsibleContent>
                  )}
                </div>
              </Collapsible>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
