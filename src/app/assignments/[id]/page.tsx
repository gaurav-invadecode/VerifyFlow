"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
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
  Lock,
  Stamp,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Truck,
  Mail,
  History,
  FileCheck,
  UserPlus,
  Calendar,
  Users,
  MapPin,
  Camera,
  Search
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
  const [mounted, setMounted] = useState(false)
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [currentStageIndex, setCurrentStageIndex] = useState(stages.indexOf(assignment.status))

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleCloseAssignment = () => {
    toast({ title: "Assignment Closed", description: "Job card has been archived." })
    setCurrentStageIndex(stages.length - 1)
  }

  const handleAdvanceStage = () => {
    if (currentStageIndex < stages.length - 1) {
      setCurrentStageIndex(currentStageIndex + 1)
      toast({ title: "Workflow Advanced", description: `Moved to ${stages[currentStageIndex + 1]}` })
    }
  }

  if (!mounted) return null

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
        <div className="relative mb-8 overflow-x-auto pb-4 scrollbar-hide bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between min-w-[1000px] px-2">
            {stages.map((stage, idx) => {
              const isPast = idx < currentStageIndex
              const isCurrent = idx === currentStageIndex
              return (
                <div key={stage} className="flex flex-col items-center flex-1 relative group">
                  {idx < stages.length - 1 && (
                    <div className={cn(
                      "absolute top-3 left-1/2 w-full h-0.5 z-0 transition-colors",
                      idx < currentStageIndex ? "bg-amber-500" : "bg-slate-200"
                    )} />
                  )}
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center z-10 border-2 transition-all duration-300 text-[10px] font-bold cursor-pointer hover:scale-110",
                    isPast ? "bg-amber-500 border-amber-500 text-slate-900" :
                    isCurrent ? "bg-white border-amber-500 text-amber-500 shadow-md scale-110" :
                    "bg-white border-slate-200 text-slate-400"
                  )} onClick={() => setCurrentStageIndex(idx)}>
                    {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <span className={cn(
                    "mt-3 text-[8px] font-bold text-center px-1 uppercase tracking-tighter transition-colors max-w-[80px]",
                    isCurrent ? "text-amber-600" : "text-slate-400"
                  )}>
                    {stage}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Dynamic Context-Aware Stage Actions Panel */}
        <div className="mb-8 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Action Workspace: {stages[currentStageIndex]}
              </h3>
            </div>
            {currentStageIndex < stages.length - 1 && (
              <Button variant="ghost" size="sm" className="text-[10px] font-bold uppercase text-amber-600" onClick={handleAdvanceStage}>
                Next Stage: {stages[currentStageIndex + 1]} <Zap className="w-3 h-3 ml-1 fill-amber-500" />
              </Button>
            )}
          </div>

          {/* STAGE 3: Advance & KYC */}
          {stages[currentStageIndex] === 'Advance & KYC' && (
            <Card className="border-none shadow-sm bg-blue-50 border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-900">Financial & Compliance Clearance</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-xs text-blue-800 font-medium">Assignment initialization blocked until advance is confirmed.</p>
                  <div className="flex gap-4 mt-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-blue-400" />
                      <span className="text-[10px] text-blue-700 font-bold">PROFORMA ISSUED: YES</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-slate-300" />
                      <span className="text-[10px] text-slate-500 font-bold">KYC VERIFIED: PENDING</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="text-[10px] font-bold uppercase border-blue-200">Re-Issue Proforma</Button>
                  <Button size="sm" className="bg-blue-600 text-white text-[10px] font-bold uppercase hover:bg-blue-700">Confirm Advance Receipt</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STAGE 4: Assignment Initiation */}
          {stages[currentStageIndex] === 'Assignment Initiation' && (
            <Card className="border-none shadow-sm border-l-4 border-l-indigo-500 bg-indigo-50/30">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-indigo-700">
                  <UserPlus className="w-5 h-5" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Resource Allocation & Timeline</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase">Primary Valuer</Label>
                  <Select defaultValue="u1">
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="u1">Rajesh Kumar (Lead)</SelectItem>
                      <SelectItem value="u2">Sarah Smith</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase">Reviewing Authority</Label>
                  <Select defaultValue="u3">
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="u3">Dr. Mehta (Chief)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-slate-500 uppercase">Draft Submission Deadline</Label>
                  <div className="flex gap-2">
                    <Input type="date" className="h-9 text-xs" />
                    <Button className="h-9 bg-indigo-600 font-bold uppercase text-[10px]">Fix Plan</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STAGE 5: Site & Data */}
          {stages[currentStageIndex] === 'Site & Data' && (
            <Card className="border-none shadow-sm border-l-4 border-l-green-500 bg-green-50/50">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 text-green-700">
                  <MapPin className="w-5 h-5" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Field Operations & Evidence Vault</CardTitle>
                </div>
                <Badge className="bg-green-600 text-white text-[10px] font-bold">GPS TRACKING ON</Badge>
              </CardHeader>
              <CardContent className="flex justify-between items-center">
                <div className="flex gap-8">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Site Visit Status</span>
                    <span className="text-sm font-bold text-slate-900">Technician En-Route</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Photos Captured</span>
                    <span className="text-sm font-bold text-slate-900">0 / 12 Required</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={`/assignments/${assignment.id}/site-visit`}>
                    <Button className="bg-green-600 hover:bg-green-700 font-bold uppercase text-[10px] gap-2 h-9 px-6">
                      <Camera className="w-4 h-4" /> Launch Field Module
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STAGE 6: Report Preparation */}
          {stages[currentStageIndex] === 'Report Preparation' && (
            <Card className="border-none shadow-sm bg-amber-50 border-l-4 border-l-amber-500">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-amber-500" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-900">Technical Report Checklist (11 Sub-tasks)</CardTitle>
                </div>
                <Link href={`/assignments/${assignment.id}/report`}>
                  <Button className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase text-[10px] h-8">
                    Open Workspace
                  </Button>
                </Link>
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

          {/* STAGE 7: Review & Sign */}
          {stages[currentStageIndex] === 'Review & Sign' && (
            <Card className="border-none shadow-sm border-l-4 border-l-purple-500 bg-purple-50/50">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-purple-700">
                  <ShieldCheck className="w-5 h-5" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Chief Engineer Final Review</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-xs text-purple-900 font-medium">Compliance Review: <span className="text-amber-600 font-bold">3 WARNINGS</span></p>
                  <p className="text-[10px] text-purple-700 uppercase font-bold">Draft Integrity: SHA-256 MATCHED</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="text-[10px] font-bold uppercase border-purple-200 text-purple-700">Send for Revision</Button>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold uppercase px-6 h-9">Approve & Sign-off</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STAGE 8: Dispatch & Invoice */}
          {stages[currentStageIndex] === 'Dispatch & Invoice' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="border-none shadow-sm border-l-4 border-l-amber-500">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 text-amber-600">
                    <Truck className="w-5 h-5" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest">Dispatch Confirmation</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase text-slate-500 font-bold">Dispatch Mode</Label>
                      <Select defaultValue="portal">
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email">Email Secure Link</SelectItem>
                          <SelectItem value="courier">Courier Physical Copy</SelectItem>
                          <SelectItem value="portal">Direct Portal Upload</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase text-slate-500 font-bold">Recipient</Label>
                      <Input placeholder="Client Contact Name" className="h-8 text-xs" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded border">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase">Watermark Enforcement</span>
                      <span className="text-[8px] text-muted-foreground uppercase">Current: Draft Watermarked</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-bold uppercase">Final Clean</span>
                      <Switch />
                    </div>
                  </div>
                  <Button className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-widest text-[10px] h-9">
                    LOG DISPATCH & GENERATE PDF
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 text-blue-600">
                    <CreditCard className="w-5 h-5" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest">Billing & Final Invoice</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                    <span className="text-xs font-bold text-blue-900">Outstanding Balance</span>
                    <span className="text-lg font-bold text-blue-900 font-mono">${assignment.estimatedFee.toLocaleString()}</span>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase text-slate-500 font-bold">Out-of-Pocket Expenses</Label>
                    <Input placeholder="Travel, Printing, etc." className="h-8 text-xs" />
                  </div>
                  <Button variant="outline" className="w-full border-blue-200 text-blue-700 font-bold uppercase tracking-widest text-[10px] h-9">
                    RAISE FINAL TAX INVOICE
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STAGE 9: Closed */}
          {stages[currentStageIndex] === 'Closed' && (
            <Card className="border-none shadow-sm border-l-4 border-l-slate-900 bg-slate-900 text-white">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-amber-500" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Assignment Immutable Archive</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-xs text-slate-300 font-medium">Job completed and locked. Final payment received.</p>
                  <p className="text-[10px] text-slate-500 font-mono">HASH: 0x8a7f...2d1b | ARCHIVED: {new Date().toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="text-[10px] font-bold uppercase text-amber-500 hover:bg-slate-800">View Integrity Audit</Button>
                  <Button size="sm" className="bg-slate-700 text-white text-[10px] font-bold uppercase h-8">Download Complete Dossier</Button>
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

          <TabsContent value="review">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* AI Consistency Check Results */}
                <Card className="border-none shadow-sm border-l-4 border-l-red-500">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-red-500" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest">AI Consistency Check Results</CardTitle>
                    </div>
                    <Badge variant="destructive" className="text-[8px] uppercase">3 Critical Issues</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-red-50 rounded border border-red-100">
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-red-900">Value Mismatch Found</p>
                        <p className="text-[10px] text-red-700">Value figure in body text ($4.2M) does not match summary table ($4.15M).</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-red-50 rounded border border-red-100">
                      <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-red-900">Missing Mandatory Disclosure</p>
                        <p className="text-[10px] text-red-700">Missing: Limiting Conditions clause (mandatory per IBBI Reg 8).</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-amber-50 rounded border border-amber-100">
                      <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-amber-900">Methodology Warning</p>
                        <p className="text-[10px] text-amber-700">Market approach methodology not documented for Residential Unit B.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Chief Engineer Approval Section */}
                <Card className="border-none shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-primary" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest">Chief Engineer Approval Panel</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2 p-3 bg-slate-50 rounded border">
                        <Checkbox id="methodology" />
                        <label htmlFor="methodology" className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          Methodology Sound
                        </label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 bg-slate-50 rounded border">
                        <Checkbox id="comparables" />
                        <label htmlFor="comparables" className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          Comparables Verified
                        </label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 bg-slate-50 rounded border">
                        <Checkbox id="calculations" />
                        <label htmlFor="calculations" className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          Calculations Reviewed
                        </label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 bg-slate-50 rounded border">
                        <Checkbox id="disclosures" />
                        <label htmlFor="disclosures" className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          Disclosures Complete
                        </label>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <Button className="flex-1 bg-green-600 hover:bg-green-700 gap-2 uppercase tracking-widest text-[10px] font-bold">
                        <FileCheck className="w-4 h-4" /> Approve Draft
                      </Button>
                      <Button variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50 gap-2 uppercase tracking-widest text-[10px] font-bold">
                        <History className="w-4 h-4" /> Send Back for Revision
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                {/* Director Escalation Panel */}
                <Card className="border-none shadow-sm bg-purple-50 border-l-4 border-l-purple-500">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-5 h-5 text-purple-600" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-purple-900">Director Escalation</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="escalate" />
                      <label htmlFor="escalate" className="text-[10px] font-bold text-purple-900 uppercase tracking-tight">
                        Escalate to Director - High-value threshold
                      </label>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase text-purple-700">Reason for Escalation</Label>
                      <Textarea placeholder="Specific concerns or risk factors..." className="min-h-[80px] text-xs bg-white border-purple-200" />
                    </div>
                    <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold uppercase tracking-widest">
                      INITIATE DIRECTOR REVIEW
                    </Button>
                  </CardContent>
                </Card>

                {/* Version History */}
                <Card className="border-none shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-2 text-slate-500">
                      <History className="w-5 h-5" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest">Review Cycle History</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded border-l-2 border-l-primary">
                      <div className="w-8 h-8 rounded bg-white flex items-center justify-center text-[10px] font-bold border">V1</div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-slate-900">Initial Draft</span>
                          <span className="text-[8px] text-muted-foreground uppercase font-mono">14/03/2024</span>
                        </div>
                        <p className="text-[10px] text-slate-500">Sent to Chief Engineer for technical review.</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="w-full text-[10px] font-bold uppercase tracking-widest text-primary">
                      View Full Audit Trail
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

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
