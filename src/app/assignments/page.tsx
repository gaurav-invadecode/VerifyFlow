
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
import { 
  Search, 
  Filter, 
  Plus, 
  Download, 
  X,
  Check
} from "lucide-react"
import { mockAssignments } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { StatusDisplayLabels, MacroStage, SubStatus, ServiceLine } from "@/app/lib/types"

const ALL_ASSET_TYPES: ServiceLine[] = [
  'Land', 'Building', 'Plant & Machinery', 'Business', 'Securities', 'TEVS', 'DPR', 'LIER', 'Chartered Engineering'
]

const ALL_STAGES = Object.values(MacroStage)

export default function AssignmentsPage() {
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()
  
  // Filter states
  const [selectedAssets, setSelectedAssetTypes] = useState<ServiceLine[]>([])
  const [selectedStages, setSelectedStages] = useState<MacroStage[]>([])

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleExportCSV = () => {
    const headers = ["Job ID", "Title", "Client", "Asset Type", "Status", "Last Updated"]
    const rows = filteredAssignments.map(a => [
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
      description: `Exported ${filteredAssignments.length} records to CSV.`
    })
  }

  const toggleAssetFilter = (type: ServiceLine) => {
    setSelectedAssetTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  const toggleStageFilter = (stage: MacroStage) => {
    setSelectedStages(prev => 
      prev.includes(stage) ? prev.filter(s => s !== stage) : [...prev, stage]
    )
  }

  const clearFilters = () => {
    setSelectedAssetTypes([])
    setSelectedStages([])
    setSearchTerm("")
  }

  const filteredAssignments = mockAssignments.filter(a => {
    const matchesSearch = 
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.jobNumber.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesAsset = selectedAssets.length === 0 || selectedAssets.includes(a.assetType)
    const matchesStage = selectedStages.length === 0 || selectedStages.includes(a.macroStage)

    return matchesSearch && matchesAsset && matchesStage
  })

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary">All Assignments</h1>
            <p className="text-muted-foreground">Manage and track all active valuation jobs across branches.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
              <Download className="w-4 h-4" /> Export CSV
            </Button>
            
            <Link href="/assignments/new">
              <Button className="gap-2 bg-accent hover:opacity-90 text-white font-bold uppercase tracking-widest text-[10px] h-10 shadow-lg shadow-accent/20">
                <Plus className="w-4 h-4" /> New Assignment
              </Button>
            </Link>
          </div>
        </header>

        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                className="pl-10 h-11 bg-card border-border shadow-sm" 
                placeholder="Search by job number, client, or assignment title..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className={cn(
                  "gap-2 h-11 px-5 font-bold uppercase tracking-widest text-[10px]",
                  (selectedAssets.length > 0 || selectedStages.length > 0) && "border-primary text-primary bg-primary/5"
                )}>
                  <Filter className="w-4 h-4" /> Filter
                  {(selectedAssets.length > 0 || selectedStages.length > 0) && (
                    <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full bg-primary text-white">
                      {selectedAssets.length + selectedStages.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 max-h-[400px] overflow-y-auto">
                <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Asset Types</DropdownMenuLabel>
                {ALL_ASSET_TYPES.map(type => (
                  <DropdownMenuCheckboxItem 
                    key={type} 
                    checked={selectedAssets.includes(type)}
                    onCheckedChange={() => toggleAssetFilter(type)}
                    className="text-xs"
                  >
                    {type}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Workflow Stage</DropdownMenuLabel>
                {ALL_STAGES.map(stage => (
                  <DropdownMenuCheckboxItem 
                    key={stage} 
                    checked={selectedStages.includes(stage)}
                    onCheckedChange={() => toggleStageFilter(stage)}
                    className="text-xs"
                  >
                    {stage.replace('_', ' ')}
                  </DropdownMenuCheckboxItem>
                ))}
                {(selectedAssets.length > 0 || selectedStages.length > 0) && (
                  <>
                    <DropdownMenuSeparator />
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={clearFilters}
                    >
                      <X className="w-3 h-3 mr-2" /> Clear All Filters
                    </Button>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Active Filter Badges */}
          {(selectedAssets.length > 0 || selectedStages.length > 0) && (
            <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1">
              {selectedAssets.map(type => (
                <Badge key={type} variant="secondary" className="gap-1.5 py-1.5 px-3 border border-primary/20 bg-primary/5 text-primary text-[10px] font-bold uppercase">
                  Asset: {type}
                  <X className="w-3 h-3 cursor-pointer hover:text-foreground" onClick={() => toggleAssetFilter(type)} />
                </Badge>
              ))}
              {selectedStages.map(stage => (
                <Badge key={stage} variant="secondary" className="gap-1.5 py-1.5 px-3 border border-accent/20 bg-accent/5 text-accent text-[10px] font-bold uppercase">
                  Stage: {stage.replace('_', ' ')}
                  <X className="w-3 h-3 cursor-pointer hover:text-foreground" onClick={() => toggleStageFilter(stage)} />
                </Badge>
              ))}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 px-2 text-[10px] font-bold uppercase text-muted-foreground hover:text-foreground">
                Reset
              </Button>
            </div>
          )}
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[120px] text-[10px] font-bold uppercase tracking-widest">Job Number</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Client & Assignment Title</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Asset Type</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Workflow Stage</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Due Date</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Last Updated</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.length > 0 ? filteredAssignments.map((assignment) => (
                <TableRow key={assignment.id} className="cursor-pointer hover:bg-secondary/5 transition-colors border-border">
                  <TableCell className="font-mono text-[10px] font-bold text-muted-foreground">
                    <span className="px-1.5 py-0.5 rounded bg-muted border border-border">{assignment.jobNumber}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm text-foreground">{assignment.title}</span>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">{assignment.clientName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase border-border/50 text-muted-foreground">
                      {assignment.assetType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        assignment.macroStage === MacroStage.TERMINAL ? "bg-muted-foreground" :
                        assignment.macroStage === MacroStage.REPORT_LIFECYCLE ? "bg-primary" :
                        "bg-accent"
                      )} />
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-wider",
                        assignment.macroStage === MacroStage.TERMINAL ? "text-muted-foreground" :
                        assignment.macroStage === MacroStage.REPORT_LIFECYCLE ? "text-primary" :
                        "text-accent"
                      )}>
                        {StatusDisplayLabels[assignment.subStatus]}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {mounted ? (
                      <span className={cn(
                        new Date(assignment.dueDate) < new Date() ? "text-destructive font-bold" : "text-foreground"
                      )}>
                        {new Date(assignment.dueDate).toLocaleDateString()}
                      </span>
                    ) : '...'}
                  </TableCell>
                  <TableCell className="text-[10px] text-muted-foreground font-medium uppercase">
                    {mounted ? new Date(assignment.updatedAt).toLocaleDateString() : '...'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/assignments/${assignment.id}`}>
                      <Button variant="ghost" size="sm" className="text-accent font-bold text-[10px] uppercase tracking-widest hover:bg-accent/10 hover:text-accent">
                        View Workflow
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Search className="w-8 h-8 mb-4 opacity-20" />
                      <p className="text-sm font-bold uppercase tracking-widest">No assignments found</p>
                      <p className="text-xs">Try adjusting your filters or search terms.</p>
                      <Button variant="link" className="text-primary text-xs mt-2" onClick={clearFilters}>Reset Filters</Button>
                    </div>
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
