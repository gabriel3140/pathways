// login.jsx
"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiBase } from "@/lib/apiBase";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import nulipa from "../assets/nulipalogo.png";
import campus from "../assets/nu-lipa-hero.jpg";

/* ---------------- JSON guard: avoids HTML error pages ---------------- */
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  const data = isJson ? await res.json() : { message: await res.text() };
  if (!res.ok || (isJson && data?.ok === false)) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

const API = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

/* Map UI <-> backend role strings */
const roleMap = {
  "super-admin": "Super Admin",
  "ojt-coordinator": "OJT Coordinator",
  partner: "Partner",
  dean: "Dean",
  ailpo: "AILPO",
};

export default function Login() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState("student");
  const [submitting, setSubmitting] = useState(false);

  const routes = {
    student: "/home2",
    dean: "/oversight_dashboard",
    ailpo: "/dashboard",
    "super-admin": "/opportunity_management",
    partner: "/P_dashboard",
    "ojt-coordinator": "/a_dashboard",
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const email = document.getElementById("email")?.value?.trim() || "";
    const password = document.getElementById("password")?.value || "";
    if (!email || !password) {
      alert("Enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);

      if (userType === "student") {
        // Student auth
        const data = await fetchJSON(`${API}/api/students/login`, {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        const u = data.user || {};
        const displayName = `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Student";

        localStorage.setItem("user_token", `session-${u.student_id || "student"}`);
        localStorage.setItem("user_type", "student");
        localStorage.setItem("user_data", JSON.stringify({
          studentId: u.student_id,
          email: u.email,
          firstName: u.first_name,
          lastName: u.last_name,
          academicProgram: u.academic_program,
          technicalSkills: u.technical_skills || [],
          softSkills: u.soft_skills || [],
          preferredIndustries: u.preferred_industries || [],
          preferredLocations: u.preferred_locations || [],
        }));
        localStorage.setItem("display_name", displayName);
        navigate(routes[userType], { replace: true });
        return;
      }

      // Partner-specific login
      if (userType === "partner") {
        const d = await fetchJSON(`${API}/api/partner/login`, {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        
        const u = d.partner || {};
        
        // Store the ACTUAL Bearer token from the API response
        if (d.token) {
          localStorage.setItem("user_token", d.token);
          localStorage.setItem("partner_token", d.token); // Also store as partner_token for compatibility
        }
        
        localStorage.setItem("user_type", "partner");
        localStorage.setItem("user_data", JSON.stringify({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role || "Partner",
          company: u.company,
          phone: u.phone,
          status: u.status,
        }));
        localStorage.setItem("partner_data", JSON.stringify(u)); // For Header.jsx compatibility
        localStorage.setItem("display_name", u.name || "Partner");
        navigate(routes[userType], { replace: true });
        return;
      }

      // Non-student roles: unified login
      const apiRole = roleMap[userType];
      const d = await fetchJSON(`${API}/api/users/login`, {
        method: "POST",
        body: JSON.stringify({ email, password, role: apiRole }),
      });

      const u = d.user || {};
      
      // Store the ACTUAL Bearer token from the API response
      if (d.token) {
        localStorage.setItem("user_token", d.token);
      }
      
      localStorage.setItem("user_type", userType);
      localStorage.setItem("user_data", JSON.stringify({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        company: u.company,
        status: u.status,
      }));
      localStorage.setItem("display_name", u.name || apiRole);
      navigate(routes[userType], { replace: true });
    } catch (err) {
      alert(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `url(${campus})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Login Card */}
        <div className="bg-[#f8f7f2] border border-black/10 rounded-2xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.25)] relative overflow-hidden">
          {/* NU Logo */}
          <img
            src={nulipa}
            alt="NU Lipa Logo"
            className="absolute top-4 left-4 w-10 h-10 object-contain"
          />

          {/* Back */}
          <button
            onClick={() => navigate("/")}
            className="absolute top-4 right-4 flex items-center gap-2 text-black hover:opacity-80"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Back</span>
          </button>

          {/* Title */}
          <div className="text-center mb-4 mt-8">
            <h1 className="text-2xl font-bold text-black">Welcome Back!</h1>
            <p className="text-sm text-black/70">Sign in with your account and continue where you left off.</p>
          </div>

          {/* Yellow section */}
          <div className="bg-[#f7cf47] rounded-xl p-5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]">
            <form className="space-y-4" onSubmit={handleLogin}>
              {/* User type */}
              <div className="space-y-2">
                <Label className="text-black font-medium">Sign in as</Label>
                <Select value={userType} onValueChange={setUserType}>
                  <SelectTrigger className="bg-white border-0 h-12">
                    <SelectValue placeholder="Select user type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white text-black">
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="partner">Industry Partner</SelectItem>
                    <SelectItem value="dean">Dean</SelectItem>
                    <SelectItem value="ojt-coordinator">OJT Coordinator</SelectItem>
                    <SelectItem value="ailpo">AILPO</SelectItem>
                    <SelectItem value="super-admin">Academic Director</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-black font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="bg-white border-0 h-12 placeholder:text-gray-500"
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-black font-medium">Password</Label>
                  {userType === "student" && (
                    <a
                      href="/forgot-password"
                      className="text-xs text-black/70 hover:text-black underline"
                    >
                      Forgot Password?
                    </a>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  className="bg-white border-0 h-12 placeholder:text-gray-500"
                  required
                />
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="w-full bg-black text-white h-12 hover:opacity-90"
                disabled={submitting}
              >
                {submitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </div>

          {/* Register link */}
          <div className="text-center mt-4">
            <p className="text-black/70 mb-2">{"Don't have an Account?"}</p>
            <a href="/tokenregister" className="text-black font-semibold underline hover:no-underline">
              Register Now!
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
