"use client";

import { useState } from "react";
import Header from "../components/Admin_header"
import Sidebar from "../components/Admin_sidebar"
import {Building2,TrendingUp,Users,FileText,MapPin, Phone,Mail,ExternalLink,} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {Card,CardContent,CardDescription,CardHeader,CardTitle,} from "@/components/ui/card";
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow,} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Custom ProgressBar component to replace the unavailable Progress import
function ProgressBar({ value = 0, className = "" }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`bg-gray-200 rounded-full h-2 w-full overflow-hidden ${className}`}
      style={{ minWidth: 40 }} // ensure visibility for small values
    >
      <div
        className="bg-blue-600 h-full transition-all duration-300"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}

// Mock data for demonstration
const summaryStats = {
  activePartners: 29,
  ongoingContracts: 24,
  totalPlacements: 130,
  placementRate: 91,
};

const activePartners = [
  {
    id: 1,
    name: "PwC (PricewaterhouseCoopers)",
    industry: "Public Accounting",
    contractStatus: "Active",
    contractEnd: "2024-12-31",
    placements: 15,
    openPositions: 8,
    contact: "sarah.martinez@pwc.com",
    phone: "(555) 123-4567",
    location: "New York, NY",
    programs: ["Accounting", "Business Analytics"],
  },
  {
    id: 2,
    name: "JPMorgan Chase & Co.",
    industry: "Financial Services",
    contractStatus: "Active",
    contractEnd: "2025-06-30",
    placements: 12,
    openPositions: 6,
    contact: "michael.chen@jpmchase.com",
    phone: "(555) 234-5678",
    location: "Chicago, IL",
    programs: ["Finance", "Business Management"],
  },
  {
    id: 3,
    name: "Deloitte Consulting",
    industry: "Management Consulting",
    contractStatus: "Renewal Pending",
    contractEnd: "2024-03-15",
    placements: 18,
    openPositions: 10,
    contact: "lisa.rodriguez@deloitte.com",
    phone: "(555) 345-6789",
    location: "San Francisco, CA",
    programs: ["Business Management", "Strategy"],
  },
  {
    id: 4,
    name: "Ernst & Young (EY)",
    industry: "Professional Services",
    contractStatus: "Active",
    contractEnd: "2025-01-31",
    placements: 14,
    openPositions: 7,
    contact: "david.kim@ey.com",
    phone: "(555) 456-7890",
    location: "Boston, MA",
    programs: ["Accounting", "Tax Services"],
  },
  {
    id: 5,
    name: "Goldman Sachs",
    industry: "Investment Banking",
    contractStatus: "Active",
    contractEnd: "2024-09-30",
    placements: 9,
    openPositions: 5,
    contact: "maria.garcia@gs.com",
    phone: "(555) 567-8901",
    location: "New York, NY",
    programs: ["Finance", "Investment Management"],
  },
  {
    id: 6,
    name: "McKinsey & Company",
    industry: "Strategy Consulting",
    contractStatus: "Active",
    contractEnd: "2025-03-31",
    placements: 8,
    openPositions: 4,
    contact: "james.wilson@mckinsey.com",
    phone: "(555) 678-9012",
    location: "Atlanta, GA",
    programs: ["Business Strategy", "Operations"],
  },
];

const placementTrends = [
  { month: "Jan", placements: 12, target: 15 },
  { month: "Feb", placements: 14, target: 15 },
  { month: "Mar", placements: 18, target: 15 },
  { month: "Apr", placements: 16, target: 15 },
  { month: "May", placements: 20, target: 15 },
  { month: "Jun", placements: 22, target: 15 },
];

const industryBreakdown = [
  { industry: "Public Accounting", partners: 8, placements: 32 },
  { industry: "Financial Services", partners: 6, placements: 28 },
  { industry: "Management Consulting", partners: 5, placements: 24 },
  { industry: "Investment Banking", partners: 3, placements: 18 },
  { industry: "Corporate Finance", partners: 4, placements: 16 },
  { industry: "Business Analytics", partners: 3, placements: 12 },
];

