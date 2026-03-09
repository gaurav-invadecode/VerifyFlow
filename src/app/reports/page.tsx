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
import { Badge } from "@/components/ui/badge"
import { 
  Search, 
  Filter, 
  FileText, 
  Download, 
  ShieldCheck, 
  History,
  ExternalLink,
  Lock
} from "lucide-react"
import { mockAssignments } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredReports = mockAssignments.filter(report => 
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-5 h-5 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-primary">Report Repository</h1>
            </div>
            <p className="text-muted-foreground">Access dispatched reports and verified technical records.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <History className="w-4 h-4" /> Bulk Audit Export
            </Button>
            <Button className="gap-2 bg-primary">
              <ShieldCheck className="w-4 h-4" /> Verify Signatures
            </Button>
          </div>
        </header>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-10" 
              placeholder="Search by Job ID, Client, or Report Title..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Advanced Filter
          </Button>
        </div>

        <div className="bg-white rounded-lg border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Job ID</TableHead>
                <TableHead>Report Title & Client</TableHead>
                <TableHead>Asset Type</TableHead>
                <TableHead>Dispatched Date</TableHead>
                <TableHead>Integrity</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id} className="hover:bg-secondary/5">
                  <TableCell className="font-mono text-xs font-bold">{report.id.toUpperCase()}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">{report.title}</span>
                      <span className="text-xs text-muted-foreground">{report.clientName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-tight">
                      {report.assetType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(report.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-green-600">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase">SHA-256 Verified</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/client-portal/${report.id}`}>
                        <Button variant="ghost" size="icon" title="View in Client Portal">
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="icon" title="Download Dispatched PDF">
                        <Download className="w-4 h-4 text-primary" />
                      </Button>
                      <Link href={`/audit`}>
                        <Button variant="ghost" size="icon" title="View Audit Logs">
                          <Lock className="w-4 h-4 text-accent" />
                        </Button>
                      </Link>
                    </div>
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
