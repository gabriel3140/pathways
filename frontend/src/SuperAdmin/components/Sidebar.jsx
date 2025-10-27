import React from 'react'
import { LayoutDashboard, Handshake, Users, Briefcase, KeyRound, Activity, Bell } from "lucide-react";


function Sidebar() {
  return (
    <aside className="w-40 bg-indigo-800 text-white">
          <nav className="py-6">
            <ul className="space-y-6">
              <li>
                <a href="/dashboard" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  <span>Dashboard</span>
                </a>
              </li>
              <li>
                <a href="/repository" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Handshake className="mr-2 h-5 w-5" />
                  <span>Repository</span>
                </a>
              </li>
              <li>
                <a href="/reports-dashboard" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>Reports</span>
                </a>
              </li>
              <li>
                <a href="/partnerships" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Handshake className="mr-2 h-5 w-5" />
                  <span>Partnerships</span>
                </a>
              </li>
              <li>
                <a href="/opportunity_management" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Opportunity Management</span>
                </a>
              </li>
              <li>
                <a href="/explorepartners" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Explore Partnerships</span>
                </a>
              </li>
              <li>
                <a href="/analytics" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>Analytics</span>
                </a>
              </li>
              <li>
                <a href="/analytics_reports" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>Analytics & Reports</span>
                </a>
              </li>
              <li>
                <a href="/usermanagement" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>User Management</span>
                </a>
              </li>
              <li>
                <a href="/students" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Students</span>
                </a>
              </li>
              <li>
                <a href="/evaluation_feedback" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Evalutation Feedback</span>
                </a>
              </li>
              <li>
                <a href="/auditlog" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Audit Logs</span>
                </a>
              </li>
              <li>
                <a href="/token" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <KeyRound className="mr-2 h-5 w-5" />
                  <span>Token</span>
                </a>
              </li>
              <li>
                <a href="/activitylogs" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>Activity Logs</span>
                </a>
              </li>
            </ul>
          </nav>
        </aside>
  )
}

export default Sidebar