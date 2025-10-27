import React from 'react'
import { LayoutDashboard, Handshake, Users, Briefcase, Activity, FileCheck, Key } from "lucide-react";


function Sidebar() {
  return (
    <aside className="w-40 bg-indigo-800 text-white">
          <nav className="py-6">
            <ul className="space-y-6">
              <li>
                <a href="/a_dashboard" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  <span>Dashboard</span>
                </a>
              </li>
              <li>
                <a href="/a_analytics" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                 <Activity className="mr-2 h-5 w-5" />
                 <span>Analytics & Report</span>
              </a>
              </li>
              <li>
                <a href="/token_management" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Key className="mr-2 h-5 w-5" />
                  <span>Token Management</span>
                </a>
              </li>
              <li>
                <a href="/partner_recommendation" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Recommend Partnerships</span>
                </a>
              </li> 
              <li>
                <a href="/onboarding" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Partner Onboarding</span>
                </a>
              </li> 
              <li>
                <a href="/matching" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Internship Matching</span>
                </a>
              </li> 
              <li>
                <a href="/matching_oversight" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Matching Oversight</span>
                </a>
              </li> 
              <li>
                <a href="/student_monitoring" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Student Monitoring</span>
                </a>
              </li>
              <li>
                <a href="/a_evaluation_feedback" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Evaluation & Feedback</span>
                </a>
              </li>
              <li>
                <a href="/oversight" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>Oversight</span>
                </a>
              </li>
              <li>
                <a href="/endorsement" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Validation & Endorsement</span>
                </a>
              </li>
              <li>
                <a href="/a_activitylogs" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Activity Logs</span>
                </a>
              </li>
                
            </ul>
          </nav>
        </aside>
  )
}

export default Sidebar