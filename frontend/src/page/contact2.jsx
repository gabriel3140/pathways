import React from 'react'
import Studentsnavbar from '../components/studentsnavbar'
import Footer from '../components/footer'
import banner from '../assets/nu-lipa-hero.jpg'
import maps from '../assets/NULIPAMAPS.png'
import fabits from '../assets/Mr.Fabito.png'
import doc from '../assets/Doc.Alcoba.png'
import { MapPin, Phone, Mail } from 'lucide-react';

function Contact() {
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

      <div className="relative h-48 w-full">
        <img
          src={banner}
          alt="NU Campus Building"
          className="w-full h-[200px] object-cover"
        />
      </div>

      <main className="flex-grow">
        {/* Contact Section */}
        <section className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-semibold mb-4">National University Lipa Contact Us</h1>

          <div className="space-y-2 mb-6">
            <div className="flex items-start gap-2">
              <MapPin className="h-5 w-5 text-gray-700 mt-0.5 flex-shrink-0" />
              <p>SM City Lipa, Ayala Highway, Lipa City, Philippines</p>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-gray-700 flex-shrink-0" />
              <p>0917 558 5472</p>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-gray-700 flex-shrink-0" />
              <p>admission@nu-lipa.edu.ph</p>
            </div>
          </div>

          <hr className="border-yellow-400 my-6" />

          {/* University Location */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div>
              <h2 className="text-xl font-semibold mb-4">University Location</h2>
              <p className="mb-4">
                NU Lipa is strategically located inside SM City Lipa, offering a dynamic learning environment that
                blends academic excellence with modern facilities.
              </p>
              <p className="mb-4">
                As part of the National University system, NU Lipa is committed to providing high-quality education,
                fostering innovation, and developing globally competitive graduates.
              </p>
              <p className="mb-4">
                The school caters to a wide range of programs, including Business, Computing, Engineering, and Health
                Sciences, developing students with the skills necessary for academic and extracurricular growth.
              </p>
              <p>
                With its strategic location inside SM Lipa, NU Lipa provides students with a convenient, accessible, and
                secure environment that supports both academic and extracurricular growth.
              </p>
            </div>
            <div className="h-64 md:h-auto relative">
              <img src={maps} alt="NU Lipa Location Map" className="object-cover h-400px rounded-md" />

            </div>
          </div>

          {/* Faculty Profiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden mb-4">
                <img alt="Profile" width={128} height={128} className="object-cover" />
              </div>
              <h3 className="font-semibold">Mr. Avel Palupit</h3>
              <p className="text-sm text-gray-600">NU Lipa</p>
              <p className="text-sm text-gray-600">Executive Director</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full bg-blue-800 overflow-hidden mb-4">
                <img src={doc} alt="Profile" width={128} height={128} className="object-cover" />
              </div>
              <h3 className="font-semibold">Doc. Rowena C. Alcoba</h3>
              <p className="text-sm text-gray-600">NU Lipa </p>
              <p className="text-sm text-gray-600">Academe Industry Linkages Placement Office (AILPO)</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden mb-4">
                <img alt="Profile" width={128} height={128} className="object-cover" />
              </div>
              <h3 className="font-semibold">Mrs. Tiffany Gail M. Nova</h3>
              <p className="text-sm text-gray-600">NU Lipa</p>
              <p className="text-sm text-gray-600">Senior Highschool Principal</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full bg-blue-800 overflow-hidden mb-4">
                <img src={fabits} alt="Profile" width={128} height={128} className="object-cover" />
              </div>
              <h3 className="font-semibold">Mr. Bernie Fabito</h3>
              <p className="text-sm text-gray-600">NU Lipa</p>
              <p className="text-sm text-gray-600">Academic Director</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>

  )
}

export default Contact;