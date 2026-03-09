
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
  Zap,
  History,
  FileCheck,
  Camera,
  AlertCircle,
  ArrowLeft,
  Loader2
} from "lucide-react"
import { mockAssignments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { MacroStage, StatusDisplayLabels } from "@/app/lib/types"

const stages = Object.values(MacroStage);

const stageLabels: Record<MacroStage, string> = {
  [MacroStage.PRE_ENGAGEMENT]: 'Pre-Engagement',
  [MacroStage.COMPLIANCE]: 'Compliance',
  [MacroStage.EXECUTION]: 'Execution',
  [MacroStage.REPORT_LIFECYCLE]: 'Reporting',
  [MacroStage.FINANCIAL_DISPATCH]: 'Financial',
  [MacroStage.POST_DELIVERY]: 'Post-Delivery',
  [MacroStage.TERMINAL]: 'Closed'
}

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
  const [currentMacroStage, setCurrentMacroStage] = useState<MacroStage>(assignment.macroStage)
  
  // Header Actions States
  const [isSigningOff, setIsSigningOff] = useState(false)

  // Compliance Workspace States
  const [isCheckingKyc, setIsCheckingKyc] = useState(false)
  const [isConfirmingAdvance, setIsConfirmingAdvance] = useState(false)

  // Financial Dispatch States
  const [isLoggingDispatch, setIsLoggingDispatch] = useState(false)
  const [isRaisingInvoice, setIsRaisingInvoice] = useState(false)
  const [dispatchRecipient, setDispatchRecipient] = useState("")
  const [dispatchMode, setDispatchMode] = useState("portal")
  const [outOfPocketExpenses, setOutOfPocketExpenses] = useState("")

  // Review Queue States
  const [chiefChecklist, setChiefChecklist] = useState({
    methodology: false,
    comparables: false,
    calculations: false,
    disclosures: false
  })
  const [escalationReason, setEscalationReason] = useState("")
  const [isEscalationChecked, setIsEscalationChecked] = useState(false)
  const [isApproving, setIsApproving] = useState(false)
  const [isSendingBack, setIsSendingBack] = useState(false)
  const [isEscalating, setIsEscalating] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleAdvanceStage = () => {
    const currentIndex = stages.indexOf(currentMacroStage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1] as MacroStage;
      setCurrentMacroStage(nextStage)
      toast({ title: "Workflow Advanced", description: `Moved to ${stageLabels[nextStage]}` })
    }
  }

  const handleCheckKyc = () => {
    setIsCheckingKyc(true)
    // Simulate regulatory verification check
    setTimeout(() => {
      setIsCheckingKyc(false)
      toast({ 
        title: "KYC Verified", 
        description: `Identity & background verification cleared for ${assignment.clientName}.` 
      })
    }, 1500)
  }

  const handleConfirmAdvance = () => {
    setIsConfirmingAdvance(true)
    // Simulate payment gateway/ledger confirmation
    setTimeout(() => {
      setIsConfirmingAdvance(false)
      toast({ 
        title: "Advance Confirmed", 
        description: "Advance professional fee receipt has been logged. Compliance clearance complete." 
      })
    }, 1200)
  }

  const handleLogDispatch = () => {
    if (!dispatchRecipient.trim()) {
      toast({ 
        variant: "destructive",
        title: "Recipient Required", 
        description: "Please enter the recipient name for the dispatch record." 
      })
      return
    }

    setIsLoggingDispatch(true)
    setTimeout(() => {
      setIsLoggingDispatch(false)
      toast({ 
        title: "Dispatch Logged", 
        description: `Assignment dispatched to ${dispatchRecipient} via ${dispatchMode}. Record anchored.` 
      })
      handleAdvanceStage()
    }, 1500)
  }

  const handleRaiseInvoice = () => {
    if (!outOfPocketExpenses.trim()) {
      toast({ 
        variant: "destructive",
        title: "Expenses Entry Required", 
        description: "Please specify out-of-pocket expenses (enter 0 if none) to raise the invoice." 
      })
      return
    }

    setIsRaisingInvoice(true)
    setTimeout(() => {
      setIsRaisingInvoice(false)
      toast({ 
        title: "Invoice Raised", 
        description: "GST-compliant Tax Invoice has been generated and sent to the client." 
      })
    }, 1200)
  }

  const handleApproveDraft = () => {
    const allChecked = Object.values(chiefChecklist).every(val => val)
    if (!allChecked) {
      toast({
        variant: "destructive",
        title: "Incomplete Review",
        description: "Please verify all checklist items before technical sign-off."
      })
      return
    }

    setIsApproving(true)
    setTimeout(() => {
      setIsApproving(false)
      toast({
        title: "Draft Approved",
        description: "Technical sign-off complete. Moving to final audit stage."
      })
      handleAdvanceStage()
    }, 1500)
  }

  const handleSendBack = () => {
    setIsSendingBack(true)
    setTimeout(() => {
      setIsSendingBack(false)
      toast({
        title: "Sent Back",
        description: "Assignment returned to Engineer for mandatory revisions."
      })
    }, 1200)
  }

  const handleInitiateDirectorReview = () => {
    if (!escalationReason.trim()) {
      toast({
        variant: "destructive",
        title: "Reason Required",
        description: "Please provide a professional justification for Director escalation."
      })
      return
    }

    setIsEscalating(true)
    setTimeout(() => {
      setIsEscalating(false)
      toast({
        title: "Escalation Successful",
        description: "Assignment has been added to the Director's high-priority review queue."
      })
      setEscalationReason("")
      setIsEscalationChecked(false)
    }, 1500)
  }

  const handleViewIntegrityLog = () => {
    router.push('/audit')
  }

  const handleFinalSignOff = () => {
    setIsSigningOff(true)
    // Simulate digital signature and cryptographic anchoring
    setTimeout(() => {
      setIsSigningOff(false)
      toast({
        title: "Technical Sign-off Complete",
        description: "Assignment has been cryptographically signed and archived."
      })
      setCurrentMacroStage(MacroStage.TERMINAL)
    }, 2000)
  }

  if (!mounted) return null

  // Derived team members for display from new assignee structure
  const teamMembers = [
    { role: 'BD', name: 'Amit Gupta', id: assignment.assignees.bdId },
    { role: 'Engineer', name: 'Rajesh Kumar', id: assignment.assignees.engineerId },
    { role: 'Chief', name: 'Dr. Mehta', id: assignment.assignees.chiefId },
    { role: 'Accounts', name: 'Priya Verma', id: assignment.assignees.accountsId },
  ].filter(m => !!m.id);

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
              <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest">{assignment.assetType} • V{assignment.versionNumber}</span>
            </div>
            <h1 className="text-3xl font-bold font-headline text-foreground">{assignment.title}</h1>
            <p className="text-muted-foreground font-medium">Client: {assignment.clientName}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2" onClick={handleViewIntegrityLog}>
              <History className="w-4 h-4" /> Integrity Log
            </Button>
            <Button 
              className="gap-2 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-xs h-10 px-6 shadow-lg shadow-primary/20"
              onClick={handleFinalSignOff}
              disabled={isSigningOff || currentMacroStage === MacroStage.TERMINAL}
            >
              {isSigningOff ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
              {currentMacroStage === MacroStage.TERMINAL ? "Job Closed" : "Final Sign-off"}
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
                    "w-6 h-6 rounded-full flex items-center justify-center z-10 border-2 transition-all duration-300 text-[10px] font-bold cursor-pointer hover:scale-110",
                    isPast ? "bg-primary border-primary text-primary-foreground" :
                    isCurrent ? "bg-card border-primary text-primary shadow-md scale-110" :
                    "bg-card border-border text-muted-foreground"
                  )} onClick={() => setCurrentMacroStage(stage as MacroStage)}>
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

        {/* Stage-Aware Actions Panel */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Action Workspace: {stageLabels[currentMacroStage]}
              </h3>
            </div>
            {stages.indexOf(currentMacroStage) < stages.length - 1 && (
              <Button variant="ghost" size="sm" className="text-[10px] font-bold uppercase text-primary" onClick={handleAdvanceStage}>
                Advance Workflow <Zap className="w-3 h-3 ml-1 fill-primary" />
              </Button>
            )}
          </div>

          {currentMacroStage === MacroStage.COMPLIANCE && (
            <Card className="border-none shadow-sm bg-blue-500/10 border-l-4 border-l-blue-500">
              <CardContent className="p-6 flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-blue-500">Compliance & KYC Clearance</p>
                  <p className="text-xs text-muted-foreground">Verify mandatory documents and confirm advance receipt to initiate assignment.</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-[10px] font-bold uppercase border-blue-500/20 gap-2"
                    onClick={handleCheckKyc}
                    disabled={isCheckingKyc}
                  >
                    {isCheckingKyc ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    Check KYC Status
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 text-white text-[10px] font-bold uppercase gap-2 hover:bg-blue-700"
                    onClick={handleConfirmAdvance}
                    disabled={isConfirmingAdvance}
                  >
                    {isConfirmingAdvance ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    Confirm Advance
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {currentMacroStage === MacroStage.EXECUTION && (
            <Card className="border-none shadow-sm bg-indigo-500/10 border-l-4 border-l-indigo-500">
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Site Progress</Label>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Badge className="bg-green-600 text-white text-[10px]">GPS TRACKING ACTIVE</Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Lead Engineer</Label>
                  <p className="text-sm font-bold">Rajesh Kumar</p>
                </div>
                <div className="flex items-end">
                  <Link href={`/assignments/${assignment.id}/site-visit`} className="w-full">
                    <Button className="w-full h-9 bg-indigo-600 font-bold uppercase text-[10px] gap-2">
                      <Camera className="w-4 h-4" /> Open Field SOP Form
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {currentMacroStage === MacroStage.REPORT_LIFECYCLE && (
            <Card className="border-none shadow-sm bg-primary/10 border-l-4 border-l-primary">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold uppercase tracking-widest">Technical Workflow (Drafting)</CardTitle>
                <Link href={`/assignments/${assignment.id}/report`}>
                  <Button className="bg-primary text-primary-foreground font-bold uppercase text-[10px] h-8">Open Report Workspace</Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {reportPrepTasks.map(task => (
                    <div key={task} className="flex items-center gap-2 p-2 rounded bg-card border border-border text-[9px] font-bold uppercase">
                      <Checkbox disabled className="w-3 h-3 rounded-sm border-border" /> {task}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {currentMacroStage === MacroStage.FINANCIAL_DISPATCH && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="border-none shadow-sm border-l-4 border-l-primary bg-card">
                <CardHeader className="pb-3"><CardTitle className="text-xs font-bold uppercase text-primary">Dispatch Confirmation</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><Label className="text-[10px] uppercase text-muted-foreground">Mode</Label>
                      <Select value={dispatchMode} onValueChange={setDispatchMode}><SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="portal">Secure Portal</SelectItem><SelectItem value="email">Email</SelectItem><SelectItem value="courier">Courier</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase text-muted-foreground">Recipient</Label>
                      <Input 
                        className="h-8 text-xs" 
                        placeholder="Contact Name" 
                        value={dispatchRecipient}
                        onChange={(e) => setDispatchRecipient(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-muted rounded border text-[10px] font-bold uppercase">
                    <span>Watermark Enforcement</span>
                    <Switch defaultChecked />
                  </div>
                  <Button 
                    className="w-full bg-primary text-primary-foreground font-bold uppercase text-[10px] h-9 gap-2"
                    onClick={handleLogDispatch}
                    disabled={isLoggingDispatch}
                  >
                    {isLoggingDispatch ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    LOG DISPATCH & LOCK
                  </Button>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm border-l-4 border-l-blue-500 bg-card">
                <CardHeader className="pb-3"><CardTitle className="text-xs font-bold uppercase text-blue-600">Billing & Final Invoice</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded"><span className="text-xs font-bold">Outstanding</span><span className="text-lg font-bold font-mono">₹15,000</span></div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase text-muted-foreground">Out-of-pocket Expenses</Label>
                    <Input 
                      className="h-8 text-xs" 
                      placeholder="e.g. 500" 
                      type="number"
                      value={outOfPocketExpenses}
                      onChange={(e) => setOutOfPocketExpenses(e.target.value)}
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full border-blue-500/20 text-blue-600 font-bold uppercase text-[10px] h-9 gap-2"
                    onClick={handleRaiseInvoice}
                    disabled={isRaisingInvoice}
                  >
                    {isRaisingInvoice ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    RAISE FINAL TAX INVOICE
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted/50 border shadow-sm w-full justify-start h-auto p-1.5 gap-2 rounded-xl">
            <TabsTrigger 
              value="overview" 
              className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all text-[10px] font-bold uppercase tracking-widest border border-transparent data-[state=active]:border-primary/20"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="vault" 
              className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all text-[10px] font-bold uppercase tracking-widest border border-transparent data-[state=active]:border-primary/20"
            >
              Document Vault
            </TabsTrigger>
            <TabsTrigger 
              value="review" 
              className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all text-[10px] font-bold uppercase tracking-widest border border-transparent data-[state=active]:border-primary/20"
            >
              Review Queue
            </TabsTrigger>
          </TabsList>

          <TabsContent value="review">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="border-none shadow-sm border-l-4 border-l-destructive">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-destructive" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest">AI Consistency Check</CardTitle>
                    </div>
                    <Badge variant="destructive" className="text-[8px]">3 ISSUES</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-destructive/10 rounded border border-destructive/20">
                      <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-destructive">Value Mismatch Found</p>
                        <p className="text-[10px] text-destructive/80">Value figure in body text (₹4.2 Cr) does not match summary table (₹4.15 Cr).</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-destructive/10 rounded border border-destructive/20">
                      <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-destructive">Missing Mandatory Disclosure</p>
                        <p className="text-[10px] text-destructive/80">Missing: Limiting Conditions clause (mandatory per IBBI Reg 8).</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-primary/10 rounded border border-primary/20">
                      <AlertTriangle className="w-4 h-4 text-primary mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-primary">Methodology Warning</p>
                        <p className="text-[10px] text-primary/80">Market approach methodology not fully documented.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-primary" /><CardTitle className="text-sm font-bold uppercase tracking-widest">Chief Engineer Approval Panel</CardTitle></div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                        <Checkbox 
                          id="methodology" 
                          checked={chiefChecklist.methodology}
                          onCheckedChange={(checked) => setChiefChecklist({...chiefChecklist, methodology: !!checked})}
                        />
                        <label htmlFor="methodology" className="text-xs font-medium leading-none cursor-pointer">Methodology Sound</label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                        <Checkbox 
                          id="comparables" 
                          checked={chiefChecklist.comparables}
                          onCheckedChange={(checked) => setChiefChecklist({...chiefChecklist, comparables: !!checked})}
                        />
                        <label htmlFor="comparables" className="text-xs font-medium leading-none cursor-pointer">Comparables Verified</label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                        <Checkbox 
                          id="calculations" 
                          checked={chiefChecklist.calculations}
                          onCheckedChange={(checked) => setChiefChecklist({...chiefChecklist, calculations: !!checked})}
                        />
                        <label htmlFor="calculations" className="text-xs font-medium leading-none cursor-pointer">Calculations Reviewed</label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                        <Checkbox 
                          id="disclosures" 
                          checked={chiefChecklist.disclosures}
                          onCheckedChange={(checked) => setChiefChecklist({...chiefChecklist, disclosures: !!checked})}
                        />
                        <label htmlFor="disclosures" className="text-xs font-medium leading-none cursor-pointer">Disclosures Complete</label>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white gap-2 uppercase tracking-widest text-[10px] font-bold"
                        onClick={handleApproveDraft}
                        disabled={isApproving}
                      >
                        {isApproving ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
                        APPROVE DRAFT
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/10 gap-2 uppercase tracking-widest text-[10px] font-bold"
                        onClick={handleSendBack}
                        disabled={isSendingBack}
                      >
                        {isSendingBack ? <Loader2 className="w-4 h-4 animate-spin" /> : <History className="w-4 h-4" />}
                        SEND BACK FOR REVISION
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="border-none shadow-sm bg-purple-500/10 border-l-4 border-l-purple-500">
                  <CardHeader><CardTitle className="text-sm font-bold uppercase tracking-widest text-purple-600">Director Escalation</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="escalate" 
                        checked={isEscalationChecked}
                        onCheckedChange={(checked) => setIsEscalationChecked(!!checked)}
                      />
                      <label htmlFor="escalate" className="text-[10px] font-bold uppercase cursor-pointer">High-value threshold escalation</label>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase text-muted-foreground">Reason</Label>
                      <Textarea 
                        className="min-h-[80px] text-xs" 
                        placeholder="Provide escalation context..."
                        value={escalationReason}
                        onChange={(e) => setEscalationReason(e.target.value)}
                      />
                    </div>
                    <Button 
                      className="w-full bg-purple-600 text-white text-[10px] font-bold uppercase gap-2"
                      onClick={handleInitiateDirectorReview}
                      disabled={isEscalating}
                    >
                      {isEscalating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      INITIATE DIRECTOR REVIEW
                    </Button>
                  </CardContent>
                </Card>
                <Card className="border shadow-sm">
                  <CardHeader><CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Version History</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-muted rounded border-l-2 border-l-primary">
                      <div className="w-8 h-8 rounded bg-card flex items-center justify-center text-[10px] font-bold border">V{assignment.versionNumber}</div>
                      <div className="flex-1">
                        <p className="text-xs font-bold">Current Working Version</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{mounted ? new Date(assignment.updatedAt).toLocaleDateString() : '...'} • In Workflow</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="vault">
            <Card className="border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle className="text-lg font-headline">Compliance Document Repository</CardTitle><CardDescription>SHA-256 integrity enabled.</CardDescription></div>
                <Button className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest gap-2"><Upload className="w-3 h-3" /> Batch Upload</Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vaultChecklist.map((doc, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-border bg-card flex items-center justify-between group hover:bg-muted transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-background flex items-center justify-center border text-muted-foreground"><FileText className="w-5 h-5" /></div>
                        <div><p className="text-sm font-bold">{doc.name}</p><div className="flex items-center gap-2"><span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{doc.type}</span>{doc.required && <Badge className="text-[8px] bg-destructive/10 text-destructive border-none">MANDATORY</Badge>}</div></div>
                      </div>
                      <div className="flex items-center gap-3"><Badge variant="outline" className="text-[8px] uppercase font-bold">OCR: READY</Badge><Button variant="ghost" size="icon" className="text-primary"><Upload className="w-4 h-4" /></Button></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="overview">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 border shadow-sm">
                  <CardHeader><CardTitle className="text-lg font-headline">Job Intelligence Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-6 rounded-xl bg-muted text-foreground space-y-4">
                      <div className="flex items-center gap-3"><Bot className="w-6 h-6 text-primary" /><h4 className="font-bold uppercase tracking-widest text-sm">System Insights</h4></div>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">"Current stage: {StatusDisplayLabels[assignment.subStatus]}. Compliance checks verified. Last audit anchor: {assignment.lastAuditHash}"</p>
                    </div>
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
        </Tabs>
      </main>
    </div>
  )
}
