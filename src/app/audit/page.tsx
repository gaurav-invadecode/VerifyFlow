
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
import { History, ShieldCheck, Filter, Download } from "lucide-react"
import { mockAuditLogs } from "../lib/mock-data"
import { Button } from "@/components/ui/button"

export default function AuditLogPage() {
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
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-green-600" />
              <h1 className="text-3xl font-bold font-headline text-primary">Immutable Audit Trail</h1>
            </div>
            <p className="text-muted-foreground">Every action is cryptographically timestamped and logged for regulatory compliance.</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Export Audit Report
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Total Actions Logged</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12,408</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Integrity Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Verified</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Last Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2 mins ago</div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-muted/50 flex justify-between items-center">
            <span className="text-sm font-bold uppercase tracking-widest">Activity Stream</span>
            <Button variant="ghost" size="sm" className="gap-1 text-[10px] font-bold uppercase">
              <Filter className="w-3 h-3" /> Filter Log
            </Button>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px] text-[10px] font-bold uppercase tracking-widest">Timestamp</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">User</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Assignment</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Action</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Details</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Hash Signature</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAuditLogs.map((log) => (
                <TableRow key={log.id} className="hover:bg-secondary/10">
                  <TableCell className="text-xs font-mono">
                    {mounted ? new Date(log.timestamp).toLocaleString() : '...'}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-sm">{log.actor.name}</span>
                  </TableCell>
                  <TableCell className="text-sm font-mono text-xs">{log.assignmentId.toUpperCase()}</TableCell>
                  <TableCell>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted border">
                      {log.action.toUpperCase()}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm">{log.details}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {mounted ? `0x${log.id.slice(0, 4)}${log.timestamp.slice(-4)}` : '0x...'}
                    </span>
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
