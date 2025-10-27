import React from 'react'
import { LayoutDashboard, Handshake, Users, Briefcase, KeyRound, Activity } from "lucide-react";


function Sidebar() {
  return (
    <aside className="w-40 bg-indigo-800 text-white">
          <nav className="py-6">
            <ul className="space-y-6">
              <li>
                <a href="/application_review" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  <span>Student Application Review</span>
                </a>
              </li>
              <li>
                <a href="/internship_monitoring" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Internship Monitoring</span>
                </a>
              </li>
              <li>
                <a href="/post_internship" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Post-Intership Validation</span>
                </a>
              </li>
              <li>
                <a href="/departmental_dashboard" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Departmental Dashboard</span>
                </a>
              </li>
              <li>
                <a href="/partner_interaction" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Handshake className="mr-2 h-5 w-5" />
                  <span>Partner Interaction Records</span>
                </a>
              </li>
              <li>
                <a href="/report_summary" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Handshake className="mr-2 h-5 w-5" />
                  <span>Report and Summary</span>
                </a>
              </li>
              <li>
                <a href="/o_activitylogs" className="flex items-center px-4 py-2 hover:bg-indigo-700">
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