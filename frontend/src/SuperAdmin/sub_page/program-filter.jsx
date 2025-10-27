"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Filter } from "lucide-react"
import { mockPrograms } from "@/lib/mock-data"

export function ProgramFilter({ selectedProgram, onProgramChange }) {
  return (
    <div className="flex items-center gap-2">
      <Filter className="h-4 w-4 text-muted-foreground" />
      <Select value={selectedProgram} onValueChange={onProgramChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Filter by program" />
        </SelectTrigger>
        <SelectContent className="bg-white">
          {mockPrograms.map((program) => (
            <SelectItem key={program.id} value={program.id}>
              <div className="flex items-center gap-2">
                <span className="font-medium">{program.code}</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm">{program.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
