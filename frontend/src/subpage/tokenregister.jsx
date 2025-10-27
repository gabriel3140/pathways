"use client";

import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Users, Lock, Clock, ArrowRight, ArrowLeft } from "lucide-react"

export default function HomePage() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1); // Go back to previous page
  };
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 py-24 px-6 overflow-hidden">
        {/* Back Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="absolute top-6 left-6 text-white hover:text-blue-200 hover:bg-white/10 z-10"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>

        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-32 h-32 bg-yellow-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-yellow-300 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-yellow-200 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Secure Token-Based
            <span className="block text-transparent bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text">
              Registration System
            </span>
          </h1>

          <p className="text-xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed">
            Empower college students with secure, time-sensitive registration tokens issued by authorized
            administrators. Experience seamless, protected enrollment with enterprise-grade security.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              className="bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-blue-900 font-semibold px-8 py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
              size="lg"
              onClick={() => (window.location.href = "/token_input")}
            >
              <Users className="w-5 h-5 mr-2" />
              Register as Student
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">Why Choose Our Platform?</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Built with cutting-edge security and user experience in mind
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100/50 hover:from-blue-100 hover:to-blue-200/50">
              <CardHeader className="text-center p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-blue-900 mb-4">Secure Tokens</CardTitle>
                <CardDescription className="text-slate-600 text-lg leading-relaxed">
                  Military-grade cryptographic security ensures only authorized students can register with one-time use tokens
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-yellow-100/50 hover:from-yellow-100 hover:to-yellow-200/50">
              <CardHeader className="text-center p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-blue-900 mb-4">Time-Sensitive</CardTitle>
                <CardDescription className="text-slate-600 text-lg leading-relaxed">
                  Smart expiration system prevents unauthorized access while ensuring students have adequate time to register
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100/50 hover:from-blue-100 hover:to-blue-200/50">
              <CardHeader className="text-center p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-blue-900 mb-4">Admin Control</CardTitle>
                <CardDescription className="text-slate-600 text-lg leading-relaxed">
                  Comprehensive dashboard gives deans and administrators complete control over token generation and student eligibility
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6 bg-gradient-to-r from-blue-900 to-blue-800">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="text-white">
              <div className="text-4xl font-bold text-yellow-400 mb-2">99.9%</div>
              <div className="text-blue-200">Security Success Rate</div>
            </div>
            <div className="text-white">
              <div className="text-4xl font-bold text-yellow-400 mb-2">50K+</div>
              <div className="text-blue-200">Students Registered</div>
            </div>
            <div className="text-white">
              <div className="text-4xl font-bold text-yellow-400 mb-2">200+</div>
              <div className="text-blue-200">Partners Trust Us</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-4">
              NU <span className="text-yellow-400">Pathways</span>
            </div>
            <p className="text-slate-400 mb-6">Secure Student Registration Platform</p>
            <div className="border-t border-slate-800 pt-6">
              <p className="text-slate-500">
                &copy; 2024 NU Pathways. All rights reserved. Secure Student Registration.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