export default function PartnerEngagementDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview");

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800";
      case "Renewal Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Expired":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const isContractExpiringSoon = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 90 && diffDays > 0;
  };

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            SABM Partner Engagement Summary
          </h1>
          <p className="text-muted-foreground">
            Industry partnerships and student placements for School of
            Accountancy, Business and Management programs
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partners</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.activePartners}</div>
            <p className="text-xs text-muted-foreground">+2 from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ongoing Contracts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.ongoingContracts}</div>
            <p className="text-xs text-muted-foreground">3 expiring within 90 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Placements</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.totalPlacements}</div>
            <p className="text-xs text-muted-foreground">+12% from last quarter</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Placement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.placementRate}%</div>
            <p className="text-xs text-muted-foreground">Above target of 85%</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="partners">Active Partners</TabsTrigger>
          <TabsTrigger value="trends">Placement Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Industry Distribution</CardTitle>
                <CardDescription>Partners and placements by industry sector</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {industryBreakdown.map((item) => (
                  <div key={item.industry} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.industry}</span>
                      <span className="text-muted-foreground">
                        {item.partners} partners • {item.placements} placements
                      </span>
                    </div>
                    <ProgressBar
                      value={(item.placements / summaryStats.totalPlacements) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contract Status Overview</CardTitle>
                <CardDescription>Current status of partner agreements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium">Active Contracts</span>
                    </div>
                    <span className="text-sm text-muted-foreground">15</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm font-medium">Renewal Pending</span>
                    </div>
                    <span className="text-sm text-muted-foreground">3</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium">Under Negotiation</span>
                    </div>
                    <span className="text-sm text-muted-foreground">2</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Placement Trends</CardTitle>
              <CardDescription>
                Monthly apprenticeship placements vs. targets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {placementTrends.map((trend) => (
                  <div key={trend.month} className="flex items-center space-x-4">
                    <div className="w-12 text-sm font-medium">{trend.month}</div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Placements: {trend.placements}</span>
                        <span className="text-muted-foreground">Target: {trend.target}</span>
                      </div>
                      <ProgressBar
                        value={(trend.placements / trend.target) * 100}
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="partners" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Industry Partners</CardTitle>
              <CardDescription>
                Detailed view of current partnerships and contract status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Partner</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>SABM Programs</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Contract End</TableHead>
                    <TableHead>Placements</TableHead>
                    <TableHead>Open Positions</TableHead>
                    <TableHead>Contact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activePartners.map((partner) => (
                    <TableRow key={partner.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{partner.name}</div>
                          <div className="text-sm text-muted-foreground flex items-center">
                            <MapPin className="mr-1 h-3 w-3" />
                            {partner.location}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{partner.industry}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {partner.programs.map((program, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="mr-1 text-xs"
                            >
                              {program}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(partner.contractStatus)}>
                          {partner.contractStatus}
                        </Badge>
                        {isContractExpiringSoon(partner.contractEnd) && (
                          <div className="text-xs text-orange-600 mt-1">
                            Expires soon
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(partner.contractEnd).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="text-center">
                          <div className="font-medium">{partner.placements}</div>
                          <div className="text-xs text-muted-foreground">this year</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-center">
                          <div className="font-medium text-green-600">
                            {partner.openPositions}
                          </div>
                          <div className="text-xs text-muted-foreground">available</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center text-sm">
                            <Mail className="mr-1 h-3 w-3" />
                            <a
                              href={`mailto:${partner.contact}`}
                              className="text-blue-600 hover:underline"
                            >
                              {partner.contact}
                            </a>
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Phone className="mr-1 h-3 w-3" />
                            {partner.phone}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Placement Performance</CardTitle>
                <CardDescription>Monthly placement trends and targets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-green-600">130</div>
                      <div className="text-xs text-muted-foreground">YTD Placements</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">120</div>
                      <div className="text-xs text-muted-foreground">YTD Target</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">108%</div>
                      <div className="text-xs text-muted-foreground">Achievement</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {placementTrends.map((trend) => (
                      <div key={trend.month} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{trend.month} 2024</span>
                          <span className="text-muted-foreground">
                            {trend.placements}/{trend.target}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <ProgressBar
                            value={(trend.placements / trend.target) * 100}
                            className="flex-1 h-2"
                          />
                          <span className="text-xs text-muted-foreground w-12">
                            {Math.round((trend.placements / trend.target) * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Success Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>CPA Exam Pass Rate</span>
                      <span className="font-medium">89%</span>
                    </div>
                    <ProgressBar value={89} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Partner Satisfaction</span>
                      <span className="font-medium">4.7/5.0</span>
                    </div>
                    <ProgressBar value={94} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Job Retention (12 months)</span>
                      <span className="font-medium">87%</span>
                    </div>
                    <ProgressBar value={87} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Contract Renewal Rate</span>
                      <span className="font-medium">82%</span>
                    </div>
                    <ProgressBar value={82} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Starting Salary Above Market</span>
                      <span className="font-medium">76%</span>
                    </div>
                    <ProgressBar value={76} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Contract Renewals</CardTitle>
              <CardDescription>Contracts requiring attention in the next 90 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activePartners
                  .filter((partner) => isContractExpiringSoon(partner.contractEnd))
                  .map((partner) => (
                    <div
                      key={partner.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{partner.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Contract expires:{" "}
                          {new Date(partner.contractEnd).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-orange-600 border-orange-600">
                          {Math.ceil(
                            (new Date(partner.contractEnd).getTime() - new Date().getTime()) /
                              (1000 * 60 * 60 * 24)
                          )}{" "}
                          days
                        </Badge>
                        <Button size="sm" variant="outline">
                          <ExternalLink className="mr-1 h-3 w-3" />
                          Review
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
    </div>
    </div>
  );
}
