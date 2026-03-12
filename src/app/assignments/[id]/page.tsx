
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  CheckCircle2, 
  FileText, 
  Upload, 
  Bot,
  AlertTriangle,
  ShieldCheck,
  Zap,
  History,
  FileCheck,
  Camera,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Fingerprint,
  ExternalLink,
  Mail,
  MessageSquare,
  Share2,
  CreditCard,
  Building2,
  Lock,
  Search,
  Check,
  ShieldAlert,
  Clock,
  UserCheck,
  Scale,
  Send,
  Eye,
  ArrowRight,
  IndianRupee,
  Truck,
  PackageCheck,
  MailCheck,
  UserRound,
  RotateCcw,
  LifeBuoy,
  Archive,
  Ban
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { mockAssignments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { MacroStage, StatusDisplayLabels, SubStatus, VaultItem, UserRole, PaymentStatus } from "@/app/lib/types"
import { prepareReopen } from "@/lib/workflow-engine"

const stages = Object.values(MacroStage);

const stageLabels: Record<MacroStage, string> = {
  [MacroStage.PRE_ENGAGEMENT]: 'Pre-Engagement',
  [MacroStage.COMPLIANCE]: 'Compliance',
  [MacroStage.EXECUTION]: 'Execution',
  [MacroStage.REPORT_LIFECYCLE]: 'Reporting',
  [MacroStage.TECHNICAL_REVIEW]: 'Review',
  [MacroStage.FINANCIAL_DISPATCH]: 'Billing & Dispatch',
  [MacroStage.POST_DELIVERY]: 'Feedback Loop',
  [MacroStage.TERMINAL]: 'Closed & Archived'
}

const isRoleAuthorizedForStage = (role: UserRole, stage: MacroStage, subStatus: SubStatus): boolean => {
  if (role === 'admin') return true;
  
  switch(stage) {
    case MacroStage.PRE_ENGAGEMENT:
      return role === 'bd';
    case MacroStage.COMPLIANCE:
      return role === 'accounts';
    case MacroStage.EXECUTION:
    case MacroStage.REPORT_LIFECYCLE:
      return role === 'engineer';
    case MacroStage.TECHNICAL_REVIEW:
      if (subStatus === SubStatus.DIRECTOR_REVIEW) return role === 'director';
      return role === 'chief';
    case MacroStage.FINANCIAL_DISPATCH:
      return role === 'accounts';
    case MacroStage.POST_DELIVERY:
      if (subStatus === SubStatus.PRINT_OK_PENDING) return role === 'bd';
      return ['engineer', 'chief'].includes(role);
    case MacroStage.TERMINAL:
      return ['admin', 'accounts'].includes(role);
    default:
      return false;
  }
}

export default function AssignmentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [mounted, setMounted] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [assignment, setAssignment] = useState<any>(mockAssignments.find(a => a.id === params.id) || mockAssignments[0])
  
  const [currentMacroStage, setCurrentMacroStage] = useState<MacroStage>(assignment.macroStage)
  const [subStatus, setSubStatus] = useState<SubStatus>(assignment.subStatus)
  const [isLocked, setIsLocked] = useState(assignment.isLocked)
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(assignment.paymentStatus || 'Pending')
  
  // Action Workspace States
  const [isApproving, setIsApproving] = useState(false)
  const [isEscalating, setIsEscalating] = useState(false)
  const [isSendingToClient, setIsSendingToClient] = useState(false)
  const [isDispatching, setIsDispatching] = useState(false)
  const [isDispatchDialogOpen, setIsDispatchDialogOpen] = useState(false)
  const [isAddendumStarting, setIsAddendumStarting] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)
  const [dispatchMode, setDispatchMode] = useState("Portal")
  const [recipientDetails, setRecipientDetails] = useState(assignment.clientName)
  const [directorResolution, setDirectorResolution] = useState("")
  const [opeExpenses, setOpeExpenses] = useState(0)
  const [chiefChecklist, setChiefChecklist] = useState({
    methodology: false,
    comparables: false,
    calculations: false,
    disclosures: false
  })

  // Document Vault Simulation
  const [vaultItems, setVaultItems] = useState<VaultItem[]>([
    { id: 'v1', name: 'Ownership Title Deed', category: 'Ownership', status: 'VERIFIED', isMandatory: true },
    { id: 'v2', name: 'Latest Property Tax Receipt', category: 'Compliance', status: 'UPLOADED', isMandatory: true },
    { id: 'v3', name: 'Sanctioned Building Plan', category: 'Technical', status: 'PENDING', isMandatory: true },
    { id: 'v4', name: '7/12 Extract / RTC', category: 'Ownership', status: 'VERIFIED', isMandatory: false },
  ])

  useEffect(() => {
    setMounted(true)
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
  }, [])

  const userRole = currentUser?.role as UserRole;
  const isAuthorizedForCurrentStage = isRoleAuthorizedForStage(userRole, currentMacroStage, subStatus);

  // Financial Calculations
  const profFee = assignment.estimatedFee || 0;
  const subTotal = profFee + opeExpenses;
  const cgst = subTotal * 0.09;
  const sgst = subTotal * 0.09;
  const grandTotal = subTotal + cgst + sgst;

  const handleAdvanceStage = (targetStage?: MacroStage) => {
    if (targetStage) {
      setCurrentMacroStage(targetStage)
      return
    }

    const currentIndex = stages.indexOf(currentMacroStage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1] as MacroStage;
      setCurrentMacroStage(nextStage)
    }
  }

  const handleTriggerAddendum = () => {
    if (userRole !== 'engineer' && userRole !== 'admin') return;
    
    setIsAddendumStarting(true);
    setTimeout(() => {
      const reopenData = prepareReopen(assignment);
      setAssignment({ ...assignment, ...reopenData });
      setCurrentMacroStage(MacroStage.REPORT_LIFECYCLE);
      setSubStatus(SubStatus.ADDENDUM_IN_PROGRESS);
      setIsLocked(false);
      setIsAddendumStarting(false);
      
      toast({
        title: "Addendum Workflow Initiated",
        description: `Version ${reopenData.versionNumber}.0 created. Report is now unlocked for technical amendments.`,
      });
      router.push(`/assignments/${assignment.id}/report`);
    }, 1500);
  }

  const handleConfirmFinalPayment = () => {
    if (userRole !== 'accounts' && userRole !== 'admin') return
    setPaymentStatus('Received')
    setSubStatus(SubStatus.CLOSED)
    toast({
      title: "Final Payment Received",
      description: "Assignment has been reconciled and marked as CLOSED.",
    })
  }

  const handleExecuteArchival = () => {
    if (userRole !== 'admin') {
      toast({ variant: "destructive", title: "Admin Action Required", description: "Only the Firm Admin can trigger the final archival protocol." })
      return
    }
    setIsArchiving(true)
    setTimeout(() => {
      setIsArchiving(false)
      setSubStatus(SubStatus.ARCHIVED)
      handleAdvanceStage(MacroStage.TERMINAL)
      toast({
        title: "Assignment Archived",
        description: "All records have been cryptographically sealed and moved to permanent storage.",
      })
    }, 2000)
  }

  const handleEscalateToDirector = () => {
    if (userRole !== 'chief' && userRole !== 'admin') return
    setIsEscalating(true)
    setTimeout(() => {
      setSubStatus(SubStatus.DIRECTOR_REVIEW)
      setIsEscalating(false)
      toast({
        title: "Escalated to Director",
        description: "Case flagged for high-value discussion or methodology complexity."
      })
    }, 1000)
  }

  const handleResolveEscalation = () => {
    if (userRole !== 'director' && userRole !== 'admin') return
    if (!directorResolution) {
      toast({ variant: "destructive", title: "Documentation Required", description: "Please document the resolution before approving." })
      return
    }
    toast({ title: "Resolution Logged", description: "Technical discussion resolved. Moving to client sharing." })
    setSubStatus(SubStatus.PRINT_OK_PENDING)
    handleAdvanceStage(MacroStage.POST_DELIVERY)
  }

  const handleSendToClient = () => {
    if (userRole !== 'bd' && userRole !== 'admin') return
    setIsSendingToClient(true)
    setTimeout(() => {
      setIsSendingToClient(false)
      toast({
        title: "Draft Shared with Client",
        description: "Secure link sent to client for technical review and Print-OK."
      })
      setSubStatus(SubStatus.PRINT_OK_PENDING)
    }, 1500)
  }

  const handleDispatchAndBill = () => {
    if (userRole !== 'accounts' && userRole !== 'admin') return
    setIsDispatching(true)
    setTimeout(() => {
      setIsDispatching(false)
      setIsDispatchDialogOpen(false)
      setSubStatus(SubStatus.DISPATCHED)
      toast({
        title: "Dispatched & Billed",
        description: `GST Tax Invoice generated. Final Clean Report sent to ${recipientDetails} via ${dispatchMode}.`,
      })
      handleAdvanceStage(MacroStage.TERMINAL)
    }, 2000)
  }

  const handleApproveDraft = () => {
    if (userRole !== 'chief' && userRole !== 'admin') return

    if (!chiefChecklist.methodology || !chiefChecklist.calculations) {
      toast({
        variant: "destructive",
        title: "Incomplete Review",
        description: "Please verify all critical checklist items before internal sign-off."
      })
      return
    }

    setIsApproving(true)
    setTimeout(() => {
      setIsApproving(false)
      toast({
        title: "Internal Approval Complete",
        description: "Draft ready for BD to share with the client."
      })
      setSubStatus(SubStatus.PRINT_OK_PENDING)
      handleAdvanceStage(MacroStage.POST_DELIVERY)
    }, 1500)
  }

  if (!mounted) return null

  const teamMembers = [
    { role: 'BD', name: 'Amit Gupta', id: assignment.assignees.bdId },
    { role: 'Engineer', name: 'Rajesh Kumar', id: assignment.assignees.engineerId },
    { role: 'Chief', name: 'Dr. Mehta', id: assignment.assignees.chiefId },
    { role: 'Accounts', name: 'Priya Verma', id: assignment.assignees.accountsId },
  ].filter(m => !!m.id);

  const reviewQueueData = [
    { id: 1, task: "Market Approach Verification", reviewer: "Chief Engineer", status: "VERIFIED", timestamp: "2 hours ago", icon: UserCheck },
    { id: 2, task: "Aadhaar e-Sign Readiness", reviewer: "System AI Auditor", status: "PENDING", timestamp: "Ongoing", icon: Bot },
    { id: 3, task: "Site Photo Geo-Tagging Integrity", reviewer: "Chief Engineer", status: "VERIFIED", timestamp: "5 hours ago", icon: Camera },
    { id: 4, task: "Comparable Sales Survey Validation", reviewer: "Peer Analyst", status: "REJECTED", timestamp: "1 day ago", icon: ShieldAlert },
  ]

  const isArchived = subStatus === SubStatus.ARCHIVED;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest">
                JOB ID: {assignment.jobNumber}
              </span>
              <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest">{assignment.assetType} • V{assignment.versionNumber}.0</span>
              {isLocked && <Badge className="bg-slate-900 text-white gap-1 ml-2 px-3 py-1"><Lock className="w-3 h-3" /> Report Locked</Badge>}
              {isArchived && <Badge className="bg-blue-600 text-white gap-1 ml-2 px-3 py-1"><Archive className="w-3 h-3" /> Permanent Archive</Badge>}
            </div>
            <h1 className="text-3xl font-bold font-headline text-foreground">{assignment.title}</h1>
            <p className="text-muted-foreground font-medium">Client: {assignment.clientName}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2" onClick={() => router.push('/audit')}>
              <History className="w-4 h-4" /> Integrity Log
            </Button>
            <Button 
              className="gap-2 bg-accent text-white font-bold h-10 px-6 shadow-lg shadow-accent/20"
              onClick={() => router.push(`/client-portal/${assignment.id}`)}
              disabled={isArchived}
            >
              <Eye className="w-4 h-4" /> Preview Client Portal
            </Button>
          </div>
        </header>

        {/* Workflow Stepper */}
        <div className="relative mb-8 overflow-x-auto pb-4 bg-card p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between min-w-[1000px] px-2">
            {stages.map((stage, idx) => {
              const currentIdx = stages.indexOf(currentMacroStage);
              const isPast = idx < currentIdx
              const isCurrent = idx === currentIdx
              return (
                <div key={stage} className="flex flex-col items-center flex-1 relative group">
                  {idx < stages.length - 1 && (
                    <div className={cn(
                      "absolute top-3 left-1/2 w-full h-0.5 z-0 transition-colors",
                      idx < currentIdx ? "bg-primary" : "bg-border"
                    )} />
                  )}
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center z-10 border-2 transition-all duration-300 text-[10px] font-bold",
                    isPast ? "bg-primary border-primary text-primary-foreground" :
                    isCurrent ? "bg-card border-primary text-primary shadow-md scale-110" :
                    "bg-card border-border text-muted-foreground",
                    userRole === 'admin' && !isArchived ? "cursor-pointer hover:scale-110" : "cursor-default"
                  )} onClick={() => {
                    if (userRole === 'admin' && !isArchived) setCurrentMacroStage(stage as MacroStage)
                  }}>
                    {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <span className={cn(
                    "mt-3 text-[8px] font-bold text-center px-1 uppercase tracking-tighter transition-colors max-w-[80px]",
                    isCurrent ? "text-primary" : "text-muted-foreground"
                  )}>
                    {stageLabels[stage as MacroStage]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Action Workspace */}
        <div className="mb-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Action Workspace: {stageLabels[currentMacroStage]} ({StatusDisplayLabels[subStatus]})
              </h3>
            </div>
          </div>

          {isArchived && (
            <div className="bg-blue-50 border-l-4 border-blue-600 p-6 mb-6 flex items-center gap-4 rounded-r-xl">
              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-200">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-bold text-blue-900 uppercase tracking-tight text-sm">Permanent Archival Complete</h4>
                <p className="text-xs text-blue-700 font-medium">
                  This assignment has been fully reconciled, billed, and closed. All professional documents and communications are now sealed for long-term regulatory audit (IBBI/RICS).
                </p>
              </div>
            </div>
          )}

          {!isArchived && isLocked && currentMacroStage !== MacroStage.FINANCIAL_DISPATCH && currentMacroStage !== MacroStage.TERMINAL && (
            <div className="bg-slate-100 border-l-4 border-slate-900 p-4 mb-6 flex items-center gap-3">
              <Lock className="w-5 h-5 text-slate-900" />
              <p className="text-xs text-slate-700 font-medium">
                <strong>Technical Lock Active:</strong> Client Print-OK has been received. This report is locked for further technical amendments to preserve audit integrity.
              </p>
            </div>
          )}

          {!isArchived && !isAuthorizedForCurrentStage && (
            <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <p className="text-xs text-amber-800 font-medium">
                Interaction restricted. This step requires action from the <strong>{
                  currentMacroStage === MacroStage.TECHNICAL_REVIEW ? (subStatus === SubStatus.DIRECTOR_REVIEW ? 'Director' : 'Chief Engineer') :
                  currentMacroStage === MacroStage.POST_DELIVERY ? 'BD Team / Client' : 
                  currentMacroStage === MacroStage.FINANCIAL_DISPATCH ? 'Accounts Team' :
                  currentMacroStage === MacroStage.COMPLIANCE ? 'Accounts Team' : 
                  currentMacroStage === MacroStage.TERMINAL ? 'Accounts / Admin' : 'Assigned Engineer'
                }</strong>.
              </p>
            </div>
          )}

          {/* STAGE: COMPLIANCE */}
          {!isArchived && currentMacroStage === MacroStage.COMPLIANCE && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm bg-blue-50 border-l-4 border-l-blue-500">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-900">Financial Clearance</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded border">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Advance Receipt</p>
                      <p className="text-xs font-bold">{assignment.advancePaid ? "PAID & VERIFIED" : "PENDING RECEIPT"}</p>
                    </div>
                    {assignment.advancePaid ? <CheckCircle2 className="text-green-600 w-5 h-5" /> : <Clock className="text-amber-500 w-5 h-5" />}
                  </div>
                  <Button 
                    className="w-full bg-blue-600 text-white font-bold h-10 uppercase text-[10px]"
                    disabled={userRole !== 'accounts' && userRole !== 'admin' || assignment.advancePaid}
                    onClick={() => toast({ title: "Receipt Logged", description: "Advance receipt confirmed by Accounts." })}
                  >
                    Confirm Advance Receipt
                  </Button>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white dark:bg-slate-900 border border-border">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Mandatory Documents</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {vaultItems.filter(v => v.isMandatory).map(doc => (
                      <div key={doc.id} className="flex items-center justify-between text-xs py-2 border-b last:border-0">
                        <span>{doc.name}</span>
                        <Badge variant="outline" className={cn(
                          "text-[8px] font-bold uppercase",
                          doc.status === 'VERIFIED' ? "text-green-600 border-green-200 bg-green-50 dark:bg-green-950" : "text-amber-600"
                        )}>{doc.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STAGE: EXECUTION */}
          {!isArchived && currentMacroStage === MacroStage.EXECUTION && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm bg-primary/5 border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Camera className="w-5 h-5 text-primary" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary">Field Operations</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Schedule and conduct the site visit. Mandatory geo-tagged photos and physical condition assessment are required for technical integrity.
                  </p>
                  <Button 
                    className="w-full bg-primary text-primary-foreground font-bold h-11 shadow-lg shadow-primary/20"
                    onClick={() => router.push(`/assignments/${assignment.id}/site-visit`)}
                    disabled={userRole !== 'engineer' && userRole !== 'admin'}
                  >
                    Launch Field SOP Mode
                  </Button>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white dark:bg-slate-900 border border-border">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Collection Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium">Site Data:</span>
                    <Badge variant="outline" className="text-[10px]">{assignment.siteVisit ? "Captured" : "Pending"}</Badge>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium">Client Documents:</span>
                    <span className="font-bold text-blue-600">{vaultItems.filter(v => v.status === 'VERIFIED').length} / {vaultItems.length} Verified</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STAGE: REPORT_LIFECYCLE */}
          {!isArchived && currentMacroStage === MacroStage.REPORT_LIFECYCLE && (
            <Card className="border-none shadow-sm bg-indigo-50 dark:bg-indigo-950 border-l-4 border-l-indigo-600">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bot className="w-5 h-5 text-indigo-600" />
                  <div>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-indigo-900 dark:text-indigo-100">Technical Report Workspace</CardTitle>
                    <CardDescription className="text-[10px] text-indigo-700 dark:text-indigo-300">Multi-approach reconciliation and narrative drafting phase.</CardDescription>
                  </div>
                </div>
                <Button 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase text-[10px] px-8"
                  onClick={() => router.push(`/assignments/${assignment.id}/report`)}
                  disabled={userRole !== 'engineer' && userRole !== 'admin'}
                >
                  Enter Technical Workspace <ArrowRight className="ml-2 w-3 h-3" />
                </Button>
              </CardHeader>
            </Card>
          )}

          {/* STAGE: TECHNICAL_REVIEW */}
          {!isArchived && currentMacroStage === MacroStage.TECHNICAL_REVIEW && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm bg-primary/10 border-l-4 border-l-primary">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest">Technical Verification</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 p-3 bg-white dark:bg-slate-900 rounded border">
                      <Checkbox 
                        id="meth" 
                        disabled={!isAuthorizedForCurrentStage || subStatus === SubStatus.DIRECTOR_REVIEW || isLocked}
                        checked={chiefChecklist.methodology} 
                        onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, methodology: !!c})} 
                      />
                      <label htmlFor="meth" className="text-[10px] font-bold uppercase cursor-pointer">Methodology Verified</label>
                    </div>
                    <div className="flex items-center space-x-2 p-3 bg-white dark:bg-slate-900 rounded border">
                      <Checkbox 
                        id="calc" 
                        disabled={!isAuthorizedForCurrentStage || subStatus === SubStatus.DIRECTOR_REVIEW || isLocked}
                        checked={chiefChecklist.calculations} 
                        onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, calculations: !!c})} 
                      />
                      <label htmlFor="calc" className="text-[10px] font-bold uppercase cursor-pointer">Math Correctness</label>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      className="bg-green-600 hover:bg-green-700 text-white font-bold uppercase text-[10px]" 
                      onClick={handleApproveDraft} 
                      disabled={isApproving || !isAuthorizedForCurrentStage || subStatus === SubStatus.DIRECTOR_REVIEW || isLocked}
                    >
                      {isApproving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileCheck className="w-4 h-4 mr-2" />}
                      Internal Approval
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-primary text-primary hover:bg-primary/10 font-bold uppercase text-[10px]" 
                      onClick={handleEscalateToDirector}
                      disabled={isEscalating || !isAuthorizedForCurrentStage || subStatus === SubStatus.DIRECTOR_REVIEW || isLocked}
                    >
                      {isEscalating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Scale className="w-4 h-4 mr-2" />}
                      Escalate to Director
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {subStatus === SubStatus.DIRECTOR_REVIEW && (
                <Card className="border-none shadow-sm bg-indigo-50 dark:bg-indigo-950 border-l-4 border-l-indigo-600 animate-in fade-in slide-in-from-right-4">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <UserCheck className="w-5 h-5 text-indigo-600" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-indigo-900 dark:text-indigo-100">Director Discussion Panel</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-[10px] text-indigo-700 dark:text-indigo-300 leading-relaxed font-medium">
                      Discuss methodology conflicts or high-value variances. Resolution must be documented before workflow resumption.
                    </p>
                    <Textarea 
                      placeholder="Document resolution details here..." 
                      className="text-xs min-h-[100px]"
                      value={directorResolution}
                      onChange={(e) => setDirectorResolution(e.target.value)}
                      disabled={userRole !== 'director' && userRole !== 'admin' || isLocked}
                    />
                    <Button 
                      className="w-full bg-indigo-600 text-white font-bold uppercase text-[10px]"
                      onClick={handleResolveEscalation}
                      disabled={userRole !== 'director' && userRole !== 'admin' || isLocked}
                    >
                      Confirm Resolution & Approve
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* STAGE: POST_DELIVERY */}
          {!isArchived && currentMacroStage === MacroStage.POST_DELIVERY && (
            <Card className="border-none shadow-sm bg-accent/10 border-l-4 border-l-accent">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-accent" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-accent">Client Feedback Loop</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-1 space-y-4">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      The approved draft is now with the <strong>BD Team</strong>. They are responsible for sharing it via the <strong>Client Portal</strong> and coordinating the Print-OK.
                    </p>
                    <div className="flex gap-3">
                      <Button 
                        className="bg-accent text-white font-bold uppercase text-[10px] px-6 shadow-md shadow-accent/20"
                        onClick={handleSendToClient}
                        disabled={userRole !== 'bd' && userRole !== 'admin' || isLocked}
                      >
                        Share via Portal <ExternalLink className="ml-2 w-3 h-3" />
                      </Button>
                      <Button 
                        variant="outline" 
                        className="text-[10px] font-bold uppercase border-accent text-accent hover:bg-accent/10" 
                        onClick={() => router.push(`/client-portal/${assignment.id}`)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-2" /> Preview Portal
                      </Button>
                    </div>
                  </div>
                  <div className="flex-1 p-4 bg-white dark:bg-slate-900 rounded-lg border border-accent/20">
                    <h5 className="text-[10px] font-bold uppercase text-slate-500 mb-2">Communication Status</h5>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium">Draft Shared:</span>
                        <Badge variant="outline" className="text-[10px]">{subStatus === SubStatus.PRINT_OK_PENDING ? "Yes" : "No"}</Badge>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium">Client Queries:</span>
                        <span className="font-bold text-green-600">{assignment.comments?.filter((c: any) => c.isExternal && !c.isResolved).length || 0} Open</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium">Print-OK:</span>
                        <Badge className={cn(
                          "px-3",
                          isLocked ? "bg-green-600 text-white" : "bg-slate-200 text-slate-600"
                        )}>{isLocked ? "RECEIVED" : "Pending"}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STAGE: FINANCIAL_DISPATCH */}
          {!isArchived && currentMacroStage === MacroStage.FINANCIAL_DISPATCH && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 border-none shadow-sm bg-blue-50 dark:bg-blue-950 border-l-4 border-l-blue-600">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <IndianRupee className="w-5 h-5 text-blue-600" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-900 dark:text-blue-100">Final Billing & GST Compliance</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-bold uppercase text-muted-foreground">Professional Fee (Agreed)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs font-bold">₹</span>
                        <Input disabled value={profFee.toLocaleString()} className="pl-7 font-mono font-bold" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-bold uppercase text-muted-foreground">Out of Pocket Expenses (OPE)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs font-bold">₹</span>
                        <Input 
                          type="number" 
                          value={opeExpenses} 
                          onChange={(e) => setOpeExpenses(Number(e.target.value))}
                          placeholder="Travel, printing, etc." 
                          className="pl-7 font-mono" 
                          disabled={userRole !== 'accounts' && userRole !== 'admin'}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-blue-200 dark:border-blue-800 space-y-3">
                    <div className="flex justify-between items-center text-xs font-medium">
                      <span className="text-muted-foreground">Taxable Subtotal</span>
                      <span>₹{subTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">CGST (9%)</span>
                      <span className="font-mono">₹{cgst.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">SGST (9%)</span>
                      <span className="font-mono">₹{sgst.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between items-center">
                      <span className="text-sm font-bold uppercase text-blue-900 dark:text-blue-100">Grand Total (Inclusive of Tax)</span>
                      <span className="text-xl font-bold text-blue-600 font-mono">₹{grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-slate-900 text-white">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-primary" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest">Final Dispatch Protocol</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-[10px] text-slate-400 leading-relaxed italic">
                    "Final Tax Invoice will be generated and dispatched alongside the signed digital report. This action will lock the financial record."
                  </p>
                  
                  <Dialog open={isDispatchDialogOpen} onOpenChange={setIsDispatchDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        className="w-full bg-primary text-black font-bold uppercase text-xs h-12 shadow-lg shadow-primary/20"
                        disabled={isDispatching || (userRole !== 'accounts' && userRole !== 'admin')}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Finalize & Dispatch
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Dispatch Finalization</DialogTitle>
                        <DialogDescription>
                          Select the delivery mode for the final report and tax invoice.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <Label>Dispatch Mode</Label>
                          <Select value={dispatchMode} onValueChange={setDispatchMode}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Portal">Client Portal (Instant)</SelectItem>
                              <SelectItem value="Email">Secure Email</SelectItem>
                              <SelectItem value="Courier">Physical Courier</SelectItem>
                              <SelectItem value="HandDelivery">Hand Delivery</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Recipient Details</Label>
                          <Input value={recipientDetails} onChange={(e) => setRecipientDetails(e.target.value)} placeholder="Name of recipient..." />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDispatchDialogOpen(false)}>Cancel</Button>
                        <Button className="bg-primary text-black" onClick={handleDispatchAndBill} disabled={isDispatching}>
                          {isDispatching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <PackageCheck className="w-4 h-4 mr-2" />}
                          Confirm Dispatch
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  
                  <p className="text-[9px] text-center text-slate-500 uppercase font-bold tracking-tighter">
                    This action is logged in the immutable audit trail.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STAGE: TERMINAL / POST-DISPATCH */}
          {currentMacroStage === MacroStage.TERMINAL && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {!isArchived && (
                <>
                  <Card className="border-none shadow-sm bg-slate-50 dark:bg-slate-900 border-l-4 border-l-slate-900 dark:border-l-slate-100">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <LifeBuoy className="w-5 h-5 text-slate-900 dark:text-slate-100" />
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-slate-100">Post-Dispatch Support</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                        Technical queries from clients, banks, or regulatory bodies (NCLT) are tracked here. 
                        Standard response SLA is **48 Business Hours**.
                      </p>
                      <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-950 rounded border">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Active Tickets</p>
                          <p className="text-sm font-bold">{assignment.comments?.filter((c: any) => !c.isResolved).length || 0} Open Query</p>
                        </div>
                        <Badge variant="outline" className="text-[8px] border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950">SLA ACTIVE</Badge>
                      </div>
                      <Button 
                        variant="outline"
                        className="w-full border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 font-bold h-11 uppercase text-[10px] gap-2"
                        onClick={handleTriggerAddendum}
                        disabled={isAddendumStarting || !['engineer', 'admin'].includes(userRole)}
                      >
                        {isAddendumStarting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                        Trigger Addendum Workflow
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="border-none shadow-sm bg-green-50 dark:bg-green-950 border-l-4 border-l-green-600">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IndianRupee className="w-5 h-5 text-green-600" />
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-green-900 dark:text-green-100">Final Settlement & Archival</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-green-200 dark:border-green-800 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold uppercase text-muted-foreground">Payment Status</span>
                          <Badge className={cn(
                            "px-3 py-1 font-bold",
                            paymentStatus === 'Received' ? "bg-green-600" : "bg-amber-500"
                          )}>{paymentStatus.toUpperCase()}</Badge>
                        </div>
                        {paymentStatus !== 'Received' ? (
                          <Button 
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold h-10 uppercase text-[10px]"
                            disabled={userRole !== 'accounts' && userRole !== 'admin'}
                            onClick={handleConfirmFinalPayment}
                          >
                            Confirm Payment Receipt
                          </Button>
                        ) : (
                          <div className="pt-2">
                            <p className="text-[10px] text-green-700 dark:text-green-300 font-medium leading-relaxed mb-4">
                              Financial reconciliation complete. All professional fees and taxes have been cleared.
                            </p>
                            <Button 
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 uppercase text-[10px] gap-2 shadow-lg shadow-blue-200"
                              onClick={handleExecuteArchival}
                              disabled={isArchiving || userRole !== 'admin'}
                            >
                              {isArchiving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
                              Execute Archival Protocol
                            </Button>
                            <p className="text-[8px] text-center text-blue-400 uppercase font-bold tracking-tighter mt-2">
                              Seals Record • Logged in Cryptographic Audit
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          )}
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted/50 border shadow-sm w-fit justify-start h-auto p-1.5 gap-2 rounded-xl">
            <TabsTrigger value="overview" className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-[10px] font-bold uppercase tracking-widest">Overview</TabsTrigger>
            <TabsTrigger value="vault" className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-[10px] font-bold uppercase tracking-widest">Document Vault</TabsTrigger>
            <TabsTrigger value="review" className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-[10px] font-bold uppercase tracking-widest">Review Queue</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 border shadow-sm">
                  <CardHeader><CardTitle className="text-lg font-headline">Integrity Anchor Log</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {subStatus === SubStatus.DISPATCHED || subStatus === SubStatus.CLOSED || isArchived ? (
                      <div className="p-6 rounded-xl bg-green-50 dark:bg-green-950 text-green-900 dark:text-green-100 space-y-4 border border-green-200 dark:border-green-800">
                        <div className="flex items-center gap-3">
                          <PackageCheck className="w-6 h-6 text-green-600" />
                          <h4 className="font-bold uppercase tracking-widest text-sm">Official Dispatch Logged</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-[10px] font-medium uppercase text-green-700 dark:text-green-300">
                          <div><span className="opacity-60">Mode:</span> {dispatchMode}</div>
                          <div><span className="opacity-60">Recipient:</span> {recipientDetails}</div>
                          <div><span className="opacity-60">Status:</span> {subStatus.toUpperCase()}</div>
                          <div><span className="opacity-60">Date:</span> {new Date().toLocaleDateString()}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-6 rounded-xl bg-muted text-foreground space-y-4 border border-primary/10">
                        <div className="flex items-center gap-3">
                          {isLocked ? <ShieldCheck className="w-6 h-6 text-green-600" /> : <Bot className="w-6 h-6 text-primary" />}
                          <h4 className="font-bold uppercase tracking-widest text-sm">
                            {isLocked ? "Factual Integrity Anchor" : "System Compliance Engine"}
                          </h4>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">
                          {isLocked 
                            ? "\"The client has submitted final approval (Print-OK). The report is now legally anchored and cannot be amended. Proceed to final billing and dispatch.\""
                            : `"The report is currently in ${StatusDisplayLabels[subStatus]}. Internal verification in progress."`
                          }
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card className="border shadow-sm">
                   <CardHeader><CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Resource Team</CardTitle></CardHeader>
                   <CardContent className="space-y-4">
                      {teamMembers.map(member => (
                        <div key={member.id + member.role} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold">{member.name[0]}</div>
                            <div><p className="text-xs font-bold">{member.name}</p><p className="text-[10px] text-muted-foreground uppercase tracking-tight">{member.role}</p></div>
                          </div>
                        </div>
                      ))}
                   </CardContent>
                </Card>
             </div>
          </TabsContent>

          <TabsContent value="vault">
            <Card className="border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle className="text-lg font-headline">Compliance Repository</CardTitle><CardDescription>Immutable document storage with cryptographic verification.</CardDescription></div>
                <Button 
                  disabled={!['engineer', 'admin', 'accounts'].includes(userRole) || isLocked || isArchived}
                  className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest gap-2"
                >
                  <Upload className="w-3 h-3" /> Batch Upload
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vaultItems.map(item => (
                    <div key={item.id} className="p-4 rounded-lg border border-border bg-card flex items-center justify-between group hover:bg-muted transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-background flex items-center justify-center border text-muted-foreground"><FileText className="w-5 h-5" /></div>
                        <div>
                          <p className="text-sm font-bold">{item.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{item.category}</span>
                            <Badge variant="outline" className="text-[8px] uppercase border-blue-200 text-blue-600">{item.status}</Badge>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        disabled={!['engineer', 'admin', 'accounts'].includes(userRole) || isLocked || isArchived}
                        className="text-muted-foreground group-hover:text-primary"
                      >
                        <Upload className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="review">
            <Card className="border shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg font-headline">Internal Quality & Compliance Log</CardTitle>
                    <CardDescription>Track verification milestones and technical sign-offs for this assignment.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviewQueueData.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center border",
                          item.status === 'VERIFIED' ? "bg-green-50 border-green-200 text-green-600" : 
                          item.status === 'REJECTED' ? "bg-red-50 border-red-200 text-red-600" : 
                          "bg-amber-50 border-amber-200 text-amber-600"
                        )}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{item.task}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">{item.reviewer}</span>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {item.timestamp}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Badge className={cn(
                        "text-[10px] font-bold uppercase tracking-wider px-3 py-1",
                        item.status === 'VERIFIED' ? "bg-green-100 text-green-700 border-green-200" :
                        item.status === 'REJECTED' ? "bg-red-100 text-red-700 border-red-200" :
                        "bg-amber-100 text-amber-700 border-amber-200"
                      )} variant="outline">
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 p-6 bg-primary/5 rounded-xl border border-primary/10 flex gap-4">
                  <Bot className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <h5 className="text-sm font-bold uppercase text-primary tracking-tight">AI Compliance Insight</h5>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                      "The current technical narrative aligns 94% with standard IBBI disclosure requirements. One peer-review rejection noted regarding comparable sales survey; please verify current land rate index vs site visit observations."
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
