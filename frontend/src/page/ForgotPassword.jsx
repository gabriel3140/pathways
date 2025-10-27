// ForgotPassword.jsx
"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, Lock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiBase } from "@/lib/apiBase";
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

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: code, 3: password, 4: success
  const [identifier, setIdentifier] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Request reset code
  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!identifier.trim()) {
      setError("Please enter your email or student ID");
      return;
    }

    try {
      setSubmitting(true);
      const data = await fetchJSON(`${API}/api/students/forgot-password`, {
        method: "POST",
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      setMaskedEmail(data.masked_email || "your email");
      setStep(2); // Move to code entry
    } catch (err) {
      setError(err.message || "Failed to send reset code");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Verify code and reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    // Validation
    if (!code.trim() || code.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }

    if (!newPassword) {
      setError("Please enter a new password");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setSubmitting(true);
      await fetchJSON(`${API}/api/students/reset-password`, {
        method: "POST",
        body: JSON.stringify({
          identifier: identifier.trim(),
          reset_code: code.trim(),
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        }),
      });

      setStep(3); // Move to success
    } catch (err) {
      setError(err.message || "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  // Resend code
  const handleResendCode = async () => {
    if (submitting) return;
    setError("");
    
    try {
      setSubmitting(true);
      const data = await fetchJSON(`${API}/api/students/forgot-password`, {
        method: "POST",
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      
      setMaskedEmail(data.masked_email || "your email");
      alert("A new code has been sent to your email!");
    } catch (err) {
      setError(err.message || "Failed to resend code");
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
        {/* Card */}
        <div className="bg-[#f8f7f2] border border-black/10 rounded-2xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.25)] relative overflow-hidden">
          {/* NU Logo */}
          <img
            src={nulipa}
            alt="NU Lipa Logo"
            className="absolute top-4 left-4 w-10 h-10 object-contain"
          />

          {/* Back Button */}
          <button
            onClick={() => navigate("/login")}
            className="absolute top-4 right-4 flex items-center gap-2 text-black hover:opacity-80"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Back to Login</span>
          </button>

          {/* STEP 1: Request Reset Code */}
          {step === 1 && (
            <>
              <div className="text-center mb-4 mt-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#f7cf47] rounded-full mb-4">
                  <Mail size={32} className="text-black" />
                </div>
                <h1 className="text-2xl font-bold text-black">Forgot Password?</h1>
                <p className="text-sm text-black/70 mt-2">
                  No worries! Enter your email or student ID and we'll send you a reset code.
                </p>
              </div>

              <div className="bg-[#f7cf47] rounded-xl p-5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]">
                <form className="space-y-4" onSubmit={handleRequestReset}>
                  <div className="space-y-2">
                    <Label htmlFor="identifier" className="text-black font-medium">
                      Email or Student ID
                    </Label>
                    <Input
                      id="identifier"
                      type="text"
                      placeholder="e.g., student@students.nu-lipa.edu.ph"
                      className="bg-white border-0 h-12 placeholder:text-gray-500"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                    />
                  </div>

                  {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-black text-white h-12 hover:opacity-90"
                    disabled={submitting}
                  >
                    {submitting ? "Sending..." : "Send Reset Code"}
                  </Button>
                </form>
              </div>
            </>
          )}

          {/* STEP 2: Enter Code & New Password */}
          {step === 2 && (
            <>
              <div className="text-center mb-4 mt-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#f7cf47] rounded-full mb-4">
                  <Lock size={32} className="text-black" />
                </div>
                <h1 className="text-2xl font-bold text-black">Reset Password</h1>
                <p className="text-sm text-black/70 mt-2">
                  We've sent a 6-digit code to <strong>{maskedEmail}</strong>
                </p>
              </div>

              <div className="bg-[#f7cf47] rounded-xl p-5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]">
                <form className="space-y-4" onSubmit={handleResetPassword}>
                  <div className="space-y-2">
                    <Label htmlFor="code" className="text-black font-medium">
                      6-Digit Code
                    </Label>
                    <Input
                      id="code"
                      type="text"
                      placeholder="Enter 6-digit code"
                      className="bg-white border-0 h-12 placeholder:text-gray-500 text-center text-2xl tracking-widest"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      maxLength={6}
                      required
                    />
                    <p className="text-xs text-black/60">
                      Code expires in 15 minutes
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-black font-medium">
                      New Password
                    </Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Enter new password"
                      className="bg-white border-0 h-12 placeholder:text-gray-500"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-black font-medium">
                      Confirm Password
                    </Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      className="bg-white border-0 h-12 placeholder:text-gray-500"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>

                  {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-black text-white h-12 hover:opacity-90"
                    disabled={submitting}
                  >
                    {submitting ? "Resetting..." : "Reset Password"}
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleResendCode}
                      className="text-sm text-black underline hover:no-underline"
                      disabled={submitting}
                    >
                      Didn't receive the code? Resend
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* STEP 3: Success */}
          {step === 3 && (
            <>
              <div className="text-center mb-4 mt-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4">
                  <CheckCircle size={32} className="text-white" />
                </div>
                <h1 className="text-2xl font-bold text-black">Password Reset Successful!</h1>
                <p className="text-sm text-black/70 mt-2">
                  Your password has been reset successfully. You can now login with your new password.
                </p>
              </div>

              <div className="bg-[#f7cf47] rounded-xl p-5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]">
                <Button
                  onClick={() => navigate("/login")}
                  className="w-full bg-black text-white h-12 hover:opacity-90"
                >
                  Go to Login
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

