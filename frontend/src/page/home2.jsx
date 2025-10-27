"use client";

import React, { useEffect, useMemo, useState } from "react";
import Studentsnavbar from "../components/studentsnavbar"; // keep your existing navbar
import Footer from "../components/footer";                  // keep your existing footer
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

// Helper to compute display name from localStorage (or query)
function useDisplayName() {
  const [name, setName] = useState("Guest");

  useEffect(() => {
    try {
      const ud = JSON.parse(localStorage.getItem("user_data") || "{}");
      const dn = localStorage.getItem("display_name");
      // Prefer explicit display_name, then compose from user_data
      const full =
        (dn && dn.trim()) ||
        (ud?.firstName ? `${ud.firstName} ${ud.lastName || ""}`.trim() : "") ||
        "";
      setName(full || "Guest");
    } catch (_e) {
      setName("Guest");
    }
  }, []);

  // Also accept ?firstName=... as a very last resort (if you used query params before)
  const withQueryFallback = useMemo(() => {
    if (name !== "Guest") return name;
    const qp = new URLSearchParams(window.location.search);
    const fn = qp.get("firstName");
    const ln = qp.get("lastName");
    const qn = `${fn || ""} ${ln || ""}`.trim();
    return qn || name;
  }, [name]);

  return withQueryFallback;
}

export default function Home2() {
  const displayName = useDisplayName();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Your existing student navbar — if it shows name, it can read display_name too */}
      <Studentsnavbar />

      <main className="flex-1">
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          {/* Hero / Greeting */}
          <Card className="bg-gradient-to-r from-blue-50 to-amber-50 border-0 shadow-md">
            <CardHeader className="space-y-1">
              <div className="flex items-center gap-2 text-blue-700">
                <Sparkles className="h-5 w-5" />
                <span className="uppercase tracking-wide text-xs font-semibold">Welcome back</span>
              </div>
              <CardTitle className="text-3xl md:text-4xl font-bold">
                Hi, {displayName}!
              </CardTitle>
              <CardDescription className="text-base">
                Your personalized internship dashboard is ready.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <Badge variant="outline" className="border-green-200 text-green-700">Profile Verified</Badge>
              <Badge variant="outline" className="border-amber-200 text-amber-700">Recommendations Updated</Badge>
              <Button className="ml-auto" onClick={() => (window.location.href = "/internship")}>
                View Matches
              </Button>
            </CardContent>
          </Card>

          {/* Your existing sections go below… keep your current content */}
          {/* Example placeholder content: */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recommended Internships</CardTitle>
                <CardDescription>Based on your profile and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Go to the <Button variant="link" className="px-1" onClick={() => (window.location.href = "/internship")}>Internships</Button> tab to view all matches.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
                <CardDescription>Boost your match score</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <div>• Keep your technical & soft skills updated</div>
                <div>• Add preferred industries & locations</div>
                <div>• Apply to at least 3 roles this week</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
