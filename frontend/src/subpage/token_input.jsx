"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, CheckCircle, ArrowLeft } from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

/* helper */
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
  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(`Non-JSON response (${res.status}).\n${text.slice(0, 500)}`);
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState(false);

  // Prefill from ?token=... in the email link
  useEffect(() => {
    const qp = new URLSearchParams(window.location.search);
    const t = qp.get("token");
    if (t) setToken(String(t).toUpperCase());
  }, []);

  const handleValidate = async () => {
    if (!token.trim()) { alert("Please enter your token."); return; }
    setIsValidating(true);
    try {
      const API_BASE = getApiBase();
      const data = await fetchJSON(`${API_BASE}/tokens/validate`, {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      if (!data?.ok) throw new Error(data?.message || "Invalid token");

      setIsValid(true);
      localStorage.setItem("prefill_email", data.email || "");
      setTimeout(() => { window.location.href = "/profilesetup"; }, 1200);
    } catch (e) {
      alert(e.message || "Validation failed");
    } finally {
      setIsValidating(false);
    }
  };

  const handleBack = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md bg-white shadow-2xl border-0 relative animate-in fade-in-0 zoom-in-95 duration-300">
          <CardHeader className="text-center pb-6 pt-8 relative">
            {/* Back Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="absolute left-4 top-4 text-gray-600 hover:text-gray-800 hover:bg-gray-100"
              disabled={isValidating}
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <div
              className={`mx-auto mb-6 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 ${
                isValid ? "bg-gradient-to-br from-green-500 to-green-600" : "bg-gradient-to-br from-blue-600 to-blue-700"
              }`}
            >
              {isValid ? <CheckCircle className="h-8 w-8 text-white" /> : <Shield className="h-8 w-8 text-white" />}
            </div>

            <CardTitle className="text-2xl font-bold tracking-tight">
              {isValid ? "Token Verified" : "Enter Your Secure Token"}
            </CardTitle>
            <CardDescription className="text-base">
              {isValid ? "Great! Redirecting you to profile setup…" : "Paste the token provided by your coordinator to get started."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 pb-8">
            <div className="grid gap-2">
              <Label htmlFor="token" className="text-base">Token</Label>
              <Input
                id="token"
                placeholder="XXXX-XXXX-XXXX"
                className="h-12 text-lg tracking-widest text-center"
                value={token}
                onChange={(e) => setToken(e.target.value.toUpperCase())}
                disabled={isValid}
              />
              <p className="text-sm text-muted-foreground">This token can be used once and will expire after a set time.</p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleValidate}
                className={`w-full h-12 font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200 border-2 ${
                  isValid
                    ? "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 border-green-400/20 hover:border-green-400/40"
                    : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 border-amber-400/20 hover:border-amber-400/40"
                } text-white`}
                disabled={!token.trim() || isValidating || isValid}
              >
                {isValidating ? (
                  <>
                    <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Validating…
                  </>
                ) : isValid ? (
                  "Redirecting…"
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    Validate Token
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Having trouble? Contact your coordinator for a new token.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
