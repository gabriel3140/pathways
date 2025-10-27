"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function EvaluationStats() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card className="col-span-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Evaluation Scores Breakdown</CardTitle>
              <CardDescription>Average scores across different evaluation criteria</CardDescription>
            </div>
            <Select defaultValue="current">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Semester</SelectItem>
                <SelectItem value="previous">Previous Semester</SelectItem>
                <SelectItem value="yearly">Yearly Overview</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="pl-2">
          <EvaluationChart />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Performing Students</CardTitle>
          <CardDescription>Based on industry partner evaluations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topStudents.map((student, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">{index + 1}</div>
                  <div>
                    <p className="text-sm font-medium">{student.name}</p>
                    <p className="text-xs text-muted-foreground">{student.program}</p>
                  </div>
                </div>
                <div className="font-medium">{student.score}/5.0</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Industry Partners</CardTitle>
          <CardDescription>Based on student evaluations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topCompanies.map((company, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">{index + 1}</div>
                  <div>
                    <p className="text-sm font-medium">{company.name}</p>
                    <p className="text-xs text-muted-foreground">{company.industry}</p>
                  </div>
                </div>
                <div className="font-medium">{company.score}/5.0</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evaluation Completion Rate</CardTitle>
          <CardDescription>Percentage of completed evaluations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-[200px]">
            <div className="relative h-40 w-40">
              <CompletionRateChart />
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold">87%</span>
                <span className="text-xs text-muted-foreground">Completion Rate</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-sm font-medium">Student Forms</p>
                <p className="text-xl font-bold">92%</p>
              </div>
              <div>
                <p className="text-sm font-medium">Industry Forms</p>
                <p className="text-xl font-bold">82%</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Mock data for charts
const topStudents = [
  { name: "Maria Garcia", program: "Computer Science", score: 4.9 },
  { name: "James Wilson", program: "Information Technology", score: 4.8 },
  { name: "Sarah Johnson", program: "Computer Engineering", score: 4.7 },
  { name: "David Lee", program: "Information Systems", score: 4.6 },
  { name: "Emma Thompson", program: "Computer Science", score: 4.5 },
]

const topCompanies = [
  { name: "TechGlobal Solutions", industry: "Software Development", score: 4.9 },
  { name: "Innovate Systems", industry: "IT Consulting", score: 4.8 },
  { name: "Digital Frontier", industry: "Web Development", score: 4.7 },
  { name: "NextGen Technologies", industry: "Software Engineering", score: 4.6 },
  { name: "Future Innovations", industry: "Mobile Development", score: 4.5 },
]

// Chart components (simplified for demonstration)
function EvaluationChart() {
  return (
    <div className="h-[300px] w-full flex items-end justify-between gap-2 pt-2">
      {[
        { label: "Technical Skills", value: 85 },
        { label: "Communication", value: 78 },
        { label: "Problem Solving", value: 82 },
        { label: "Teamwork", value: 90 },
        { label: "Professionalism", value: 88 },
        { label: "Adaptability", value: 75 },
        { label: "Initiative", value: 80 },
      ].map((item, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <div className="w-12 bg-primary rounded-t-md" style={{ height: `${item.value * 2}px` }} />
          <span className="text-xs text-muted-foreground text-center w-16 truncate" title={item.label}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}

function CompletionRateChart() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
      <circle
        cx="50"
        cy="50"
        r="40"
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth="10"
        strokeDasharray="251.2"
        strokeDashoffset="32.7"
        transform="rotate(-90 50 50)"
      />
    </svg>
  )
}
