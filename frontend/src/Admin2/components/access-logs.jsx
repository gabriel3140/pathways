"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download } from 'lucide-react'

const mockLogs = [
  {
    id: "1",
    partnerId: "1",
    partnerName: "TechCorp Industries",
    action: "API_CALL",
    resource: "/api/data/reports",
    timestamp: "2024-01-15 14:30:25",
    ipAddress: "192.168.1.100",
    userAgent: "TechCorp-Client/1.0",
    status: "success"
  },
  {
    id: "2",
    partnerId: "2",
    partnerName: "Innovation Labs",
    action: "LOGIN",
    resource: "/dashboard",
    timestamp: "2024-01-15 13:45:12",
    ipAddress: "10.0.0.50",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    status: "success"
  },
  {
    id: "3",
    partnerId: "3",
    partnerName: "Global Solutions",
    action: "API_CALL",
    resource: "/api/data/export",
    timestamp: "2024-01-15 12:20:08",
    ipAddress: "172.16.0.25",
    userAgent: "GlobalSol-API/2.1",
    status: "blocked"
  },
  {
    id: "4",
    partnerId: "1",
    partnerName: "TechCorp Industries",
    action: "DATA_EXPORT",
    resource: "/api/export/analytics",
    timestamp: "2024-01-15 11:15:33",
    ipAddress: "192.168.1.100",
    userAgent: "TechCorp-Client/1.0",
    status: "success"
  },
  {
    id: "5",
    partnerId: "4",
    partnerName: "Future Systems",
    action: "LOGIN",
    resource: "/dashboard",
    timestamp: "2024-01-15 10:30:45",
    ipAddress: "203.0.113.10",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    status: "failed"
  }
]

export function AccessLogs({ partners }) {
  const [logs, setLogs] = useState(mockLogs)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [actionFilter, setActionFilter] = useState("all")
  const [partnerFilter, setPartnerFilter] = useState("all")

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.resource.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || log.status === statusFilter
    const matchesAction = actionFilter === "all" || log.action === actionFilter
    const matchesPartner = partnerFilter === "all" || log.partnerId === partnerFilter
    return matchesSearch && matchesStatus && matchesAction && matchesPartner
  })

  const getStatusBadge = (status) => {
    const variants = {
      success: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      blocked: "bg-orange-100 text-orange-800"
    }
    return <Badge className={variants[status]}>{status}</Badge>
  }

  const getActionBadge = (action) => {
    const variants = {
      LOGIN: "bg-blue-100 text-blue-800",
      API_CALL: "bg-purple-100 text-purple-800",
      DATA_EXPORT: "bg-indigo-100 text-indigo-800",
      LOGOUT: "bg-gray-100 text-gray-800"
    }
    return <Badge variant="outline" className={variants[action] || ""}>{action}</Badge>
  }

  const exportLogs = () => {
    const csvContent = [
      ["Timestamp", "Partner", "Action", "Resource", "Status"].join(","),  // IP Address removed
      ...filteredLogs.map(log => [
        log.timestamp,
        log.partnerName,
        log.action,
        log.resource,
        log.status
      ].join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `access-logs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const uniqueActions = [...new Set(logs.map(log => log.action))]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Access Logs</CardTitle>
              <CardDescription>
                Monitor partner access activities and security events
              </CardDescription>
            </div>
            <Button className="bg-gray-200" onClick={exportLogs}>
              <Download className="mr-2 h-4 w-4" />
              Export Logs
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={partnerFilter} onValueChange={setPartnerFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by partner" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Partners</SelectItem>
                {partners.map((partner) => (
                  <SelectItem key={partner.id} value={partner.id}>
                    {partner.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Actions</SelectItem>
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Logs Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Status</TableHead>
                {/* IP Address column removed */}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-sm">{log.timestamp}</TableCell>
                  <TableCell>{log.partnerName}</TableCell>
                  <TableCell>{getActionBadge(log.action)}</TableCell>
                  <TableCell className="font-mono text-sm">{log.resource}</TableCell>
                  <TableCell>{getStatusBadge(log.status)}</TableCell>
                  {/* IP Address cell removed */}
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredLogs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No access logs found matching the current filters.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
