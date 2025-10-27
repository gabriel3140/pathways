"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Users, TrendingUp, MapPin } from "lucide-react"

const placementData = [
  { month: "Jan", placed: 89, pending: 23, total: 112 },
  { month: "Feb", placed: 94, pending: 18, total: 112 },
  { month: "Mar", placed: 102, pending: 15, total: 117 },
  { month: "Apr", placed: 108, pending: 12, total: 120 },
  { month: "May", placed: 115, pending: 8, total: 123 },
  { month: "Jun", placed: 121, pending: 6, total: 127 },
]

const topCompanies = [
  { name: "Google", placements: 23, avgSalary: "₹12.5L", location: "Bangalore" },
  { name: "Microsoft", placements: 19, avgSalary: "₹11.8L", location: "Hyderabad" },
  { name: "Amazon", placements: 17, avgSalary: "₹10.2L", location: "Chennai" },
  { name: "Flipkart", placements: 15, avgSalary: "₹9.8L", location: "Bangalore" },
  { name: "TCS", placements: 12, avgSalary: "₹4.2L", location: "Mumbai" },
]

function SimpleLineChart({ data, height = 300 }) {
  const maxValue = Math.max(...data.map((d) => d.total))
  const points = data.map((item, index) => ({
    x: (index / (data.length - 1)) * 100,
    y: 100 - (item.placed / maxValue) * 80,
  }))

  const pathData = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ")

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <div className="relative w-full h-full p-4">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path d={`${pathData} L 100 100 L 0 100 Z`} fill="url(#gradient)" />
          <path d={pathData} fill="none" stroke="#10b981" strokeWidth="0.5" />
          {points.map((point, index) => (
            <circle key={index} cx={point.x} cy={point.y} r="1" fill="#10b981" />
          ))}
        </svg>
        <div className="absolute bottom-0 left-0 right-0 flex justify-between px-4 pb-2">
          {data.map((item, index) => (
            <div key={index} className="text-xs text-muted-foreground font-medium">
              {item.month}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function StudentPlacementMetrics() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Placement Trends */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5" />
                  Placement Trends
                </CardTitle>
                <CardDescription className="mt-1">Monthly student placement progress</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleLineChart data={placementData} height={280} />
            <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">121</div>
                <div className="text-sm text-muted-foreground">Placed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">6</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">95.3%</div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Hiring Companies */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5" />
                  Top Hiring Companies
                </CardTitle>
                <CardDescription className="mt-1">Companies with most student hires</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCompanies.map((company, index) => (
                <div key={company.name} className="flex items-center justify-between p-4 rounded-lg border bg-card/30">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{company.name}</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {company.location}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{company.placements} students</p>
                    <p className="text-sm text-muted-foreground">{company.avgSalary}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
