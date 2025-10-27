import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronRight, Users, Building2, CheckCircle, XCircle, Clock, TrendingUp } from "lucide-react"

const programs = [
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

const dashboardData = {
  overview: {
    totalApplications: 1247,
    acceptedApplications: 892,
    rejectedApplications: 203,
    pendingApplications: 152,
    activePartners: 67,
  },
  programData: [
    { program: "Information Technology", applications: 156, accepted: 124, rejected: 18, pending: 14, partners: 12 },
    { program: "Computer Science", applications: 143, accepted: 118, rejected: 15, pending: 10, partners: 11 },
    { program: "Architecture", applications: 89, accepted: 67, rejected: 12, pending: 10, partners: 8 },
    { program: "Civil Engineering", applications: 134, accepted: 98, rejected: 21, pending: 15, partners: 9 },
    { program: "Nursing", applications: 178, accepted: 145, rejected: 19, pending: 14, partners: 15 },
    { program: "Medical Technology", applications: 92, accepted: 74, rejected: 11, pending: 7, partners: 6 },
    { program: "Psychology", applications: 87, accepted: 69, rejected: 9, pending: 9, partners: 7 },
    { program: "Accountancy", applications: 125, accepted: 89, rejected: 24, pending: 12, partners: 10 },
    { program: "Financial Management", applications: 98, accepted: 76, rejected: 13, pending: 9, partners: 8 },
    { program: "Marketing Management", applications: 76, accepted: 58, rejected: 12, pending: 6, partners: 6 },
    { program: "Tourism", applications: 69, accepted: 46, rejected: 15, pending: 8, partners: 5 },
  ],
}

export default function InternshipDashboard() {
  const { overview, programData } = dashboardData
  const acceptanceRate = ((overview.acceptedApplications / overview.totalApplications) * 100).toFixed(1)

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 bg-background p-4 overflow-auto">
          <div className="w-full space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Internship Oversight</h1>
                <p className="text-muted-foreground mt-1">Monitor internship placement statuses across all programs</p>
              </div>
              <div className="flex items-center gap-3">
                <Select defaultValue="all">
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by program" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all">All Programs</SelectItem>
                    {programs.map((program) => (
                      <SelectItem key={program} value={program.toLowerCase().replace(/\s+/g, "-")}>
                        {program}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm">Export Data</Button>
              </div>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Applications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-2xl font-bold text-foreground">{overview.totalApplications.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Accepted</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span className="text-2xl font-bold text-success">{overview.acceptedApplications}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{acceptanceRate}% acceptance rate</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Rejected</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-destructive" />
                    <span className="text-2xl font-bold text-destructive">{overview.rejectedApplications}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-warning" />
                    <span className="text-2xl font-bold text-warning">{overview.pendingApplications}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Partners</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <span className="text-2xl font-bold text-foreground">{overview.activePartners}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Program Details */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-foreground">Program Breakdown</CardTitle>
                <p className="text-sm text-muted-foreground">Detailed view of internship placements by academic program</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {programData.map((program) => {
                    const programAcceptanceRate = ((program.accepted / program.applications) * 100).toFixed(1)

                    return (
                      <div
                        key={program.program}
                        className="flex items-center justify-between p-4 rounded-lg bg-accent/50 border border-border hover:bg-accent/70 transition-colors"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground">{program.program}</h3>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">{program.applications} applications</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Building2 className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">{program.partners} partners</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {program.accepted}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{programAcceptanceRate}%</p>
                          </div>

                          <div className="text-center">
                            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                              <XCircle className="h-3 w-3 mr-1" />
                              {program.rejected}
                            </Badge>
                          </div>

                          <div className="text-center">
                            <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                              <Clock className="h-3 w-3 mr-1" />
                              {program.pending}
                            </Badge>
                          </div>

                          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
