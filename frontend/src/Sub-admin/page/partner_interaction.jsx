"use client"

import { useState } from "react"
import Header from "../components/Header"
import Sidebar from "../components/Sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, ChevronRight, Search } from "lucide-react"

const dummyInteractions = [
  {
    id: "1",
    partnerName: "Tech Solutions Inc.",
    internName: "Alice Johnson",
    date: "2023-10-26",
    summary:
      "Alice has shown exceptional problem-solving skills and adaptability. Highly recommend for future projects.",
    status: "Positive",
  },
  {
    id: "2",
    partnerName: "Global Innovations LLC",
    internName: "Bob Williams",
    date: "2023-10-20",
    summary: "Bob's communication could be improved. Sometimes slow to respond to feedback.",
    status: "Concern",
  },
  {
    id: "3",
    partnerName: "Creative Minds Agency",
    internName: "Charlie Brown",
    date: "2023-10-15",
    summary: "Charlie completed all assigned tasks on time. Performance was satisfactory.",
    status: "Neutral",
  },
  {
    id: "4",
    partnerName: "Data Insights Corp.",
    internName: "Diana Prince",
    date: "2023-10-10",
    summary:
      "Diana's analytical skills are outstanding. She contributed significantly to the data visualization project.",
    status: "Positive",
  },
  {
    id: "5",
    partnerName: "Future Tech Labs",
    internName: "Eve Adams",
    date: "2023-10-05",
    summary: "Eve struggled with the initial setup but quickly caught up after additional guidance.",
    status: "Concern",
  },
]

export default function PartnerInteractionRecords() {
  const [searchTerm, setSearchTerm] = useState("")
  const filteredInteractions = dummyInteractions.filter((interaction) =>
    interaction.internName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="flex flex-col flex-1 mx-6 p-6 bg-white rounded-lg shadow-md min-h-0 h-full">
          <div className="flex flex-row items-center justify-between pb-4 border-b mb-4">
            <div className="space-y-1">
              <h2 className="text-3xl font-semibold leading-none tracking-tight">
                Partner Interaction Records
              </h2>
              <p className="text-sm text-muted-foreground">
                Access notes, ratings, or concerns logged by industry partners about student interns.
              </p>
            </div>
          </div>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by intern name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full"
              aria-label="Search by intern name"
            />
          </div>
          {/* Container for the scrollable list */}
          <div className="flex flex-col flex-1 min-h-0 pt-4 overflow-hidden">
            <div className="flex-grow overflow-y-auto pr-4">
              <div className="grid gap-4">
                {filteredInteractions.length > 0 ? (
                  filteredInteractions.map((interaction) => (
                    <div key={interaction.id} className="flex items-center justify-between rounded-md border p-4">
                      <div className="grid gap-1">
                        <div className="font-medium">
                          <span className="text-muted-foreground">Partner:</span> {interaction.partnerName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Intern:</span> {interaction.internName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Date:</span> {interaction.date}
                        </div>
                        <p className="text-sm mt-1 line-clamp-2">{interaction.summary}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge
                          variant={
                            interaction.status === "Positive"
                              ? "default"
                              : interaction.status === "Concern"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {interaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-muted-foreground py-8">No matching records found.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
