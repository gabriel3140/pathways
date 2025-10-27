"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Search, MapPin, DollarSign, ExternalLink, Heart } from "lucide-react"

export function StudentBrowser({ opportunities }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [locationFilter, setLocationFilter] = useState("all")
  const [favorites, setFavorites] = useState([])

  const toggleFavorite = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]))
  }

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesSearch =
      opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesLocation =
      locationFilter === "all" || opp.location.toLowerCase().includes(locationFilter.toLowerCase())

    return matchesSearch && matchesLocation
  })

  const uniqueLocations = [...new Set(opportunities.map((opp) => opp.location))]

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Find Your Perfect Internship</CardTitle>
          <CardDescription>Browse approved opportunities from our industry partners</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search opportunities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All locations" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">All locations</SelectItem>
                {uniqueLocations.map((location) => (
                  <SelectItem key={location} value={location.toLowerCase()}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOpportunities.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No opportunities match your search criteria.</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredOpportunities.map((opportunity) => (
            <Card key={opportunity.id} className="hover:shadow-lg transition-shadow group">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg text-blue-700 dark:text-blue-500 group-hover:text-blue-800 dark:group-hover:text-blue-200 transition-colors">
                      {opportunity.title}
                    </CardTitle>
                    <CardDescription className="font-medium text-base">{opportunity.company}</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => toggleFavorite(opportunity.id)} className="shrink-0">
                    <Heart
                      className={`w-4 h-4 ${
                        favorites.includes(opportunity.id)
                          ? "fill-red-500 text-red-500"
                          : "text-gray-400 hover:text-red-500"
                      }`}
                    />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4 mr-1" />
                    {opportunity.location}
                  </div>
                  {opportunity.compensation && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {opportunity.compensation}
                    </div>
                  )}
                </div>

                <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">{opportunity.description}</p>

                <div className="flex flex-wrap gap-1">
                  {opportunity.requirements.slice(0, 2).map((req, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {req}
                    </Badge>
                  ))}
                  {opportunity.requirements.length > 2 && (
                    <Badge variant="secondary" className="text-xs">+{opportunity.requirements.length - 2}</Badge>
                  )}
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-transparent" variant="outline">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-white max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-xl text-blue-700 dark:text-blue-300">
                        {opportunity.title}
                      </DialogTitle>
                      <DialogDescription className="text-base">
                        {opportunity.company} • {opportunity.location}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                        <div>
                          <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400">Compensation</h4>
                          <p>{opportunity.compensation || "Not specified"}</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400 mb-2">Description</h4>
                        <p className="text-gray-700 dark:text-gray-300">{opportunity.description}</p>
                      </div>

                      <div>
                        <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400 mb-2">Requirements</h4>
                        <div className="flex flex-wrap gap-2">
                          {opportunity.requirements.map((req, index) => (
                            <Badge key={index} variant="outline">
                              {req}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button variant="outline" onClick={() => toggleFavorite(opportunity.id)}>
                          <Heart
                            className={`w-4 h-4 mr-2 ${
                              favorites.includes(opportunity.id) ? "fill-red-500 text-red-500" : "text-gray-400"
                            }`}
                          />
                          {favorites.includes(opportunity.id) ? "Saved" : "Save"}
                        </Button>
                        <Button className="bg-blue-600 hover:bg-blue-700">Apply Now</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
