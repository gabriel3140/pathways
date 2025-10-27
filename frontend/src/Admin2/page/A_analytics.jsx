"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Header from "../components/header"
import Sidebar from "../components/sidebar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarDays, TrendingUp, Users, GraduationCap, Building2 } from "lucide-react"
import { PartnerParticipationCharts } from "../components/partner-participation-charts"
import { StudentPlacementMetrics } from "../components/student-placement-metrics"
import { CourseInternshipTrends } from "../components/course-internship-trends"

export default function AnalyticsDashboard() {
  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 bg-background min-h-0">
          {/* Header */}
          <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
            <div className="container mx-auto px-6 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-balance">Analytics & Reports</h1>
                  <p className="text-muted-foreground mt-2">
                    Comprehensive insights into internship programs and student placements
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto container mx-auto px-6 py-8 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {/* Cards */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-2xl font-bold">2,847</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-emerald-600 font-medium">+12%</span> from last semester
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Partners</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-2xl font-bold">156</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-emerald-600 font-medium">+8</span> new this month
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Placement Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-2xl font-bold">87.3%</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-emerald-600 font-medium">+2.1%</span> from last year
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Internships</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-2xl font-bold">1,243</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-emerald-600 font-medium">+156</span> this semester
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-8">
              <Tabs defaultValue="partners" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8">
                  <TabsTrigger value="partners">Partner Participation</TabsTrigger>
                  <TabsTrigger value="placements">Student Placements</TabsTrigger>
                  <TabsTrigger value="trends">Course Trends</TabsTrigger>
                </TabsList>

                <TabsContent value="partners" className="mt-0">
                  <PartnerParticipationCharts />
                </TabsContent>

                <TabsContent value="placements" className="mt-0">
                  <StudentPlacementMetrics />
                </TabsContent>

                <TabsContent value="trends" className="mt-0">
                  <CourseInternshipTrends />
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
