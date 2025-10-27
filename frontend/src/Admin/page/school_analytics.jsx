"use client"

import { useState } from "react"
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Download, Filter, TrendingUp, Users, Briefcase, Building2,
  ArrowUpRight, ArrowDownRight
} from "lucide-react"
import {
  Line, LineChart, Area, AreaChart, Bar, BarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts"

const departments = [
  "All Departments",
  "Information Technology",
  "Computer Science",
  "Architecture",
  "Civil Engineering",
  "Nursing",
  "Medical Technology",
  "Psychology",
  "Accountancy",
  "Financial Management",
  "Marketing Management",
  "Tourism",
]

const metrics = [
  {
    title: "Total Students Deployed",
    value: "1,247",
    change: "+12.5%",
    trend: "up",
    icon: Users,
  },
  {
    title: "Placement Success Rate",
    value: "87.3%",
    change: "+5.2%",
    trend: "up",
    icon: TrendingUp,
  },
  {
    title: "Active Partnerships",
    value: "156",
    change: "+8",
    trend: "up",
    icon: Building2,
  },
  {
    title: "Job Offers Received",
    value: "892",
    change: "+18.3%",
    trend: "up",
    icon: Briefcase,
  },
]

const deploymentData = [
  { month: "Jan", deployed: 85 },
  { month: "Feb", deployed: 92 },
  { month: "Mar", deployed: 108 },
  { month: "Apr", deployed: 125 },
  { month: "May", deployed: 142 },
  { month: "Jun", deployed: 156 },
  { month: "Jul", deployed: 168 },
  { month: "Aug", deployed: 185 },
  { month: "Sep", deployed: 198 },
  { month: "Oct", deployed: 215 },
  { month: "Nov", deployed: 228 },
  { month: "Dec", deployed: 247 },
]

const placementData = [
  { month: "Jan", rate: 82 },
  { month: "Feb", rate: 83 },
  { month: "Mar", rate: 84 },
  { month: "Apr", rate: 85 },
  { month: "May", rate: 86 },
  { month: "Jun", rate: 85 },
  { month: "Jul", rate: 86 },
  { month: "Aug", rate: 87 },
  { month: "Sep", rate: 88 },
  { month: "Oct", rate: 87 },
  { month: "Nov", rate: 88 },
  { month: "Dec", rate: 87 },
]

const partnerData = [
  { partner: "Tech Corp", engagements: 45 },
  { partner: "Health Systems", engagements: 38 },
  { partner: "Design Studio", engagements: 32 },
  { partner: "Finance Group", engagements: 28 },
  { partner: "Marketing Hub", engagements: 25 },
  { partner: "Construction Co", engagements: 22 },
  { partner: "Tourism Board", engagements: 18 },
  { partner: "Medical Center", engagements: 15 },
]

const departmentData = [
  {
    name: "Information Technology",
    deployed: 156,
    successRate: 92,
    partners: 24,
    trend: "up",
    change: 8,
  },
  {
    name: "Computer Science",
    deployed: 142,
    successRate: 89,
    partners: 22,
    trend: "up",
    change: 6,
  },
  {
    name: "Nursing",
    deployed: 128,
    successRate: 94,
    partners: 18,
    trend: "up",
    change: 12,
  },
  {
    name: "Accountancy",
    deployed: 118,
    successRate: 88,
    partners: 20,
    trend: "up",
    change: 5,
  },
  {
    name: "Architecture",
    deployed: 95,
    successRate: 85,
    partners: 16,
    trend: "up",
    change: 4,
  },
  {
    name: "Civil Engineering",
    deployed: 92,
    successRate: 86,
    partners: 15,
    trend: "up",
    change: 3,
  },
  {
    name: "Medical Technology",
    deployed: 88,
    successRate: 91,
    partners: 14,
    trend: "up",
    change: 7,
  },
  {
    name: "Marketing Management",
    deployed: 82,
    successRate: 84,
    partners: 19,
    trend: "down",
    change: -2,
  },
  {
    name: "Financial Management",
    deployed: 76,
    successRate: 87,
    partners: 17,
    trend: "up",
    change: 4,
  },
  {
    name: "Psychology",
    deployed: 68,
    successRate: 83,
    partners: 12,
    trend: "up",
    change: 2,
  },
  {
    name: "Tourism",
    deployed: 62,
    successRate: 81,
    partners: 11,
    trend: "up",
    change: 3,
  },
]

export default function ReportsPage() {
  const [selectedDepartment, setSelectedDepartment] = useState("All Departments")

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <Header />
      <div className="flex flex-1 min-h-0 min-w-0">
        <Sidebar />
        <div className="flex-1 flex flex-col bg-background min-h-0 min-w-0">
          {/* Header */}
          <header className="border-b border-border bg-card px-8 py-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">
                  School Reports & Analytics
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Student deployment, placement success insights
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger className="w-[240px]">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 flex flex-col gap-8 px-8 py-8 overflow-auto">
            {/* Metrics Overview */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 h-40">
              {metrics.map((metric) => {
                const Icon = metric.icon
                return (
                  <Card key={metric.title} className="p-6 h-full flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                        <p className="text-3xl font-semibold tracking-tight text-card-foreground">{metric.value}</p>
                        <p className="text-sm text-chart-1 font-medium">{metric.change} from last semester</p>
                      </div>
                      <div className="rounded-lg bg-primary/10 p-2.5">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>

            {/* Charts */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 min-h-[340px]">
              {/* Deployment Chart */}
              <Card className="p-6 h-[340px] flex flex-col">
                <div className="space-y-2 mb-4">
                  <h3 className="text-lg font-semibold text-card-foreground">Student Deployment</h3>
                  <p className="text-sm text-muted-foreground">Monthly deployment trends over the past year</p>
                </div>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={deploymentData}>
                      <XAxis
                        dataKey="month"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Line type="monotone" dataKey="deployed" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Placement Success Chart */}
              <Card className="p-6 h-[340px] flex flex-col">
                <div className="space-y-2 mb-4">
                  <h3 className="text-lg font-semibold text-card-foreground">Placement Success Rate</h3>
                  <p className="text-sm text-muted-foreground">Percentage of students successfully placed</p>
                </div>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={placementData}>
                      <defs>
                        <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="month"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        domain={[75, 95]}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="rate"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorRate)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            {/* Department Comparison */}
            <Card className="p-6 w-full flex flex-col">
              <div className="space-y-2 mb-4">
                <h3 className="text-lg font-semibold text-card-foreground">Department Comparison</h3>
                <p className="text-sm text-muted-foreground">Comprehensive overview across all departments</p>
              </div>
              <div className="overflow-x-auto w-full">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Department</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Students Deployed</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Success Rate</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Active Partners</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentData.map((dept) => (
                      <tr key={dept.name} className="border-b border-border last:border-0">
                        <td className="py-4 px-4">
                          <span className="font-medium text-card-foreground">{dept.name}</span>
                        </td>
                        <td className="text-right py-4 px-4 text-card-foreground font-mono">{dept.deployed}</td>
                        <td className="text-right py-4 px-4">
                          <Badge variant="secondary" className="bg-chart-3/10 text-chart-3 hover:bg-chart-3/20">
                            {dept.successRate}%
                          </Badge>
                        </td>
                        <td className="text-right py-4 px-4 text-card-foreground font-mono">{dept.partners}</td>
                        <td className="text-right py-4 px-4">
                          <div className="flex items-center justify-end gap-1">
                            {dept.trend === "up" ? (
                              <ArrowUpRight className="h-4 w-4 text-chart-3" />
                            ) : (
                              <ArrowDownRight className="h-4 w-4 text-destructive" />
                            )}
                            <span
                              className={`text-sm font-medium ${dept.trend === "up" ? "text-chart-3" : "text-destructive"}`}
                            >
                              {dept.change > 0 ? "+" : ""}
                              {dept.change}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </main>
        </div>
      </div>
    </div>
  )
}
