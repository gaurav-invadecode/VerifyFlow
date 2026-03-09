
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, Plus, Download } from "lucide-react"
import { mockAssignments } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function AssignmentsPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary">All Assignments</h1>
            <p className="text-muted-foreground">Manage and track all active valuation jobs.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" /> Export CSV
            </Button>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> New Assignment
            </Button>
          </div>
        </header>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-10" placeholder="Search by job ID, client, or asset type..." />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>

        <div className="bg-white rounded-lg border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Job ID</TableHead>
                <TableHead>Client & Assignment Title</TableHead>
                <TableHead>Asset Type</TableHead>
                <TableHead>Current Stage</TableHead>
                <TableHead>Engineer</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAssignments.map((assignment) => (
                <TableRow key={assignment.id} className="cursor-pointer hover:bg-secondary/10">
                  <TableCell className="font-mono text-xs font-bold">{assignment.id.toUpperCase()}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">{assignment.title}</span>
                      <span className="text-xs text-muted-foreground">{assignment.clientName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{assignment.assetType}</TableCell>
                  <TableCell>
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold border",
                      assignment.status === 'Lead' ? "bg-gray-100 text-gray-700 border-gray-200" :
                      assignment.status === 'Report Preparation' ? "bg-primary/10 text-primary border-primary/20" :
                      "bg-accent/10 text-accent border-accent/20"
                    )}>
                      {assignment.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{assignment.engineerName || 'Unassigned'}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {mounted ? new Date(assignment.updatedAt).toLocaleDateString() : '...'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/assignments/${assignment.id}`}>
                      <Button variant="ghost" size="sm">View Workflow</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  )
}
