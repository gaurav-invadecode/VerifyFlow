
"use client"

import { SidebarNav } from "@/components/layout/sidebar-nav"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Download, 
  Loader2, 
  Zap, 
  Send, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  History,
  MoreVertical,
  Ban,
  ShieldAlert,
  Search,
  ExternalLink
} from "lucide-react"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { useState, useEffect } from "react"
import { PaymentStatus } from "../lib/types"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

interface Invoice {
  id: string;
  assignmentId?: string;
  client: string;
  amount: number;
  type: string;
  status: PaymentStatus;
  date: string;
  age: number;
  held: boolean;
  lastFollowUp?: string;
}

const initialInvoices: Invoice[] = [
  { id: 'inv-101', assignmentId: 'a1', client: 'Global Tech Corp', amount: 15000, type: 'Tax Invoice', status: 'Received', date: '2024-03-01', age: 10, held: false },
  { id: 'inv-102', assignmentId: 'a2', client: 'Skyline Infrastructure', amount: 8500, type: 'Proforma Invoice', status: 'Pending', date: '2024-02-15', age: 34, held: true },
  { id: 'inv-103', assignmentId: 'a3', client: 'Greenfield Real Estate', amount: 25000, type: 'Tax Invoice', status: 'Pending', date: '2024-03-10', age: 2, held: false },
  { id: 'inv-104', client: 'Nexus Retail', amount: 12000, type: 'Tax Invoice', status: 'Bad Debt', date: '2023-12-01', age: 110, held: false },
  { id: 'inv-105', client: 'Metro Finance Group', amount: 45000, type: 'Tax Invoice', status: 'Pending', date: '2024-01-20', age: 58, held: false },
];

