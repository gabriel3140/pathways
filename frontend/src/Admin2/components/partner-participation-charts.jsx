"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, TrendingUp, Building2 } from "lucide-react"

// Mock data for partner participation
const partnerEngagementData = [
  { month: "Jan", activePartners: 142, newPartners: 8, totalInternships: 234 },
  { month: "Feb", activePartners: 148, newPartners: 6, totalInternships: 267 },
  { month: "Mar", activePartners: 151, newPartners: 3, totalInternships: 289 },
  { month: "Apr", activePartners: 156, newPartners: 5, totalInternships: 312 },
  { month: "May", activePartners: 159, newPartners: 3, totalInternships: 298 },
  { month: "Jun", activePartners: 156, newPartners: 2, totalInternships: 276 },
]

const topPartnersData = [
  { name: "TechCorp Solutions", students: 45, category: "Technology", growth: "+12%" },
  { name: "Healthcare Plus", students: 38, category: "Healthcare", growth: "+8%" },
  { name: "Finance Pro", students: 32, category: "Finance", growth: "+15%" },
  { name: "Design Studio", students: 28, category: "Design", growth: "+5%" },
  { name: "Marketing Hub", students: 24, category: "Marketing", growth: "+18%" },
]

const partnerCategoryData = [
  { name: "Technology", value: 35, color: "#10b981" },
  { name: "Healthcare", value: 22, color: "#6b7280" },
  { name: "Finance", value: 18, color: "#374151" },
  { name: "Design", value: 15, color: "#9ca3af" },
  { name: "Others", value: 10, color: "#d1d5db" },
]

function SimpleBarChart({ data, height = 320 }) {
  const maxValue = Math.max(...data.map((d) => Math.max(d.activePartners, d.totalInternships)))

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <div className="flex items-end justify-between h-full gap-2 px-4 pb-8">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center flex-1 h-full">
            <div className="flex flex-col justify-end h-full gap-1 w-full max-w-16">
              <div className="flex gap-1 items-end h-full">
                <div
                  className="bg-emerald-500 rounded-t-sm flex-1 min-h-2"
                  style={{ height: `${(item.activePartners / maxValue) * 80}%` }}
                  title={`Active Partners: ${item.activePartners}`}
                />
                <div
                  className="bg-gray-500 rounded-t-sm flex-1 min-h-2"
                  style={{ height: `${(item.totalInternships / maxValue) * 80}%` }}
                  title={`Total Internships: ${item.totalInternships}`}
                />
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">{item.month}</div>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded-sm" />
          <span className="text-sm text-muted-foreground">Active Partners</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-500 rounded-sm" />
          <span className="text-sm text-muted-foreground">Total Internships</span>
        </div>
      </div>
    </div>
  )
}

function SimplePieChart({ data, size = 240 }) {
  let cumulativePercentage = 0

  return (
    <div className="flex justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={size / 2 - 20} fill="none" stroke="#f3f4f6" strokeWidth="40" />
          {data.map((segment, index) => {
            const radius = size / 2 - 20
            const circumference = 2 * Math.PI * radius
            const strokeDasharray = `${(segment.value / 100) * circumference} ${circumference}`
            const strokeDashoffset = (-cumulativePercentage * circumference) / 100
            cumulativePercentage += segment.value

            return (
              <circle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="40"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold">100%</div>
            <div className="text-sm text-muted-foreground">Partners</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PartnerParticipationCharts() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Partner Engagement Over Time */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Building2 className="h-5 w-5" />
                  Partner Engagement Trends
                </CardTitle>
                <CardDescription className="mt-1">Monthly active partners and internship placements</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={partnerEngagementData} height={320} />
          </CardContent>
        </Card>

        {/* Top Performing Partners */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5" />
                  Top Performing Partners
                </CardTitle>
                <CardDescription className="mt-1">Partners with highest student intake this semester</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPartnersData.map((partner, index) => (
                <div key={partner.name} className="flex items-center justify-between p-4 rounded-lg border bg-card/30">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{partner.name}</p>
                      <p className="text-sm text-muted-foreground">{partner.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{partner.students} students</p>
                    <Badge variant="secondary" className="text-xs mt-1 bg-emerald-100 text-emerald-700">
                      {partner.growth}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Partner Distribution by Industry</CardTitle>
              <CardDescription className="mt-1">
                Breakdown of partners across different industry sectors
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="gap-1 bg-transparent">
              <Download className="h-3 w-3" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="flex justify-center">
              <SimplePieChart data={partnerCategoryData} size={280} />
            </div>

            <div className="space-y-6">
              <h4 className="font-semibold text-lg">Industry Breakdown</h4>
              <div className="space-y-4">
                {partnerCategoryData.map((category) => (
                  <div key={category.name} className="flex items-center justify-between p-3 rounded-lg bg-card/30">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-lg">{category.value}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
