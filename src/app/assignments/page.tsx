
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
import { mockAssignments, mockClients } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { StatusDisplayLabels, MacroStage } from "@/app/lib/types"

export default function AssignmentsPage() {
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleExportCSV = () => {
    const headers = ["Job ID", "Title", "Client", "Asset Type", "Status", "Last Updated"]
    const rows = mockAssignments.map(a => [
      a.jobNumber,
      a.title,
      a.clientName,
      a.assetType,
      StatusDisplayLabels[a.subStatus],
      new Date(a.updatedAt).toLocaleDateString()
    ])

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `verifyflow_assignments_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast({
      title: "Export Successful",
      description: "Assignment list has been downloaded as CSV."
    })
  }

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault()
    setIsDialogOpen(false)
    toast({
      title: "Assignment Created",
      description: "A new job card has been initialized and added to the pipeline."
    })
  }

  const filteredAssignments = mockAssignments.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.jobNumber.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
            <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
              <Download className="w-4 h-4" /> Export CSV
            </Button>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-accent hover:opacity-90">
                  <Plus className="w-4 h-4" /> New Assignment
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Initialize New Job Card</DialogTitle>
                  <DialogDescription>
                    Fill in the core details to start a new valuation assignment.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateAssignment} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Assignment Title</Label>
                    <Input id="title" placeholder="e.g. Valuation of Blue Star Factory" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Client</Label>
                    <Select required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockClients.map(client => (
                          <SelectItem key={client.id} value={client.id}>{client.company || client.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Asset Type</Label>
                    <Select required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select asset type" />
                      </SelectTrigger>
                      <SelectContent>
                        {['Land', 'Building', 'Plant & Machinery', 'Business', 'Securities', 'TEVS', 'DPR', 'LIER', 'Chartered Engineering'].map(a => (
                          <SelectItem key={a} value={a}>{a}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fee">Estimated Fee</Label>
                    <Input id="fee" type="number" placeholder="15000" required />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" className="w-full bg-accent">Initialize Assignment</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-10" 
              placeholder="Search by job number, client, or asset type..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>

        <div className="bg-card rounded-lg border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Job Number</TableHead>
                <TableHead>Client & Assignment Title</TableHead>
                <TableHead>Asset Type</TableHead>
                <TableHead>Sub-Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((assignment) => (
                <TableRow key={assignment.id} className="cursor-pointer hover:bg-secondary/10">
                  <TableCell className="font-mono text-[10px] font-bold">{assignment.jobNumber}</TableCell>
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
                      assignment.macroStage === MacroStage.TERMINAL ? "bg-muted text-muted-foreground border-muted" :
                      assignment.macroStage === MacroStage.REPORT_LIFECYCLE ? "bg-primary/10 text-primary border-primary/20" :
                      "bg-accent/10 text-accent border-accent/20"
                    )}>
                      {StatusDisplayLabels[assignment.subStatus]}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">
                    {mounted ? new Date(assignment.dueDate).toLocaleDateString() : '...'}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {mounted ? new Date(assignment.updatedAt).toLocaleDateString() : '...'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/assignments/${assignment.id}`}>
                      <Button variant="ghost" size="sm" className="text-accent font-bold">View Workflow</Button>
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
