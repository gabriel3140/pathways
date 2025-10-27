"use client"

import { useState } from "react"
import Header from "../components/Header"
import SideBar from "../components/Sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Search, Star, MapPin, Globe, Mail } from "lucide-react"

// Sample data for demonstration
const partnershipRecommendations = [
  {
    id: 1,
    name: "Ayala Corporation",
    corporateName: "Ayala Corporation",
    initials: "AC",
    type: "Corporate Partner",
    location: "Makati, Philippines",
    matchScore: 95,
    categories: ["Business", "Technology", "Sustainability"],
    industryType: "Conglomerate",
    partnershipCategory: "Industry Collaboration",
    description:
      "Leading Filipino conglomerate with diverse business interests including real estate, telecommunications, banking, and retail",
    detailedDescription:
      "Ayala Corporation is one of the Philippines' oldest and largest conglomerates, with business interests spanning real estate development, telecommunications, banking and financial services, electronics, automotive, water infrastructure, renewable energy, healthcare, education, and business process outsourcing.",
    potentialAreas: ["Internship Programs", "Industry Projects", "Career Development", "Research Funding"],
    contact: { email: "corporate@ayala.com.ph", phone: "+63-2-8848-5555" },
    website: "https://www.ayala.com.ph",
    established: 1834,
    employees: 60000,
  },
  {
    id: 2,
    name: "Globe Telecom Inc.",
    corporateName: "Globe Telecom Incorporated",
    initials: "GLO",
    type: "Corporate Partner",
    location: "Taguig, Philippines",
    matchScore: 92,
    categories: ["Technology", "Telecommunications", "Digital Innovation"],
    industryType: "Telecommunications",
    partnershipCategory: "Technology Partnership",
    description: "Leading telecommunications company providing mobile, fixed-line, and broadband services",
    detailedDescription:
      "Globe Telecom is a leading full-service telecommunications company in the Philippines, serving the needs of consumers and businesses across an entire suite of products and services including mobile, fixed, broadband, data connectivity, internet and managed services.",
    potentialAreas: ["Digital Innovation Projects", "ICT Training", "5G Research", "Startup Incubation"],
    contact: { email: "partnerships@globe.com.ph", phone: "+63-2-7730-1000" },
    website: "https://www.globe.com.ph",
    established: 1935,
    employees: 8000,
  },
  {
    id: 3,
    name: "Jollibee Foods Corporation",
    corporateName: "Jollibee Foods Corporation",
    initials: "JFC",
    type: "Corporate Partner",
    location: "Pasig, Philippines",
    matchScore: 88,
    categories: ["Food Service", "Business Management", "Hospitality"],
    industryType: "Food & Beverage",
    partnershipCategory: "Business Development",
    description: "Philippines' largest fast food chain and one of Asia's largest restaurant companies",
    detailedDescription:
      "Jollibee Foods Corporation is the Philippines' largest food service company, with a system-wide sales of over $3.2 billion. JFC has more than 5,800 stores worldwide with presence in the Philippines, United States, Canada, the People's Republic of China, United Kingdom, Italy, Spain, and other territories.",
    potentialAreas: [
      "Business Management Training",
      "Franchise Development",
      "Supply Chain Management",
      "Marketing Research",
    ],
    contact: { email: "corporate@jollibee.com.ph", phone: "+63-2-8634-1111" },
    website: "https://www.jollibee.com.ph",
    established: 1978,
    employees: 120000,
  },
  {
    id: 4,
    name: "SM Investments Corporation",
    corporateName: "SM Investments Corporation",
    initials: "SMIC",
    type: "Corporate Partner",
    location: "Pasay, Philippines",
    matchScore: 90,
    categories: ["Retail", "Real Estate", "Banking", "Tourism"],
    industryType: "Diversified Holdings",
    partnershipCategory: "Strategic Alliance",
    description:
      "One of the Philippines' leading investment holding companies with interests in retail, banking, and property development",
    detailedDescription:
      "SM Investments Corporation is one of the Philippines' leading investment holding companies with interests in mall operations, retail, banking and financial services, property development and tourism-related businesses.",
    potentialAreas: ["Retail Management Training", "Real Estate Development", "Financial Services", "Tourism Studies"],
    contact: { email: "investor.relations@sminvestments.com", phone: "+63-2-8857-0100" },
    website: "https://www.sminvestments.com",
    established: 1960,
    employees: 200000,
  },
  {
    id: 5,
    name: "Aboitiz Equity Ventures Inc.",
    corporateName: "Aboitiz Equity Ventures Incorporated",
    initials: "AEV",
    type: "Corporate Partner",
    location: "Cebu, Philippines",
    matchScore: 85,
    categories: ["Power", "Banking", "Food", "Real Estate"],
    industryType: "Diversified Conglomerate",
    partnershipCategory: "Research Collaboration",
    description: "Leading business conglomerate with strategic business units in power, banking, food, and real estate",
    detailedDescription:
      "Aboitiz Equity Ventures is one of the Philippines' largest conglomerates with business interests in power generation and distribution, banking and financial services, food manufacturing, real estate development, and infrastructure.",
    potentialAreas: [
      "Renewable Energy Research",
      "Engineering Projects",
      "Financial Technology",
      "Sustainable Development",
    ],
    contact: { email: "corporate@aboitiz.com", phone: "+63-32-411-1800" },
    website: "https://www.aboitiz.com",
    established: 1988,
    employees: 45000,
  },
  {
    id: 6,
    name: "Philippine Long Distance Telephone Company",
    corporateName: "Philippine Long Distance Telephone Company",
    initials: "PLDT",
    type: "Corporate Partner",
    location: "Makati, Philippines",
    matchScore: 87,
    categories: ["Telecommunications", "Technology", "Digital Services"],
    industryType: "Telecommunications",
    partnershipCategory: "Technology Partnership",
    description: "Philippines' largest telecommunications and digital services provider",
    detailedDescription:
      "PLDT Inc. is the Philippines' largest telecommunications and digital services company. Through its principal business groups - fixed line, wireless and others - PLDT offers a wide range of telecommunications and digital services across the Philippines' most extensive fiber optic backbone, fixed line, and cellular networks.",
    potentialAreas: ["Network Infrastructure", "Digital Transformation", "Cybersecurity", "Data Analytics"],
    contact: { email: "corporate@pldt.com.ph", phone: "+63-2-8816-8556" },
    website: "https://www.pldt.com",
    established: 1928,
    employees: 18000,
  },
]

