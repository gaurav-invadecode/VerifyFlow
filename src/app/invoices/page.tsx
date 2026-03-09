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
import { Search, Filter, Download, CreditCard, Clock, AlertTriangle } from "lucide-react"

const mockInvoices = [
  { id: 'inv-101', client: 'Global Tech Corp', amount: '$15,000', status: 'Paid', date: '2024-03-01', dueDate: '2024-03-15', age: 0 },
  { id: 'inv-102', client: 'Skyline Infrastructure', amount: '$8,500', status: 'Overdue', date: '2024-02-15', dueDate: '2024-02-28', age: 22 },
  { id: 'inv-103', client: 'Greenfield Real Estate', amount: '$25,000', status: 'Pending', date: '2024-03-10', dueDate: '2024-03-24', age: 0 },
];

export default function InvoicesPage() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="w-5 h-5 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-primary">Receivables & Invoicing</h1>
            </div>
            <p className="text-muted-foreground">Monitor outstanding payments, aging analysis, and financial health.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" /> Tally Export
            </Button>
            <Button className="bg-primary">Generate Batch Invoices</Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase text-green-700">Total Collected (MTD)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-800">$142,500</div>
            </CardContent>
          </Card>
          <Card className="bg-amber-50 border-amber-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase text-amber-700">Outstanding Receivables</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-800">$48,200</div>
            </CardContent>
          </Card>
          <Card className="bg-red-50 border-red-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase text-red-700">Critical Aging (&gt;30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-800">$12,400</div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-10" placeholder="Search by invoice ID, client, or job..." />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filter by Age
          </Button>
        </div>

        <div className="bg-white rounded-lg border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued On</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Aging</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockInvoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono text-xs font-bold">{inv.id.toUpperCase()}</TableCell>
                  <TableCell className="text-sm font-medium">{inv.client}</TableCell>
                  <TableCell className="text-sm font-bold">{inv.amount}</TableCell>
                  <TableCell>
                    <Badge variant={
                      inv.status === 'Paid' ? 'default' : 
                      inv.status === 'Overdue' ? 'destructive' : 'secondary'
                    } className="text-[10px] uppercase">
                      {inv.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{inv.date}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{inv.dueDate}</TableCell>
                  <TableCell>
                    {inv.age > 0 ? (
                      <span className="flex items-center gap-1 text-red-600 text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> {inv.age} Days
                      </span>
                    ) : (
                      <span className="text-green-600 text-[10px] font-bold">Current</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Record Payment</Button>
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
