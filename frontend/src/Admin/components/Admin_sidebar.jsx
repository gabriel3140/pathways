import React from 'react'
import { LayoutDashboard, Handshake, Users, Bell, Briefcase, Activity } from "lucide-react";


function Sidebar() {
  return (
    <aside className="w-40 bg-indigo-800 text-white">
          <nav className="py-6">
            <ul className="space-y-6">
              <li>
                <a href="/oversight_dashboard" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <LayoutDashboard className="mr-2 h-5 w-5" />
                  <span>Oversight Validation</span>
                </a>
              </li>                                                                                                                                                        
                <li>
                <a href="/school_analytics" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Activity className="mr-2 h-5 w-5" />
                  <span>School Analytics</span>
                </a>
              </li>
              <li>
                <a href="/partner_alignment" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  <span>Partner Alignment Viewer</span>
                </a>
              </li>
                <li>
                <a href="/D_account_management" className="flex items-center px-4 py-2 hover:bg-indigo-700">
                  <Users className="mr-2 h-5 w-5" />
                  <span>Coordinator Management</span>
                </a>
              </li> 
              <li>
                <a href="/dean_activitylogs" className="flex items-center px-4 py-2 hover:bg-indigo-700">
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