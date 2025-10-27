import React from 'react'
import { LayoutDashboard, Handshake, Users, Bell, Briefcase, ChartCandlestick, Activity } from "lucide-react";


function Sidebar() {
  return (
    <aside className="w-40 bg-indigo-800 text-white">
          <nav className="py-6">
            <ul className="space-y-6">
              <li>
                <a href="/p_dashboard" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  <span>Dashboard</span>
                </a>
              </li>
              <li>
                <a href="/opportunities" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>Opportunities</span>
                </a>
              </li>
              <li>
                <a href="/edit_manage" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Manage Listings</span>
                </a>
              </li>
              <li> 
                <a href="/application" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Students</span>
                </a>
              </li>
              <li>
                <a href="/ongoing" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <ChartCandlestick className="mr-2 h-5 w-5" />
                  <span>Ongoing OJT</span>
                </a>
              </li>
              <li>
                <a href="/evaluation" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <ChartCandlestick className="mr-2 h-5 w-5" />
                  <span>Evaluation</span>
                </a>
              </li>
              <li>
                <a href="/documents" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <ChartCandlestick className="mr-2 h-5 w-5" />
                  <span>Document Submissions</span>
                </a>
              </li>
              <li>
                <a href="/p_activitylogs" className="flex items-center px-4 py-2 hover:bg-indigo-700">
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