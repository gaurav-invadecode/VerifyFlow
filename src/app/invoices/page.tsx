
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
import { Input } from "@/components/ui/input"
import { Search, Filter, Download, CreditCard, Clock, AlertTriangle, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

const mockInvoices = [
  { id: 'inv-101', client: 'Global Tech Corp', amount: 15000, type: 'Tax Invoice', status: 'Paid', date: '2024-03-01', age: 10, held: false },
  { id: 'inv-102', client: 'Skyline Infrastructure', amount: 8500, type: 'Proforma Invoice', status: 'Overdue', date: '2024-02-15', age: 34, held: true },
  { id: 'inv-103', client: 'Greenfield Real Estate', amount: 25000, type: 'Tax Invoice', status: 'Pending', date: '2024-03-10', age: 2, held: false },
  { id: 'inv-104', client: 'Nexus Retail', amount: 12000, type: 'Tax Invoice', status: 'Overdue', date: '2023-12-01', age: 110, held: false },
];

export default function InvoicesPage() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-slate-900">Receivables & Invoicing</h1>
            <p className="text-muted-foreground">Regulatory financial management with CGST/SGST auditability.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 font-bold uppercase tracking-widest text-[10px]">
              <Download className="w-3 h-3" /> Tally Export (XML)
            </Button>
            <Button className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-widest text-[10px]">Generate Batch Invoices</Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Receivables</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$142,500</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-400">0-30 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">$48,200</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-400">31-60 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">$22,400</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-400">90+ Days (Critical)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">$12,400</div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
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
                const total = inv.amount + (cgst * 2);
                return (
                  <TableRow key={inv.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-[10px] font-bold">{inv.id.toUpperCase()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[8px] uppercase font-bold">{inv.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{inv.client}</span>
                        <span className="text-[9px] text-slate-400 uppercase tracking-tight">SAC: 998224 (Valuation Services)</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-bold font-mono">${inv.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-[10px] font-medium text-slate-400">
                      <div className="flex flex-col">
                        <span>C: ${cgst.toFixed(0)}</span>
                        <span>S: ${cgst.toFixed(0)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge className={cn(
                          "text-[9px] uppercase font-bold",
                          inv.status === 'Paid' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        )}>{inv.status}</Badge>
                        {inv.held && <Badge className="bg-amber-100 text-amber-700 text-[8px] uppercase font-bold">PAYMENT HELD</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded",
                        inv.age > 90 ? "bg-red-50 text-red-600 border border-red-100" :
                        inv.age > 30 ? "bg-amber-50 text-amber-600 border border-amber-100" :
                        "bg-green-50 text-green-600"
                      )}>{inv.age} Days</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="text-amber-500"><Download className="w-4 h-4" /></Button>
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
