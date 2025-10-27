import React, { useEffect, useRef } from 'react'
import Navbar from '../components/navbar'
import Footer from '../components/footer'
import banner from '../assets/nu-lipa-hero.jpg'
import fabits from '../assets/Mr.Fabito.png'
import doc from '../assets/Doc.Alcoba.png'
import { MapPin, Phone, Mail } from 'lucide-react';

function Contact() {
  const mapRef = useRef(null);

  useEffect(() => {
    const loadGoogleMaps = () => {
      // Check if Google Maps is already loaded
      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }

      // Load Google Maps API
      const script = document.createElement('script');
      // For now, using a placeholder key. Replace with your actual API key
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyClYWinXc_KFJlFNUQl9LyGHz0mtpji_mQ';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = initializeMap;
      script.onerror = () => {
        console.error('Failed to load Google Maps API. Please check your API key.');
        // Fallback: show a message instead of the map
        if (mapRef.current) {
          mapRef.current.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #27ae60; color: white; text-align: center; padding: 20px; border-radius: 8px;">
              <div>
                <h3 style="margin: 0 0 10px 0;">📍 National University Lipa</h3>
                <p style="margin: 0 0 5px 0;">SM City Lipa, Ayala Highway</p>
                <p style="margin: 0 0 5px 0;">Lipa City, Philippines</p>
                <p style="margin: 0; font-size: 14px; opacity: 0.9;">Please add your Google Maps API key to see the interactive map</p>
              </div>
            </div>
          `;
        }
      };
      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!mapRef.current) return;

      // NU Lipa coordinates (approximate location near SM City Lipa)
      // Using the Google Plus Code "X546+8W Lipa City, Batangas"
      // The Plus Code corresponds to approximately: 13.9416, 121.1637
      const nuLipaLocation = {
        lat: 13.955789,
        lng: 121.162554
      };

      const map = new window.google.maps.Map(mapRef.current, {
        center: nuLipaLocation,
        zoom: 18,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'on' }]
          }
        ]
      });

      // Open info window on marker click
      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      // Open info window automatically
      infoWindow.open(map, marker);
    };

    loadGoogleMaps();

    // Cleanup function
    return () => {
      // Remove any existing scripts if needed
      const scripts = document.querySelectorAll('script[src*="maps.googleapis.com"]');
      scripts.forEach(script => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      });
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen">

      <Navbar />

      {/* Secondary Header */}
      <div className="bg-yellow-400 py-2">
        <nav className="container mx-auto px-4 text-right">
          <a href="/partners" className="hover:underline font-medium">
            Industry Partners
          </a>
        </nav>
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
              <div 
                ref={mapRef}
                className="w-full h-full rounded-md border-2 border-gray-200 shadow-lg flex items-center justify-center bg-gray-100"
                style={{ minHeight: '300px' }}
              >
                <div className="text-center text-gray-600">
                  <div className="text-4xl mb-2">🗺️</div>
                  <p className="text-sm">Loading interactive map...</p>
                </div>
              </div>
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
              <h3 className="font-semibold">Mrs. Tiffany Gail M. Nova</h3>
              <p className="text-sm text-gray-600">NU Lipa </p>
              <p className="text-sm text-gray-600">Academe Industry Linkages Placement Office (AILPO)</p>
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