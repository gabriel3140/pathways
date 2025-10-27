import React, { useState, useEffect } from 'react'
import Navbar from '../components/navbar'
import Footer from '../components/footer'
import { Calendar, MapPin, Clock, Users, Building, Star, ArrowRight, Search, Filter, X, CheckCircle } from 'lucide-react'
import { getApiBase } from "@/lib/apiBase";

const API = getApiBase().replace(/\/$/, '').replace(/\/api$/, '');

function News() {
    const [newsItems, setNewsItems] = useState([])
    const [loading, setLoading] = useState(true)

    const [filteredNews, setFilteredNews] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [selectedType, setSelectedType] = useState('All')
    const [selectedItem, setSelectedItem] = useState(null)
    const [showModal, setShowModal] = useState(false)

    // Fetch opportunities from API on component mount
    useEffect(() => {
        const fetchOpportunities = async () => {
            try {
                setLoading(true)
                const response = await fetch(`${API}/api/immersion-opportunities`)
                const data = await response.json()
                
                if (data.status === 'success' && data.data) {
                    // Filter only approved opportunities (AILPO approved)
                    // If an opportunity has approval_status === 'approved', it means AILPO has approved it
                    const approvedOpportunities = data.data.filter(opp => {
                        return opp.approval_status === 'approved'
                    })

                    // Transform API data to news format
                    const transformedData = approvedOpportunities.map(opp => {
                        // Handle both snake_case and camelCase for partner data
                        const partner = opp.partner || {}
                        const companyName = opp.company_name || partner.name || partner.corporate_name || 'Company'
                        
                        // Build full photo URL
                        let photoUrl = "/api/placeholder/400/250";
                        if (opp.photo) {
                            // Check if photo already has full URL
                            if (opp.photo.startsWith('http://') || opp.photo.startsWith('https://')) {
                                photoUrl = opp.photo;
                            } else {
                                // Build full URL from relative path
                                const photoPath = opp.photo.startsWith('/') ? opp.photo : '/' + opp.photo;
                                photoUrl = `${API}${photoPath}`;
                            }
                        }

                        return {
                            id: opp.id,
                            title: opp.position || 'Opportunity',
                            company: companyName,
                            location: opp.location || 'Not specified',
                            type: opp.strand ? 'OJT Program' : 'Internship',
                                                    category: opp.department || 'General',
                        description: opp.description || 'No description available.',
                        startDate: opp.start_date || new Date().toISOString().split('T')[0],
                        endDate: opp.end_date || new Date().toISOString().split('T')[0],
                        duration: opp.duration || 'Not specified',
                        slots: opp.available_slots || opp.slots || 0,
                        photo: photoUrl,
                        requirements: opp.requirements ? 
                                (typeof opp.requirements === 'string' ? opp.requirements.split('\n').filter(r => r.trim()) : opp.requirements) 
                                : ['To be specified'],
                            benefits: opp.benefits ? 
                                (typeof opp.benefits === 'string' ? opp.benefits.split('\n').filter(b => b.trim()) : opp.benefits) 
                                : ['Training and experience'],
                            featured: false, // You can customize this based on your needs
                            image: photoUrl
                        }
                    })

                    setNewsItems(transformedData)
                    setFilteredNews(transformedData)
                }
            } catch (error) {
                console.error('Error fetching opportunities:', error)
                setNewsItems([])
                setFilteredNews([])
            } finally {
                setLoading(false)
            }
        }

        fetchOpportunities()
    }, [])

    // Extract unique categories and types from news items
    const categories = ['All', ...new Set(newsItems.map(item => item.category).filter(Boolean))]
    const types = ['All', ...new Set(newsItems.map(item => item.type).filter(Boolean))]

    useEffect(() => {
        let filtered = newsItems

        if (searchTerm) {
            filtered = filtered.filter(item =>
                item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.description.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }

        if (selectedCategory !== 'All') {
            filtered = filtered.filter(item => item.category === selectedCategory)
        }

        if (selectedType !== 'All') {
            filtered = filtered.filter(item => item.type === selectedType)
        }

        setFilteredNews(filtered)
    }, [searchTerm, selectedCategory, selectedType, newsItems])

    const featuredNews = newsItems.filter(item => item.featured)
    const regularNews = filteredNews.filter(item => !item.featured)

    const handleViewDetails = (item) => {
        setSelectedItem(item)
        setShowModal(true)
    }

    const handleCloseModal = () => {
        setShowModal(false)
        setSelectedItem(null)
    }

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

            {/* Main Content */}
            <div className="flex-1 bg-gray-50">
                {/* Hero Section */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
                    <div className="container mx-auto px-4 text-center">
                        <h1 className="text-4xl md:text-5xl font-bold mb-4">
                            OJT Opportunities & News
                        </h1>
                        <p className="text-xl md:text-2xl mb-8 opacity-90">
                            Discover exciting On-the-Job Training programs and internship opportunities
                        </p>
                        <div className="max-w-2xl mx-auto">
                            <div className="relative bg-white rounded-lg shadow-md p-2">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search opportunities, companies, or programs..."
                                    className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="container mx-auto px-4 py-6">
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 mb-4">
                                <Search className="w-16 h-16 mx-auto animate-pulse" />
                            </div>
                            <h3 className="text-xl font-medium text-gray-600 mb-2">Loading opportunities...</h3>
                            <p className="text-gray-500">Please wait while we fetch the latest opportunities</p>
                        </div>
                    ) : (
                        <>
                        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                        <div className="flex flex-wrap gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <Filter className="w-5 h-5 text-gray-600" />
                                <span className="font-medium text-gray-700">Filters:</span>
                            </div>

                            <select
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>

                            <select
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                            >
                                {types.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Featured Opportunities - Only show when no search term */}
                    {featuredNews.length > 0 && !searchTerm && (
                        <div className="mb-12">
                            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <Star className="w-8 h-8 text-yellow-500 fill-current" />
                                Featured Opportunities
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {featuredNews.map(item => (
                                    <div key={item.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow flex flex-col">
                                        {item.photo ? (
                                            <img 
                                                src={item.photo} 
                                                alt={item.title} 
                                                className="h-48 w-full object-cover"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2U1ZTdmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM2YjcyODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBub3QgYXZhaWxhYmxlPC90ZXh0Pjwvc3ZnPg==';
                                                }}
                                            />
                                        ) : (
                                            <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                                                <Building className="w-16 h-16 text-white" />
                                            </div>
                                        )}
                                        <div className="p-6 flex flex-col flex-grow">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                                                    {item.type}
                                                </span>
                                                <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">
                                                    Featured
                                                </span>
                                            </div>
                                            <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2 min-h-[3.5rem]">
                                                {item.title}
                                            </h3>
                                            <p className="text-gray-600 mb-4 line-clamp-3 min-h-[4.5rem]">
                                                {item.description}
                                            </p>
                                            <div className="space-y-2 mb-4 flex-grow">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Building className="w-4 h-4" />
                                                    {item.company}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <MapPin className="w-4 h-4" />
                                                    {item.location}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Calendar className="w-4 h-4" />
                                                    {item.startDate} - {item.endDate}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Users className="w-4 h-4" />
                                                    {item.slots} slots available
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleViewDetails(item)}
                                                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 mt-auto"
                                            >
                                                View Details
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Regular Opportunities */}
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-6">
                            All Opportunities ({regularNews.length})
                        </h2>
                        {regularNews.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {regularNews.map(item => (
                                    <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                                        {item.photo ? (
                                            <img 
                                                src={item.photo} 
                                                alt={item.title} 
                                                className="h-40 w-full object-cover"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgZmlsbD0iI2U1ZTdmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM2YjcyODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBub3QgYXZhaWxhYmxlPC90ZXh0Pjwvc3ZnPg==';
                                                }}
                                            />
                                        ) : (
                                            <div className="h-40 bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center">
                                                <Building className="w-12 h-12 text-white" />
                                            </div>
                                        )}
                                        <div className="p-6 flex flex-col flex-grow">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                                                    {item.type}
                                                </span>
                                                <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                                                    {item.category}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 min-h-[3.5rem]">
                                                {item.title}
                                            </h3>
                                            <p className="text-gray-600 mb-4 line-clamp-2 min-h-[3rem]">
                                                {item.description}
                                            </p>
                                            <div className="space-y-1 mb-4 flex-grow">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Building className="w-4 h-4" />
                                                    {item.company}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <MapPin className="w-4 h-4" />
                                                    {item.location}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Clock className="w-4 h-4" />
                                                    {item.duration}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleViewDetails(item)}
                                                className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 mt-auto"
                                            >
                                                View Details
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="text-gray-400 mb-4">
                                    <Search className="w-16 h-16 mx-auto" />
                                </div>
                                <h3 className="text-xl font-medium text-gray-600 mb-2">No opportunities found</h3>
                                <p className="text-gray-500">Try adjusting your search criteria or filters</p>
                            </div>
                        )}
                    </div>
                        </>
                    )}
                </div>
            </div>

            {/* Modal */}
            {showModal && selectedItem && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-800">{selectedItem.title}</h2>
                            <button
                                onClick={handleCloseModal}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Company Info */}
                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
                                    <Building className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">{selectedItem.company}</h3>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <MapPin className="w-4 h-4" />
                                        {selectedItem.location}
                                    </div>
                                </div>
                            </div>

                            {/* Program Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">Program Type</h4>
                                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                                            {selectedItem.type}
                                        </span>
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">Category</h4>
                                        <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm">
                                            {selectedItem.category}
                                        </span>
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">Duration</h4>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Clock className="w-4 h-4" />
                                            {selectedItem.duration}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">Available Slots</h4>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Users className="w-4 h-4" />
                                            {selectedItem.slots} slots available
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">Start Date</h4>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(selectedItem.startDate).toLocaleDateString()}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-2">End Date</h4>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(selectedItem.endDate).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-2">Program Description</h4>
                                <p className="text-gray-600">{selectedItem.description}</p>
                            </div>

                            {/* Requirements */}
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-2">Requirements</h4>
                                <ul className="space-y-2">
                                    {selectedItem.requirements.map((req, index) => (
                                        <li key={index} className="flex items-start gap-2 text-gray-600">
                                            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            {req}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Benefits */}
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-2">Benefits</h4>
                                <ul className="space-y-2">
                                    {selectedItem.benefits.map((benefit, index) => (
                                        <li key={index} className="flex items-start gap-2 text-gray-600">
                                            <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                            {benefit}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-center">
                            <button
                                onClick={handleCloseModal}
                                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}


            <Footer />
        </div>
    )
}

export default News