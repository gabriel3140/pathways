import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FileText, ClipboardList, CheckCircle, XCircle } from "lucide-react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"

export default function DepartmentalDashboard() {
  // Sample data for departments
  const departmentsData = [
    {
      name: "Information Technology",
      totalStudents: 50,
      placed: 45,
      documentsCompliant: 48,
      evaluationsSubmitted: 40,
    },
    {
      name: "Computer Science",
      totalStudents: 40,
      placed: 35,
      documentsCompliant: 38,
      evaluationsSubmitted: 30,
    },
    {
      name: "Civil Engineering",
      totalStudents: 30,
      placed: 25,
      documentsCompliant: 28,
      evaluationsSubmitted: 22,
    },
    {
      name: "Architecture",
      totalStudents: 25,
      placed: 20,
      documentsCompliant: 23,
      evaluationsSubmitted: 18,
    },
    {
      name: "Nursing",
      totalStudents: 60,
      placed: 58,
      documentsCompliant: 59,
      evaluationsSubmitted: 55,
    },
    {
      name: "Medical Technology",
      totalStudents: 35,
      placed: 32,
      documentsCompliant: 34,
      evaluationsSubmitted: 30,
    },
    {
      name: "Psychology",
      totalStudents: 20,
      placed: 18,
      documentsCompliant: 19,
      evaluationsSubmitted: 15,
    },
    {
      name: "Tourism Management",
      totalStudents: 45,
      placed: 40,
      documentsCompliant: 42,
      evaluationsSubmitted: 35,
    },
    {
      name: "Accountancy",
      totalStudents: 55,
      placed: 50,
      documentsCompliant: 53,
      evaluationsSubmitted: 48,
    },
    {
      name: "Marketing Management",
      totalStudents: 30,
      placed: 28,
      documentsCompliant: 29,
      evaluationsSubmitted: 25,
    },
    {
      name: "Financial Management",
      totalStudents: 25,
      placed: 22,
      documentsCompliant: 24,
      evaluationsSubmitted: 20,
    },
  ]

  // Calculate overall totals
  const totalStudentsOverall = departmentsData.reduce((sum, dept) => sum + dept.totalStudents, 0)
  const totalPlacedOverall = departmentsData.reduce((sum, dept) => sum + dept.placed, 0)
  const totalDocumentsCompliantOverall = departmentsData.reduce((sum, dept) => sum + dept.documentsCompliant, 0)
  const totalEvaluationsSubmittedOverall = departmentsData.reduce((sum, dept) => sum + dept.evaluationsSubmitted, 0)

  const placementRateOverall = ((totalPlacedOverall / totalStudentsOverall) * 100).toFixed(0)
  const documentComplianceRateOverall = ((totalDocumentsCompliantOverall / totalStudentsOverall) * 100).toFixed(0)
  const evaluationSubmissionRateOverall = ((totalEvaluationsSubmittedOverall / totalStudentsOverall) * 100).toFixed(0)
  const pendingPlacementsOverall = totalStudentsOverall - totalPlacedOverall
  const completedInternshipsOverall = totalEvaluationsSubmittedOverall // Assuming completed means evaluation submitted for simplicity

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="flex-1 min-h-0 flex flex-col p-6 md:p-8 lg:p-10 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-6 md:text-3xl">Departmental Internship Overview</h1>

          {/* Overall Summary Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Placement Status</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{placementRateOverall}%</div>
                <p className="text-xs text-muted-foreground">
                  {totalPlacedOverall} out of {totalStudentsOverall} students placed
                </p>
                <div className="mt-4 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div className="h-full rounded-full bg-green-500" style={{ width: `${placementRateOverall}%` }}></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Document Compliance</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{documentComplianceRateOverall}%</div>
                <p className="text-xs text-muted-foreground">
                  {totalDocumentsCompliantOverall} out of {totalStudentsOverall} documents submitted
                </p>
                <div className="mt-4 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${documentComplianceRateOverall}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Evaluation Submission</CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{evaluationSubmissionRateOverall}%</div>
                <p className="text-xs text-muted-foreground">
                  {totalEvaluationsSubmittedOverall} out of {totalStudentsOverall} evaluations received
                </p>
                <div className="mt-4 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-purple-500"
                    style={{ width: `${evaluationSubmissionRateOverall}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Pending Placements</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{pendingPlacementsOverall}</div>
                <p className="text-xs text-muted-foreground">Students awaiting placement</p>
                <div className="mt-4 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-red-500"
                    style={{ width: `${(pendingPlacementsOverall / totalStudentsOverall) * 100}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Completed Internships</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedInternshipsOverall}</div>
                <p className="text-xs text-muted-foreground">Students successfully completed</p>
                <div className="mt-4 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-teal-500"
                    style={{ width: `${(completedInternshipsOverall / totalStudentsOverall) * 100}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Departmental Breakdown Section */}
          <h2 className="text-xl font-bold mb-4 md:text-2xl">Breakdown by Department</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {departmentsData.map((dept) => {
              const placementRate = ((dept.placed / dept.totalStudents) * 100).toFixed(0)
              const documentComplianceRate = ((dept.documentsCompliant / dept.totalStudents) * 100).toFixed(0)
              const evaluationSubmissionRate = ((dept.evaluationsSubmitted / dept.totalStudents) * 100).toFixed(0)

              return (
                <Card key={dept.name}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-semibold">{dept.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{dept.totalStudents} Students</p>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Placement:</span>
                        <span className="font-medium">{placementRate}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                        <div className="h-full rounded-full bg-green-500" style={{ width: `${placementRate}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Documents:</span>
                        <span className="font-medium">{documentComplianceRate}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${documentComplianceRate}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Evaluations:</span>
                        <span className="font-medium">{evaluationSubmissionRate}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-purple-500"
                          style={{ width: `${evaluationSubmissionRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
