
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Search, 
  Filter, 
  FileText, 
  Download, 
  ShieldCheck, 
  Lock,
  History,
  FileCheck
} from "lucide-react"
import { mockAssignments } from "../lib/mock-data"
import { cn } from "@/lib/utils"

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-slate-900">Technical Report Repository</h1>
            <p className="text-muted-foreground">Immutable storage for all finalized and dispatched valuation reports.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 text-xs uppercase tracking-widest font-bold">
              <History className="w-4 h-4" /> Integrity Log
            </Button>
            <Button className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs uppercase tracking-widest gap-2">
              <ShieldCheck className="w-4 h-4" /> Verify Signature
            </Button>
          </div>
        </header>

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Job ID</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Report Title & Client</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Version</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Watermark Status</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Integrity</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAssignments.map((report) => (
                <TableRow key={report.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-[10px] font-bold text-slate-400">{report.id.toUpperCase()}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900">{report.title}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{report.clientName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[9px] font-mono">v1.0</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[9px] uppercase font-bold",
                      report.status === 'Dispatch & Invoice' || report.status === 'Closed' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {report.status === 'Dispatch & Invoice' || report.status === 'Closed' ? 'FINAL CLEAN' : 'DRAFT WATERMARKED'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-green-600">
                      <FileCheck className="w-3.5 h-3.5" />
                      <span className="text-[9px] font-bold uppercase tracking-tight">SHA-256 Verified</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" className="text-amber-500" title="Download Report">
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-slate-400" title="View Dispatch Log">
                        <History className="w-4 h-4" />
                      </Button>
                      {(report.status === 'Dispatch & Invoice' || report.status === 'Closed') && (
                        <Lock className="w-4 h-4 text-slate-300 ml-2 mt-2" />
                      )}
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