export default function InvoicesPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)
  const [searchTerm, setSearchTerm] = useState("")
  const [isExporting, setIsExporting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isFollowingUp, setIsFollowingUp] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleTallyExport = () => {
    setIsExporting(true)
    setTimeout(() => {
      setIsExporting(false)
      toast({
        title: "Tally XML Exported",
        description: "Financial data for the current period has been exported for Tally Prime integration.",
      })
    }, 1500)
  }

  const handleUpdateStatus = (id: string, newStatus: PaymentStatus) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: newStatus } : inv))
    
    if (newStatus === 'Received') {
      const inv = invoices.find(i => i.id === id)
      toast({
        title: "Payment Confirmed",
        description: `Invoice ${id.toUpperCase()} marked as Received. Reconciling with Assignment records.`,
        action: inv?.assignmentId ? (
          <Button variant="outline" size="sm" onClick={() => router.push(`/assignments/${inv.assignmentId}`)}>
            Go to Assignment <ExternalLink className="w-3 h-3 ml-2" />
          </Button>
        ) : undefined
      })
    } else {
      toast({
        title: "Payment Status Updated",
        description: `Invoice ${id.toUpperCase()} marked as ${newStatus}.`,
      })
    }
  }

  const handleToggleHold = (id: string) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, held: !inv.held } : inv))
    const inv = invoices.find(i => i.id === id)
    toast({
      title: inv?.held ? "Hold Removed" : "Payment Put on Hold",
      description: `Billing record for ${inv?.client} updated.`,
    })
  }

  const handleInitiateFollowUp = (id: string) => {
    setIsFollowingUp(id)
    setTimeout(() => {
      setInvoices(invoices.map(inv => inv.id === id ? { ...inv, lastFollowUp: new Date().toISOString() } : inv))
      setIsFollowingUp(null)
      toast({
        title: "Payment Follow-up Sent",
        description: "Formal reminder and digital invoice copy sent to the client contact.",
      })
    }, 1200)
  }

  const filteredInvoices = invoices.filter(inv => 
    inv.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalReceivables = invoices.reduce((acc, inv) => inv.status !== 'Received' ? acc + inv.amount : acc, 0)
  const badDebtTotal = invoices.reduce((acc, inv) => inv.status === 'Bad Debt' ? acc + inv.amount : acc, 0)

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-primary">Receivables & Invoicing</h1>
            </div>
            <p className="text-muted-foreground">Regulatory financial management with CGST/SGST auditability.</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="gap-2 font-bold uppercase tracking-widest text-[10px]"
              onClick={handleTallyExport}
              disabled={isExporting}
            >
              {isExporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
              Tally Export (XML)
            </Button>
            <Button 
              className="bg-primary text-primary-foreground hover:opacity-90 font-bold uppercase tracking-widest text-[10px] gap-2"
              onClick={() => setIsGenerating(true)}
              disabled={isGenerating}
            >
              {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
              Generate Batch Invoices
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total Receivables</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalReceivables.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card border-l-4 border-l-amber-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Overdue (30-60 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">₹67,400</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card border-l-4 border-l-red-600">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Bad Debt (Write-off Pool)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">₹{badDebtTotal.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Follow-ups Req.</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">4 Invoices</div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by client or invoice ID..." 
              className="pl-10 h-11"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Document ID</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Client / Entity</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Net Amount</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Aging</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Payment Status</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Follow-Up</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((inv) => (
                <TableRow key={inv.id} className="hover:bg-secondary/10 border-border">
                  <TableCell className="font-mono text-[10px] font-bold">{inv.id.toUpperCase()}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold">{inv.client}</span>
                      {inv.held && (
                        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[8px] uppercase font-bold w-fit mt-1">
                          <AlertTriangle className="w-2.5 h-2.5 mr-1" /> PAYMENT HELD
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-bold font-mono text-foreground">₹{inv.amount.toLocaleString()}</TableCell>
                  <TableCell>
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded border",
                      inv.age > 90 ? "bg-red-500/10 text-red-600 border-red-500/20" :
                      inv.age > 30 ? "bg-amber-500/10 text-amber-600 border-amber-500/20" :
                      "bg-green-500/10 text-green-600 border-green-500/20"
                    )}>{inv.age} Days</span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className={cn(
                          "h-7 text-[10px] font-bold uppercase border",
                          inv.status === 'Received' ? "bg-green-50 text-green-700 border-green-200" :
                          inv.status === 'Pending' ? "bg-amber-50 text-amber-700 border-amber-200" :
                          inv.status === 'Held' ? "bg-blue-50 text-blue-700 border-blue-200" :
                          "bg-red-50 text-red-700 border-red-200"
                        )}>
                          {inv.status}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Change Status</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleUpdateStatus(inv.id, 'Received')} className="text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-2 text-green-600" /> Received (Paid)
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(inv.id, 'Pending')} className="text-xs">
                          <Clock className="w-3.5 h-3.5 mr-2 text-amber-600" /> Pending
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(inv.id, 'Held')} className="text-xs">
                          <AlertTriangle className="w-3.5 h-3.5 mr-2 text-blue-600" /> Held
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(inv.id, 'Bad Debt')} className="text-xs">
                          <Ban className="w-3.5 h-3.5 mr-2 text-red-600" /> Bad Debt (Write-off)
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {inv.status !== 'Received' && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-7 px-2 text-[9px] uppercase font-bold text-primary border-primary/30 hover:bg-primary/5"
                          onClick={() => handleInitiateFollowUp(inv.id)}
                          disabled={isFollowingUp === inv.id}
                        >
                          {isFollowingUp === inv.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3 mr-1.5" />}
                          {inv.lastFollowUp ? 'Follow-up Sent' : 'Initiate Follow-up'}
                        </Button>
                      )}
                      {inv.lastFollowUp && (
                        <span className="text-[8px] text-muted-foreground font-medium uppercase tracking-tight">
                          Last: {new Date(inv.lastFollowUp).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="text-xs" onClick={() => toast({ title: "Opening Invoice", description: "Preparing secure financial preview." })}>
                          <Download className="w-3.5 h-3.5 mr-2" /> View Invoice PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-xs" onClick={() => handleToggleHold(inv.id)}>
                          <AlertTriangle className="w-3.5 h-3.5 mr-2" /> {inv.held ? 'Remove Hold' : 'Set Payment Hold'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-xs text-red-600" onClick={() => toast({ variant: "destructive", title: "Audit Flagged", description: "This invoice has been flagged for director-level bad debt review." })}>
                          <ShieldAlert className="w-3.5 h-3.5 mr-2" /> Mark Critical Overdue
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
