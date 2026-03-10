
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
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
  FileCheck,
  Loader2,
  PackageCheck
} from "lucide-react"
import { mockAssignments } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import { SubStatus } from "../lib/types"
import { useToast } from "@/hooks/use-toast"

export default function ReportsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [mounted, setMounted] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleViewIntegrityLog = () => {
    router.push('/audit')
  }

  const handleVerifySignature = () => {
    setIsVerifying(true)
    // Simulate a repository-wide integrity verification check
    setTimeout(() => {
      setIsVerifying(false)
      toast({
        title: "Repository Integrity Verified",
        description: "All cryptographic signatures for dispatched reports have been verified against the secure audit anchor.",
      })
    }, 2000)
  }

  const handleDownloadReport = (title: string, subStatus: SubStatus) => {
    const isDispatched = subStatus === SubStatus.DISPATCHED || subStatus === SubStatus.CLOSED;
    toast({
      title: isDispatched ? "Downloading Final Report" : "Generating Watermarked Draft",
      description: `Preparing technical report for ${title}. ${isDispatched ? 'Clean final version loading.' : "Your firm's watermark will be applied."}`,
    })
  }

  const handleViewReportHistory = (id: string) => {
    toast({
      title: "Loading Audit Trail",
      description: `Redirecting to cryptographic history for Job ID: ${id.toUpperCase()}`,
    })
    router.push('/audit')
  }

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary">Technical Report Repository</h1>
            <p className="text-muted-foreground">Immutable storage for all finalized and dispatched valuation reports.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 text-xs uppercase tracking-widest font-bold" onClick={handleViewIntegrityLog}>
              <History className="w-4 h-4" /> Integrity Log
            </Button>
            <Button 
              className="bg-primary text-primary-foreground font-bold text-xs uppercase tracking-widest gap-2 min-w-[180px]" 
              onClick={handleVerifySignature}
              disabled={isVerifying}
            >
              {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              {isVerifying ? "Verifying..." : "Verify Signature"}
            </Button>
          </div>
        </header>

        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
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
              {mockAssignments.map((report) => {
                const isDispatched = report.subStatus === SubStatus.DISPATCHED || report.subStatus === SubStatus.CLOSED;
                return (
                  <TableRow key={report.id} className="hover:bg-secondary/10">
                    <TableCell className="font-mono text-[10px] font-bold text-muted-foreground">{report.id.toUpperCase()}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-foreground">{report.title}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{report.clientName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[9px] font-mono">v{report.versionNumber}.0</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "text-[9px] uppercase font-bold border gap-1.5",
                        isDispatched 
                          ? "bg-green-500/10 text-green-600 border-green-500/20" 
                          : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                      )}>
                        {isDispatched ? <PackageCheck className="w-3 h-3" /> : null}
                        {isDispatched ? 'FINAL CLEAN' : 'DRAFT WATERMARKED'}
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
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={cn("h-8 w-8", isDispatched ? "text-blue-600" : "text-primary")} 
                          title={isDispatched ? "Download Final" : "Download Draft"}
                          onClick={() => handleDownloadReport(report.title, report.subStatus)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground" 
                          title="View Dispatch Log"
                          onClick={() => handleViewReportHistory(report.id)}
                        >
                          <History className="w-4 h-4" />
                        </Button>
                        {isDispatched && (
                          <div className="flex items-center px-2 py-1 ml-2 bg-blue-50 rounded border border-blue-100">
                            <Lock className="w-3 h-3 text-blue-400" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  )
}
