"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, BookOpen, TrendingUp } from "lucide-react"

const courseData = [
  { course: "Information Technology", students: 245, internships: 198, rate: 80.8, trend: "+5.2%" },
  { course: "Computer Science", students: 189, internships: 156, rate: 82.5, trend: "+3.1%" },
  { course: "Architecture", students: 167, internships: 134, rate: 80.2, trend: "+2.8%" },
  { course: "Civil Engineering", students: 156, internships: 118, rate: 75.6, trend: "+1.9%" },
  { course: "Nursing", students: 134, internships: 98, rate: 73.1, trend: "+0.8%" },
  { course: "Medical Technology", students: 128, internships: 95, rate: 74.2, trend: "+1.5%" },
  { course: "Psychology", students: 112, internships: 78, rate: 69.6, trend: "+0.9%" },
  { course: "Accountancy", students: 98, internships: 71, rate: 72.4, trend: "+1.2%" },
  { course: "Financial Management", students: 89, internships: 62, rate: 69.7, trend: "+0.7%" },
  { course: "Marketing Management", students: 76, internships: 54, rate: 71.1, trend: "+1.1%" },
  { course: "Tourism", students: 65, internships: 43, rate: 66.2, trend: "+0.5%" },
]

const skillDemandData = [
  { skill: "Digital Marketing", demand: 88, color: "#10b981" },
  { skill: "Healthcare Technology", demand: 82, color: "#3b82f6" },
  { skill: "Financial Analysis", demand: 79, color: "#8b5cf6" },
  { skill: "Programming (Python/JS)", demand: 76, color: "#f59e0b" },
  { skill: "AutoCAD/Design Software", demand: 73, color: "#ef4444" },
  { skill: "Data Analytics", demand: 71, color: "#06b6d4" },
  { skill: "Project Management", demand: 68, color: "#84cc16" },
  { skill: "Customer Service", demand: 65, color: "#f97316" },
  { skill: "Clinical Skills", demand: 62, color: "#ec4899" },
  { skill: "Communication Skills", demand: 59, color: "#6b7280" },
]

function SimpleHorizontalBarChart({ data, height = 300 }) {
  const maxValue = Math.max(...data.map((d) => d.demand))

  return (
    <div className="space-y-4" style={{ minHeight: `${height}px` }}>
      {data.map((item, index) => (
        <div key={index} className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">{item.skill}</span>
            <span className="text-sm text-muted-foreground">{item.demand}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="h-3 rounded-full transition-all duration-500"
              style={{
                width: `${(item.demand / maxValue) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function CourseInternshipTrends() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Course-wise Performance */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="h-5 w-5" />
                  Course-wise Performance
                </CardTitle>
                <CardDescription className="mt-1">Internship placement rates by academic program</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courseData.map((course, index) => (
                <div key={course.course} className="p-4 rounded-lg border bg-card/30">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium">{course.course}</h4>
                      <p className="text-sm text-muted-foreground">
                        {course.internships} of {course.students} students
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{course.rate}%</div>
                      <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
                        {course.trend}
                      </Badge>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${course.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Skill Demand Trends */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5" />
                  In-Demand Skills
                </CardTitle>
                <CardDescription className="mt-1">Most requested skills by industry partners</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleHorizontalBarChart data={skillDemandData} height={280} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
