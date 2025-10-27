import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Badge } from "../components/ui/badge"
import { Button } from "../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { Building2, FileText, TrendingUp, Users } from "lucide-react"


const partnerData = [
  { name: "Tech Corp", students: 45, contracts: 3, type: "Technology", status: "Active" },
  { name: "Healthcare Inc", students: 32, contracts: 2, type: "Healthcare", status: "Active" },
  { name: "Finance Ltd", students: 28, contracts: 4, type: "Finance", status: "Active" },
  { name: "Manufacturing Co", students: 22, contracts: 1, type: "Manufacturing", status: "Pending" },
  { name: "Consulting Group", students: 18, contracts: 2, type: "Consulting", status: "Active" },
]


const placementTrends = [
  { month: "Jan", placements: 12, applications: 45 },
  { month: "Feb", placements: 18, applications: 52 },
  { month: "Mar", placements: 25, applications: 48 },
  { month: "Apr", placements: 22, applications: 55 },
  { month: "May", placements: 30, applications: 62 },
  { month: "Jun", placements: 35, applications: 58 },
]


const contractTypes = [
  { name: "Ongoing", value: 65, color: "#3b82f6" },
  { name: "Perpetual", value: 25, color: "#10b981" },
  { name: "Expired", value: 10, color: "#f59e0b" },
]


const programPerformance = [
  { program: "Information Technology", partners: 8, placements: 45, rate: "89%" },
  { program: "Computer Science", partners: 7, placements: 38, rate: "85%" },
  { program: "Architecture", partners: 5, placements: 28, rate: "78%" },
  { program: "Civil Engineering", partners: 6, placements: 32, rate: "82%" },
  { program: "Nursing", partners: 4, placements: 35, rate: "92%" },
  { program: "Medical Technology", partners: 3, placements: 22, rate: "88%" },
  { program: "Psychology", partners: 4, placements: 18, rate: "72%" },
  { program: "Accountancy", partners: 6, placements: 30, rate: "83%" },
  { program: "Financial Management", partners: 5, placements: 25, rate: "80%" },
  { program: "Marketing Management", partners: 4, placements: 20, rate: "75%" },
  { program: "Tourism", partners: 3, placements: 15, rate: "68%" },
]


export default function PartnerEngagementDashboard() {
  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 bg-white text-gray-900 overflow-auto">
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex h-29 items-center justify-between px-6">
              <div className="flex items-center space-x-4">
                <Building2 className="h-8 w-8 text-blue-500" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Partner Engagement</h1>
                  <p className="text-sm text-gray-600">Industry Partnership Management</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Select defaultValue="all">
                  <SelectTrigger className="w-40 bg-white border-gray-300">
                    <SelectValue placeholder="Filter by program" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all">All Programs</SelectItem>
                    <SelectItem value="it">Information Technology</SelectItem>
                    <SelectItem value="cs">Computer Science</SelectItem>
                    <SelectItem value="arch">Architecture</SelectItem>
                    <SelectItem value="civil">Civil Engineering</SelectItem>
                    <SelectItem value="nursing">Nursing</SelectItem>
                    <SelectItem value="medtech">Medical Technology</SelectItem>
                    <SelectItem value="psych">Psychology</SelectItem>
                    <SelectItem value="acct">Accountancy</SelectItem>
                    <SelectItem value="finmgmt">Financial Management</SelectItem>
                    <SelectItem value="marketing">Marketing Management</SelectItem>
                    <SelectItem value="tourism">Tourism</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-white">
                  Export Report
                </Button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Active Partners</CardTitle>
                  <Building2 className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">24</div>
                  <p className="text-xs text-green-600">+12% from last month</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Contracts</CardTitle>
                  <FileText className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">42</div>
                  <p className="text-xs text-green-600">+8% from last month</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Student Placements</CardTitle>
                  <Users className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">145</div>
                  <p className="text-xs text-green-600">+15% from last month</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Placement Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">78%</div>
                  <p className="text-xs text-green-600">+3% from last month</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Placement Trends</CardTitle>
                  <CardDescription className="text-gray-600">Monthly placement and application trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={placementTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          color: "#111827",
                        }}
                      />
                      <Line type="monotone" dataKey="placements" stroke="#3b82f6" strokeWidth={2} />
                      <Line type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Contract Distribution</CardTitle>
                  <CardDescription className="text-gray-600">Breakdown of contract types</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={contractTypes}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {contractTypes.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          color: "#111827",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center space-x-4 mt-4">
                    {contractTypes.map((type, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }}></div>
                        <span className="text-sm text-gray-700">{type.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Top Industry Partners</CardTitle>
                  <CardDescription className="text-gray-600">Most active partnership collaborations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {partnerData.map((partner, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{partner.name}</p>
                            <p className="text-sm text-gray-600">{partner.type}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{partner.students} students</p>
                          <Badge
                            variant={partner.status === "Active" ? "default" : "secondary"}
                            className={
                              partner.status === "Active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                            }
                          >
                            {partner.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Program Performance</CardTitle>
                  <CardDescription className="text-gray-600">Placement rates by academic program</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {programPerformance.map((program, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                        <div>
                          <p className="font-medium text-gray-900">{program.program}</p>
                          <p className="text-sm text-gray-600">{program.partners} partners</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{program.placements} placements</p>
                          <p className="text-sm text-green-600">{program.rate} success rate</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