const filterOptions = {
  type: ["Academic Institution", "Corporate Partner", "Government Agency", "NGO", "International Organization"],
  location: ["Metro Manila", "Calabarzon", "Central Luzon", "Cebu", "International"],
  category: ["Engineering", "Business", "Medicine", "Technology", "Research", "Arts", "Science"],
  industryType: [
    "Conglomerate",
    "Telecommunications",
    "Food & Beverage",
    "Diversified Holdings",
    "Banking",
    "Real Estate",
    "Manufacturing",
    "Healthcare",
    "Education",
  ],
  partnershipCategory: [
    "Industry Collaboration",
    "Technology Partnership",
    "Business Development",
    "Strategic Alliance",
    "Research Collaboration",
    "Academic Partnership",
    "Innovation Hub",
  ],
}

export default function PartnershipDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedIndustryType, setSelectedIndustryType] = useState("all")
  const [selectedPartnershipCategory, setSelectedPartnershipCategory] = useState("all")

  const filteredRecommendations = partnershipRecommendations.filter((partner) => {
    const matchesSearch =
      partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.corporateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.initials.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = selectedType === "all" || partner.type === selectedType
    const matchesLocation = selectedLocation === "all" || partner.location.includes(selectedLocation)
    const matchesCategory = selectedCategory === "all" || partner.categories.includes(selectedCategory)
    const matchesIndustryType = selectedIndustryType === "all" || partner.industryType === selectedIndustryType
    const matchesPartnershipCategory =
      selectedPartnershipCategory === "all" || partner.partnershipCategory === selectedPartnershipCategory

    return (
      matchesSearch &&
      matchesType &&
      matchesLocation &&
      matchesCategory &&
      matchesIndustryType &&
      matchesPartnershipCategory
    )
  })

  return (
    <div className="flex flex-col h-screen">
      <Header />

      <div className="flex flex-1">
        <SideBar />
        <div className="min-h-screen bg-white/50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3">
                <Building2 className="h-8 w-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-900">Partnership Recommendation System</h1>
              </div>
              <p className="text-lg text-gray-600">National University Lipa - Strategic Partnership Discovery</p>
            </div>

            {/* Search and Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search & Filter Partners
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search partners..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex items-center gap-5">
                    <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Partner Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Types</SelectItem>
                      {filterOptions.type.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedIndustryType} onValueChange={setSelectedIndustryType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Industry Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Industries</SelectItem>
                      {filterOptions.industryType.map((industry) => (
                        <SelectItem key={industry} value={industry}>
                          {industry}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedPartnershipCategory} onValueChange={setSelectedPartnershipCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Partnership Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Categories</SelectItem>
                      {filterOptions.partnershipCategory.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder="Location" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Locations</SelectItem>
                      {filterOptions.location.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Focus Area" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Areas</SelectItem>
                      {filterOptions.category.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results Summary */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Recommended Partners ({filteredRecommendations.length})
              </h2>
            </div>

            {/* Partnership Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredRecommendations.map((partner) => (
                <Card key={partner.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 text-blue-700 rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                            {partner.initials}
                          </div>
                          <div>
                            <CardTitle className="text-xl">{partner.name}</CardTitle>
                            <p className="text-sm text-gray-600">{partner.corporateName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline">{partner.type}</Badge>
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            {partner.industryType}
                          </Badge>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                            {partner.partnershipCategory}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{partner.matchScore}% Match</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      {partner.location}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-1">Company Overview</h4>
                      <p className="text-gray-700 text-sm">{partner.description}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-1">Detailed Description</h4>
                      <p className="text-gray-600 text-sm">{partner.detailedDescription}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Focus Areas</h4>
                        <div className="flex flex-wrap gap-1">
                          {partner.categories.map((category) => (
                            <Badge key={category} variant="secondary" className="text-xs">
                              {category}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Partnership Opportunities</h4>
                        <div className="flex flex-wrap gap-1">
                          {partner.potentialAreas.map((area) => (
                            <Badge key={area} variant="outline" className="text-green-700 border-green-300 text-xs">
                              {area}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex items-center gap-1">
                          <Globe className="h-4 w-4" />
                          Website
                        </Button>
                      </div>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Initiate Partnership
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredRecommendations.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No partners found</h3>
                  <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
