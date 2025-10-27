"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  Area,
  AreaChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
} from "recharts";
import { TrendingUp, TrendingDown, Target, Award, Users, Clock } from "lucide-react";

// ----- Data -----
const performanceMetrics = [
  { metric: "Algorithm Accuracy", current: 87.5, target: 90, trend: 2.3 },
  { metric: "Response Time", current: 92.1, target: 95, trend: -1.2 },
  { metric: "Student Satisfaction", current: 4.6, target: 4.8, trend: 0.3 },
  { metric: "Partner Retention", current: 89.3, target: 85, trend: 4.1 },
];

const matchingEfficiency = [
  { week: "Week 1", processed: 45, successful: 38, efficiency: 84.4 },
  { week: "Week 2", processed: 52, successful: 46, efficiency: 88.5 },
  { week: "Week 3", processed: 48, successful: 42, efficiency: 87.5 },
  { week: "Week 4", processed: 61, successful: 54, efficiency: 88.5 },
  { week: "Week 5", processed: 55, successful: 49, efficiency: 89.1 },
  { week: "Week 6", processed: 67, successful: 59, efficiency: 88.1 },
];

const skillMatchData = [
  { skill: "Programming", studentDemand: 85, industrySupply: 78, gap: 7 },
  { skill: "Data Analysis", studentDemand: 72, industrySupply: 89, gap: -17 },
  { skill: "Project Management", studentDemand: 45, industrySupply: 67, gap: -22 },
  { skill: "Communication", studentDemand: 91, industrySupply: 85, gap: 6 },
  { skill: "Leadership", studentDemand: 38, industrySupply: 52, gap: -14 },
  { skill: "Technical Writing", studentDemand: 29, industrySupply: 43, gap: -14 },
];

const matchQualityRadar = [
  { subject: "Skill Match", A: 85, B: 78, fullMark: 100 },
  { subject: "Location Preference", A: 92, B: 88, fullMark: 100 },
  { subject: "Company Culture", A: 78, B: 82, fullMark: 100 },
  { subject: "Career Goals", A: 88, B: 85, fullMark: 100 },
  { subject: "Compensation", A: 75, B: 79, fullMark: 100 },
  { subject: "Growth Opportunity", A: 90, B: 87, fullMark: 100 },
];

const matchScoreDistribution = [
  { score: 60, count: 3 },
  { score: 65, count: 8 },
  { score: 70, count: 15 },
  { score: 75, count: 28 },
  { score: 80, count: 45 },
  { score: 85, count: 52 },
  { score: 90, count: 38 },
  { score: 95, count: 18 },
  { score: 100, count: 5 },
];

// ----- UI bits -----
const Progress = ({ value, className = "" }) => (
  <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
    <div
      className="h-2 rounded-full transition-all duration-300"
      style={{
        width: `${Math.min(100, Math.max(0, value))}%`,
        background: "hsl(var(--chart-1, 220 90% 56%))",
      }}
    />
  </div>
);

// ----- Component -----
export default function MatchingAnalytics() {
  const getTrendIcon = (trend) =>
    trend > 0 ? <TrendingUp className="h-4 w-4 text-green-600" /> : <TrendingDown className="h-4 w-4 text-red-600" />;
  const getTrendColor = (trend) => (trend > 0 ? "text-green-600" : "text-red-600");

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {performanceMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                {metric.metric}
                {getTrendIcon(metric.trend)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold">{metric.current}%</span>
                  <span className="text-xs text-muted-foreground">Target: {metric.target}%</span>
                </div>
                <Progress value={(metric.current / metric.target) * 100} className="h-2" />
                <div className="flex items-center justify-between text-xs">
                  <span className={getTrendColor(metric.trend)}>
                    {metric.trend > 0 ? "+" : ""}
                    {metric.trend}% vs last period
                  </span>
                  <Badge variant={metric.current >= metric.target ? "default" : "secondary"} className="text-xs">
                    {metric.current >= metric.target ? "On Target" : "Below Target"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Advanced Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Matching Efficiency */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Matching Efficiency Trends
            </CardTitle>
            <CardDescription>Weekly processing efficiency and success rates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={matchingEfficiency}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="efficiency"
                  stroke="hsl(var(--chart-1, 220 90% 56%))"
                  fill="hsl(var(--chart-1, 220 90% 56%))"
                  fillOpacity={0.3}
                  name="Efficiency %"
                />
                <Line
                  type="monotone"
                  dataKey="processed"
                  stroke="hsl(var(--chart-2, 160 100% 40%))"
                  strokeWidth={2}
                  name="Processed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Skill Gap */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Skill Gap Analysis
            </CardTitle>
            <CardDescription>Student demand vs industry supply by skill category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={skillMatchData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="skill" type="category" width={110} />
                <Tooltip />
                <Bar dataKey="studentDemand" fill="hsl(var(--chart-1, 220 90% 56%))" name="Student Demand" />
                <Bar dataKey="industrySupply" fill="hsl(var(--chart-2, 160 100% 40%))" name="Industry Supply" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Match Quality Radar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Match Quality Analysis
            </CardTitle>
            <CardDescription>Multi-dimensional quality assessment of matches</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={matchQualityRadar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="Current Period"
                  dataKey="A"
                  stroke="hsl(var(--chart-1, 220 90% 56%))"
                  fill="hsl(var(--chart-1, 220 90% 56%))"
                  fillOpacity={0.3}
                />
                <Radar
                  name="Previous Period"
                  dataKey="B"
                  stroke="hsl(var(--chart-2, 160 100% 40%))"
                  fill="hsl(var(--chart-2, 160 100% 40%))"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Score Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Match Score Distribution
            </CardTitle>
            <CardDescription>Distribution of matching algorithm scores</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart data={matchScoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="score" name="Match Score" />
                <YAxis dataKey="count" name="Count" />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                <Scatter dataKey="count" fill="hsl(var(--chart-1, 220 90% 56%))" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
