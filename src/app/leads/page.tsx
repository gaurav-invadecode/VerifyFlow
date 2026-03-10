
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
import { Search, Filter, Plus, TrendingUp, ArrowRight } from "lucide-react"
import { mockLeads } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function LeadsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredLeads = mockLeads.filter(lead => 
    lead.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.assetType.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-accent" />
              <h1 className="text-3xl font-bold font-headline text-primary">Leads & CRM</h1>
            </div>
            <p className="text-muted-foreground">Capture opportunities and manage the sales funnel.</p>
          </div>
          <Link href="/leads/new">
            <Button className="gap-2 bg-accent hover:opacity-90">
              <Plus className="w-4 h-4" /> New Lead Intake
            </Button>
          </Link>
        </header>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-10 h-11" 
              placeholder="Search by client, contact, or asset type..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2 h-11">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>

        <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Lead Info</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Asset Type</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Source</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Status</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Assigned To</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Date Created</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.length > 0 ? filteredLeads.map((lead) => (
                <TableRow key={lead.id} className="cursor-pointer hover:bg-secondary/10 border-border">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm text-foreground">{lead.clientName}</span>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">{lead.contactPerson}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-medium">{lead.assetType}</TableCell>
                  <TableCell>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-secondary border font-bold uppercase tracking-tighter">{lead.source}</span>
                  </TableCell>
                  <TableCell>
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider",
                      lead.status === 'New' ? "bg-blue-50/10 text-blue-700 border-blue-200/20" :
                      lead.status === 'Quoted' ? "bg-yellow-50/10 text-yellow-700 border-yellow-200/20" :
                      lead.status === 'Won' ? "bg-green-50/10 text-green-700 border-green-200/20" :
                      "bg-muted text-muted-foreground border-muted"
                    )}>
                      {lead.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                        {lead.assignedToName?.split(' ').map(n => n[0]).join('') || '?'}
                      </div>
                      <span className="font-medium">{lead.assignedToName || 'Unassigned'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[10px] text-muted-foreground font-medium uppercase">
                    {mounted ? new Date(lead.createdAt).toLocaleDateString() : '...'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/leads/${lead.id}`}>
                      <Button variant="ghost" size="sm" className="gap-1 text-accent font-bold uppercase text-[10px] tracking-widest hover:bg-accent/10">
                        Workspace <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground italic">
                    No leads found matching your criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  )
}
