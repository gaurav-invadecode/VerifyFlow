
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Loader2, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

const mockInvoices = [
  { id: 'inv-101', client: 'Global Tech Corp', amount: 15000, type: 'Tax Invoice', status: 'Paid', date: '2024-03-01', age: 10, held: false },
  { id: 'inv-102', client: 'Skyline Infrastructure', amount: 8500, type: 'Proforma Invoice', status: 'Overdue', date: '2024-02-15', age: 34, held: true },
  { id: 'inv-103', client: 'Greenfield Real Estate', amount: 25000, type: 'Tax Invoice', status: 'Pending', date: '2024-03-10', age: 2, held: false },
  { id: 'inv-104', client: 'Nexus Retail', amount: 12000, type: 'Tax Invoice', status: 'Overdue', date: '2023-12-01', age: 110, held: false },
];

export default function InvoicesPage() {
  const { toast } = useToast()
  const [isExporting, setIsExporting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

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

  const handleGenerateBatch = () => {
    setIsGenerating(true)
    setTimeout(() => {
      setIsGenerating(false)
      toast({
        title: "Batch Generation Complete",
        description: "Successfully generated 8 pending invoices for the current billing cycle.",
      })
    }, 2000)
  }

  const handleDownloadSingle = (id: string) => {
    toast({
      title: "Downloading Invoice",
      description: `Preparing secure PDF for document ${id.toUpperCase()}.`,
    })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary">Receivables & Invoicing</h1>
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
              onClick={handleGenerateBatch}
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
              <div className="text-2xl font-bold">₹1,42,500</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">0-30 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">₹48,200</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">31-60 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">₹22,400</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">90+ Days (Critical)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">₹12,400</div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Document ID</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Type</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Client / Entity</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Net Amount</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Tax (9+9%)</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Status</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Aging</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockInvoices.map((inv) => {
                const cgst = inv.amount * 0.09;
                return (
                  <TableRow key={inv.id} className="hover:bg-secondary/10">
                    <TableCell className="font-mono text-[10px] font-bold">{inv.id.toUpperCase()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[8px] uppercase font-bold">{inv.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{inv.client}</span>
                        <span className="text-[9px] text-muted-foreground uppercase tracking-tight">SAC: 998224 (Valuation Services)</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-bold font-mono text-foreground">₹{inv.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-[10px] font-medium text-muted-foreground">
                      <div className="flex flex-col">
                        <span>C: ₹{cgst.toFixed(0)}</span>
                        <span>S: ₹{cgst.toFixed(0)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge className={cn(
                          "text-[9px] uppercase font-bold border",
                          inv.status === 'Paid' 
                            ? "bg-green-500/10 text-green-600 border-green-500/20" 
                            : "bg-red-500/10 text-red-600 border-red-500/20"
                        )}>{inv.status}</Badge>
                        {inv.held && <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[8px] uppercase font-bold">PAYMENT HELD</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded border",
                        inv.age > 90 ? "bg-red-500/10 text-red-600 border-red-500/20" :
                        inv.age > 30 ? "bg-amber-500/10 text-amber-600 border-amber-500/20" :
                        "bg-green-500/10 text-green-600 border-green-500/20"
                      )}>{inv.age} Days</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-primary hover:text-primary hover:bg-primary/10"
                        onClick={() => handleDownloadSingle(inv.id)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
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
