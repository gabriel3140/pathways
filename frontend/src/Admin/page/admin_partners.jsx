import React, { useState } from 'react';
import Header from "../components/Admin_header";
import Sidebar from "../components/Admin_sidebar";
import { Search, Filter, Calendar, AlertTriangle, CheckCircle, FileText } from 'lucide-react';

export default function Admin_partnerships() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const partners = [
    {
      id: 1,
      name: "Bureau of Fire",
      industry: "Government Agency",
      startDate: "Sept. 18, 2021",
      expirationDate: "June 1, 2025",
      renewalStatus: "Pending Review",
      contract: "MOA",
    },
    {
      id: 2,
      name: "OMNI Aviation",
      industry: "Aviation Services",
      startDate: "July 25, 2021",
      expirationDate: "Dec. 25, 2025",
      renewalStatus: "Active",
      contract: "MOA",
    },
    {
      id: 3,
      name: "DOT-REGION 3",
      industry: "Transportation",
      startDate: "May 11, 2022",
      expirationDate: "May 30, 2025",
      renewalStatus: "Expiring Soon",
      contract: "MOA",
    },
    {
      id: 4,
      name: "IBM Business Services, Inc.",
      industry: "Technology",
      startDate: "Nov. 12, 2021",
      expirationDate: "Nov. 12, 2025",
      renewalStatus: "Active",
      contract: "MOA",
    },
    {
      id: 5,
      name: "WILSHIRE Financial Network",
      industry: "Financial Services",
      startDate: "June 25, 2021",
      expirationDate: "June 10, 2025",
      renewalStatus: "Expiring Soon",
      contract: "MOA",
    },
    {
      id: 6,
      name: "Rajah Travel Corporation",
      industry: "Travel & Tourism",
      startDate: "March 29, 2022",
      expirationDate: "Dec. 29, 2025",
      renewalStatus: "Active",
      contract: "MOA",
    },
    {
      id: 7,
      name: "Amadeus Marketing Philippines INC",
      industry: "Marketing & Advertising",
      startDate: "July 7, 2021",
      expirationDate: "Oct. 7, 2025",
      renewalStatus: "Active",
      contract: "MOA",
    },
  ];

  const isNearExpiration = (expirationDateStr) => {
    const today = new Date();
    const expirationDate = new Date(expirationDateStr);
    const timeDiff = expirationDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff <= 90;
  };

  const getStatusBadge = (renewalStatus, expirationDate) => {
    const isExpiring = isNearExpiration(expirationDate);
    
    if (isExpiring || renewalStatus === "Expiring Soon") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Expiring Soon
        </span>
      );
    }
    
    if (renewalStatus === "Active") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Active
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        <Calendar className="w-3 h-3 mr-1" />
        {renewalStatus}
      </span>
    );
  };

  const getDaysUntilExpiration = (expirationDateStr) => {
    const today = new Date();
    const expirationDate = new Date(expirationDateStr);
    const timeDiff = expirationDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff;
  };

  const filteredPartners = partners.filter(partner => {
    const matchesSearch = partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         partner.industry.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'expiring') return matchesSearch && isNearExpiration(partner.expirationDate);
    if (filterStatus === 'active') return matchesSearch && partner.renewalStatus === 'Active';
    
    return matchesSearch;
  });

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Partnerships Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Table Header with Search and Filter */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Partnership Agreements</h2>
                  <p className="text-sm text-gray-600 mt-1">Manage and monitor all partnership contracts ({partners.length} total)</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search partnerships..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full sm:w-64"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Filter className="text-gray-400 w-4 h-4" />
                    <select
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active Only</option>
                      <option value="expiring">Expiring Soon</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Table Content */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Partner Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiration Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Renewal Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contract</th>

                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPartners.map((partner) => {
                    const daysLeft = getDaysUntilExpiration(partner.expirationDate);
                    const isExpiring = daysLeft <= 90;
                    
                    return (
                      <tr key={partner.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{partner.name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {partner.industry}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {partner.startDate}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{partner.expirationDate}</div>
                          {isExpiring && (
                            <div className="text-xs text-amber-600 font-medium mt-1">{daysLeft} days left</div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(partner.renewalStatus, partner.expirationDate)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
                            <FileText className="w-3 h-3 mr-1" />
                            {partner.contract}
                          </span>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            {filteredPartners.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">No partnerships found matching your criteria.</div>
                <p className="text-gray-400 text-sm mt-2">Try adjusting your search or filter settings.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}