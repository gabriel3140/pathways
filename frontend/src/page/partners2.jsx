import React from 'react';
import Studentsnavbar from '../components/studentsnavbar';
import Footer from '../components/footer';
import Lorenzo from '../assets/lorenzo.png'
import Abundio from '../assets/abundio.png'
import Cintai from '../assets/cintai.png'
import DPWH from '../assets/DPWH.png'
import Metrolipa from '../assets/metro_lipa.jpg'
import Mediatrix from '../assets/marymediatrix.jpg'


function Partners() {
  const partners = [
    {
      name: "Abundio Torre Memorial Elementary School",
      logo: Abundio,
      industryType: "Education",
      startDate: "April 30, 2024",
      expirationDate: "April 29, 2026",
      renewalStatus: "April 29, 2026",
      contract: "MOA",
    },
    {
      name: "Coritos Garden Inc.",
      logo: Cintai,
      industryType: "Resort",
      startDate: "March 25, 2024",
      expirationDate: "March 24, 2029",
      renewalStatus: "March 24, 2029",
      contract: "MOA",
    },
    {
      name: "Torre Lorenzo Sales & Marketing",
      logo: Lorenzo,
      industryType: "Real Estate",
      startDate: "May 1, 2023",
      expirationDate: "NA",
      renewalStatus: "NA",
      contract: "MOA",
    },
    {
      name: "DPWH",
      logo: DPWH,
      industryType: "Training",
      startDate: "January 13, 2025",
      expirationDate: "January 13, 2030",
      renewalStatus: "January 13, 2030",
      contract: "MOA",
    },
    {
      name: "Mary Mediatrix Medical Center",
      logo: Mediatrix,
      industryType: "Health",
      startDate: "September 1, 2023",
      expirationDate: "August 31, 2024",
      renewalStatus: "August 31, 2024",
      contract: "MOA",
    },
    {
      name: "Metro Lipa",
      logo: Metrolipa,
      industryType: "Health",
      startDate: "January 4, 2024",
      expirationDate: "January 4, 2025",
      renewalStatus: "January 4, 2025",
      contract: "MOA",
    },
  ];



  return (
    <div className="flex flex-col min-h-screen">
      <Studentsnavbar />
      <div className="bg-yellow-400 py-2">
        <div className="container mx-auto px-4">
          <nav className="text-right space-x-8">
            <a href="/internship" className="hover:underline font-medium">
              Internship
            </a>
            <a href="/post_assessment" className="hover:underline font-medium">
              Assessment
            </a>
            <a href="/partners2" className="hover:underline font-medium">
              Industry Partners
            </a>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <button
            onClick={() => window.history.back()}
            className="mr-4 p-2 hover:bg-gray-100 rounded"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-semibold uppercase text-gray-800">
            INDUSTRY PARTNERS
          </h1>
        </div>

        {/* Partners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {partners.map((partner, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start gap-4">
                {/* Logo/Photo */}
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                    <img
                      src={partner.logo}
                      alt={`${partner.name} logo`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-3 leading-tight">
                    {partner.name}
                  </h3>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Industry Type:</span>
                      <span className="text-gray-900">{partner.industryType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Start Date:</span>
                      <span className="text-gray-900">{partner.startDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expiration:</span>
                      <span className="text-gray-900">{partner.expirationDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Renewal Status:</span>
                      <span className="text-gray-900">{partner.renewalStatus}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Contract:</span>
                      <span className="text-blue-600 font-medium">{partner.contract}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Partners;