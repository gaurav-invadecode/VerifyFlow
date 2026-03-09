
"use client"

import { useState } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { 
  CheckCircle2, 
  FileText, 
  Upload, 
  Bot,
  AlertTriangle,
  ShieldCheck,
  Clock,
  ExternalLink,
  Archive,
  Zap,
  Loader2,
  FileSearch,
  Lock,
  Stamp,
  CreditCard,
  CheckCircle
} from "lucide-react"
import { mockAssignments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

const stages = [
  'Lead',
  'Proposal & Quote',
  'Advance & KYC',
  'Assignment Initiation',
  'Site & Data',
  'Report Preparation',
  'Review & Sign',
  'Dispatch & Invoice',
  'Closed'
]

const vaultChecklist = [
  { name: 'Property Title Deed', type: 'Ownership', required: true },
  { name: 'Site Inspection Photos', type: 'Site Data', required: true },
  { name: 'Client KYC Documents', type: 'Compliance', required: true },
  { name: 'Certified Financial Statements', type: 'Financial', required: true },
  { name: 'Previous Inspection Reports', type: 'Historical', required: false },
]

const reportPrepTasks = [
  'Data Collection', 'Rate Survey', 'Area Calculation', 'Document Study', 
  'Market Rate Structure', 'Data Entry', 'Write Calculations', 
  'Note Finalization', 'Income Study', 'Sale Instances', 'Value Calculation'
]

export default function AssignmentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [currentStageIndex, setCurrentStageIndex] = useState(stages.indexOf(assignment.status))

  const handleCloseAssignment = () => {
    toast({ title: "Assignment Closed", description: "Job card has been archived." })
    setCurrentStageIndex(stages.length - 1)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-900 text-[10px] font-bold uppercase tracking-widest">
                JOB ID: {assignment.id.toUpperCase()}
              </span>
              <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">{assignment.assetType} • V{assignment.version}</span>
            </div>
            <h1 className="text-3xl font-bold font-headline text-slate-900">{assignment.title}</h1>
            <p className="text-muted-foreground font-medium">Client: {assignment.clientName}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 border-red-200 text-red-700 hover:bg-red-50" onClick={handleCloseAssignment}>
              <Archive className="w-4 h-4" /> Close & Archive
            </Button>
            <Link href={`/client-portal/${assignment.id}`}>
              <Button className="gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-widest text-xs">
                <ExternalLink className="w-4 h-4" /> Client Portal
              </Button>
            </Link>
          </div>
        </header>

        {/* Workflow Stepper */}
        <div className="relative mb-12 overflow-x-auto pb-4 scrollbar-hide">
          <div className="flex justify-between min-w-[1200px] px-4">
            {stages.map((stage, idx) => {
              const isPast = idx < currentStageIndex
              const isCurrent = idx === currentStageIndex
              return (
                <div key={stage} className="flex flex-col items-center flex-1 relative group">
                  {idx < stages.length - 1 && (
                    <div className={cn(
                      "absolute top-4 left-1/2 w-full h-0.5 z-0 transition-colors",
                      idx < currentStageIndex ? "bg-amber-500" : "bg-slate-200"
                    )} />
                  )}
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center z-10 border-2 transition-all duration-300",
                    isPast ? "bg-amber-500 border-amber-500 text-slate-900" :
                    isCurrent ? "bg-white border-amber-500 text-amber-500 shadow-lg shadow-amber-500/20 scale-110" :
                    "bg-white border-slate-200 text-slate-400"
                  )}>
                    {isPast ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <span className={cn(
                    "mt-3 text-[9px] font-bold text-center px-1 uppercase tracking-wider transition-colors",
                    isCurrent ? "text-amber-600" : "text-slate-400"
                  )}>
                    {stage}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Dynamic Stage Controls */}
        <div className="mb-8">
          {stages[currentStageIndex] === 'Advance & KYC' && (
            <Card className="border-none shadow-sm bg-blue-50 border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-900">Financial Clearance Gate</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex justify-between items-center">
                <p className="text-xs text-blue-800 font-medium">Assignment cannot initiate until advance payment is confirmed.</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="text-[10px] font-bold uppercase">Generate Proforma</Button>
                  <Button size="sm" className="bg-blue-600 text-white text-[10px] font-bold uppercase">Confirm Advance Recieved</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {stages[currentStageIndex] === 'Report Preparation' && (
            <Card className="border-none shadow-sm bg-amber-50 border-l-4 border-l-amber-500">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-amber-500" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-900">Technical Report Checklist</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {reportPrepTasks.map(task => (
                    <div key={task} className="flex items-center gap-2 p-2 rounded bg-white border border-amber-200 text-[9px] font-bold text-amber-900 uppercase tracking-tight">
                      <div className="w-3 h-3 rounded-sm border border-amber-300" />
                      {task}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border-none shadow-sm w-full justify-start h-12 p-1 gap-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="vault">Document Vault</TabsTrigger>
            <TabsTrigger value="review">Review Queue</TabsTrigger>
            <TabsTrigger value="queries">Query Log</TabsTrigger>
          </TabsList>

          <TabsContent value="vault">
            <Card className="border-none shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline">Compliance Document Repository</CardTitle>
                  <CardDescription>SHA-256 integrity checks enabled for all uploads.</CardDescription>
                </div>
                <Button className="bg-slate-900 text-white text-xs font-bold uppercase tracking-widest gap-2">
                  <Upload className="w-3 h-3" /> Batch Upload
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vaultChecklist.map((doc, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-between group hover:bg-white hover:shadow-md transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-white flex items-center justify-center border text-slate-400">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{doc.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{doc.type}</span>
                            {doc.required && <Badge className="text-[8px] bg-red-100 text-red-600 border-none">MANDATORY</Badge>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-[8px] uppercase tracking-widest font-bold">OCR: NOT STARTED</Badge>
                        <Button variant="ghost" size="icon" className="text-amber-500"><Upload className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="overview">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 border-none shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg font-headline">Job Intelligence Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-6 rounded-xl bg-[#0F172A] text-white space-y-4">
                      <div className="flex items-center gap-3">
                        <Bot className="w-6 h-6 text-amber-500" />
                        <h4 className="font-bold uppercase tracking-widest text-sm">System Insights</h4>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium italic">
                        "Assignment is currently in the {stages[currentStageIndex]} stage. OCR has identified 3 missing mandatory documents from the client. No Independence conflicts detected."
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-sm">
                   <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-widest">Team Assigned</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      {assignment.team.map(member => (
                        <div key={member.userId} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold">{member.name[0]}</div>
                            <div>
                              <p className="text-xs font-bold">{member.name}</p>
                              <p className="text-[10px] text-slate-400 uppercase tracking-tight">{member.role}</p>
                            </div>
                          </div>
                          <Badge className="text-[8px]">{member.workloadCount} JOBS</Badge>
                        </div>
                      ))}
                   </CardContent>
                </Card>
             </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
