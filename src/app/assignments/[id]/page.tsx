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
  Loader2,
  Lock,
  Fingerprint,
  ExternalLink,
  Mail,
  MessageSquare,
  Share2,
  CreditCard
} from "lucide-react"
import { mockAssignments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { MacroStage, StatusDisplayLabels, SubStatus } from "@/app/lib/types"
import { validateReportForSigning } from "@/ai/flows/ai-esign-validation-flow"

const stages = Object.values(MacroStage);

const stageLabels: Record<MacroStage, string> = {
  [MacroStage.PRE_ENGAGEMENT]: 'Pre-Engagement',
  [MacroStage.COMPLIANCE]: 'Compliance',
  [MacroStage.EXECUTION]: 'Execution',
  [MacroStage.REPORT_LIFECYCLE]: 'Reporting',
  [MacroStage.TECHNICAL_REVIEW]: 'Review',
  [MacroStage.FINANCIAL_DISPATCH]: 'Financial',
  [MacroStage.POST_DELIVERY]: 'Post-Delivery',
  [MacroStage.TERMINAL]: 'Closed'
}

export default function AssignmentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [mounted, setMounted] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [currentMacroStage, setCurrentMacroStage] = useState<MacroStage>(assignment.macroStage)
  const [subStatus, setSubStatus] = useState<SubStatus>(assignment.subStatus)
  
  // Header Actions States
  const [isSigningOff, setIsSigningOff] = useState(false)
  const [isESigning, setIsESigning] = useState(false)

  // Compliance Workspace States
  const [isCheckingKyc, setIsCheckingKyc] = useState(false)
  const [isConfirmingAdvance, setIsConfirmingAdvance] = useState(false)
  const [advanceRequired, setAdvanceRequired] = useState(true)
  const [advancePaid, setAdvancePaid] = useState(assignment.advancePaid)
  const [isSharingDetails, setIsSharingDetails] = useState<string | null>(null)

  // Technical Workflow Checklist
  const [draftingChecklist, setDraftingChecklist] = useState([
    { id: 'dc1', label: 'DATA COLLECTION', checked: true },
    { id: 'dc2', label: 'RATE SURVEY', checked: false },
    { id: 'dc3', label: 'AREA CALCULATION', checked: true },
    { id: 'dc4', label: 'DOCUMENT STUDY', checked: true },
    { id: 'dc5', label: 'MARKET RATE STRUCTURE', checked: false },
    { id: 'dc6', label: 'DATA ENTRY', checked: true },
    { id: 'dc7', label: 'WRITE CALCULATIONS', checked: false },
    { id: 'dc8', label: 'NOTE FINALIZATION', checked: false },
    { id: 'dc9', label: 'INCOME STUDY', checked: false },
    { id: 'dc10', label: 'SALE INSTANCES', checked: false },
    { id: 'dc11', label: 'VALUE CALCULATION', checked: false },
  ])

  // Review Queue States
  const [chiefChecklist, setChiefChecklist] = useState({
    methodology: false,
    comparables: false,
    calculations: false,
    disclosures: false
  })
  const [isApproving, setIsApproving] = useState(false)
  const [isSendingBack, setIsSendingBack] = useState(false)

  useEffect(() => {
    setMounted(true)
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
  }, [])

  const handleAdvanceStage = () => {
    const currentIndex = stages.indexOf(currentMacroStage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1] as MacroStage;
      setCurrentMacroStage(nextStage)
      toast({ title: "Workflow Advanced", description: `Moved to ${stageLabels[nextStage]}` })
    }
  }

  const handleInitiateEsign = async () => {
    setIsESigning(true)
    try {
      const compliantContent = `
        TECHNICAL VALUATION REPORT
        Job ID: ${assignment.jobNumber}
        
        VALUATION CONCLUSION:
        Based on the Market Approach and Cost Approach, the fair value of the asset is determined.
        
        LIMITING CONDITIONS:
        This report is subject to standard limiting conditions regarding data provided by the client.
        
        INDEPENDENCE STATEMENT:
        The valuer confirms absolute independence from the client and the asset in question.
        
        VALUER DETAILS:
        IBBI Registration Number: IBBI/RV/06/2024/12345
      `;

      const validation = await validateReportForSigning({
        reportContent: compliantContent,
        assignmentMetadata: {
          assetType: assignment.assetType,
          valuationDate: new Date().toISOString(),
          clientName: assignment.clientName,
          jobId: assignment.jobNumber
        },
        regulatoryBody: "IBBI"
      })

      if (!validation.isReady) {
        toast({
          variant: "destructive",
          title: "Compliance Failure",
          description: `Missing elements: ${validation.missingElements.join(', ')}`
        })
        return
      }

      toast({
        title: "e-Mudhra Gateway Link",
        description: "Redirecting to secure Aadhaar e-Sign gateway..."
      })

      setTimeout(() => {
        setIsESigning(false)
        setSubStatus(SubStatus.SIGNED)
        toast({
          title: "Digitally Signed",
          description: `Aadhaar e-Sign verified. Audit Hash: ${validation.integrityCheckHash}`
        })
        handleAdvanceStage()
      }, 3000)

    } catch (error) {
      toast({ variant: "destructive", title: "e-Sign initialization failed" })
    } finally {
      setIsESigning(false)
    }
  }

  const handleCheckKyc = () => {
    setIsCheckingKyc(true)
    setTimeout(() => {
      setIsCheckingKyc(false)
      toast({ 
        title: "KYC Verified", 
        description: `Identity & background verification cleared for ${assignment.clientName}.` 
      })
    }, 1500)
  }

  const handleConfirmAdvance = () => {
    if (currentUser?.role !== 'accounts' && currentUser?.role !== 'admin') {
      toast({ 
        variant: "destructive", 
        title: "Role Restriction", 
        description: "Only Accounts personnel can confirm receipt of advance payment." 
      })
      return
    }

    setIsConfirmingAdvance(true)
    setTimeout(() => {
      setIsConfirmingAdvance(false)
      setAdvancePaid(true)
      toast({ 
        title: "Advance Confirmed", 
        description: "Advance professional fee receipt has been logged. Compliance clearance complete." 
      })
    }, 1200)
  }

  const handleSharePaymentDetails = (channel: string) => {
    setIsSharingDetails(channel)
    setTimeout(() => {
      setIsSharingDetails(null)
      toast({
        title: `Shared via ${channel}`,
        description: `Payment bank details sent to ${assignment.clientName}.`,
      })
    }, 1000)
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
        description: "Technical sign-off complete. Moving to e-Sign stage."
      })
      setSubStatus(SubStatus.ESIGN_READY)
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

  const handleFinalSignOff = () => {
    setIsSigningOff(true)
    setTimeout(() => {
      setIsSigningOff(false)
      toast({
        title: "Job Card Closed",
        description: "Assignment archived. Reports are now immutable."
      })
      setSubStatus(SubStatus.CLOSED)
      setCurrentMacroStage(MacroStage.TERMINAL)
    }, 2000)
  }

  const toggleDraftingItem = (id: string) => {
    setDraftingChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item))
  }

  if (!mounted) return null

  const isAccounts = currentUser?.role === 'accounts' || currentUser?.role === 'admin'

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
            <Button variant="outline" className="gap-2" onClick={() => router.push('/audit')}>
              <History className="w-4 h-4" /> Integrity Log
            </Button>
            {subStatus === SubStatus.ESIGN_READY ? (
              <Button 
                className="gap-2 bg-indigo-600 text-white font-bold uppercase tracking-widest text-xs h-10 px-6 shadow-lg shadow-indigo-600/20"
                onClick={handleInitiateEsign}
                disabled={isESigning}
              >
                {isESigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Fingerprint className="w-4 h-4" />}
                e-Sign via e-Mudhra
              </Button>
            ) : (
              <Button 
                className="gap-2 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-xs h-10 px-6 shadow-lg shadow-primary/20"
                onClick={handleFinalSignOff}
                disabled={isSigningOff || subStatus === SubStatus.CLOSED}
              >
                {isSigningOff ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
                {subStatus === SubStatus.CLOSED ? "Job Closed" : "Final Closure"}
              </Button>
            )}
          </div>
        </header>

        {/* Workflow Stepper */}
        <div className="relative mb-8 overflow-x-auto pb-4 bg-card p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between min-w-[1000px] px-2">
            {stages.filter(s => s !== MacroStage.TERMINAL).map((stage, idx) => {
              const currentIdx = stages.indexOf(currentMacroStage);
              const isPast = idx < currentIdx
              const isCurrent = idx === currentIdx
              return (
                <div key={stage} className="flex flex-col items-center flex-1 relative group">
                  {idx < stages.length - 2 && (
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
        <div className="mb-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Action Workspace: {stageLabels[currentMacroStage]} ({StatusDisplayLabels[subStatus]})
              </h3>
            </div>
            {currentMacroStage !== MacroStage.TERMINAL && (
              <Button variant="ghost" size="sm" className="text-primary font-bold text-[10px] uppercase tracking-widest gap-1" onClick={handleAdvanceStage}>
                Advance Workflow <Zap className="w-3 h-3 fill-primary" />
              </Button>
            )}
          </div>

          {currentMacroStage === MacroStage.COMPLIANCE && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm bg-blue-500/10 border-l-4 border-l-blue-500">
                <CardContent className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-blue-500 uppercase tracking-tight">Compliance & KYC Clearance</p>
                      <p className="text-xs text-muted-foreground">Verify mandatory documents and client identity.</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={handleCheckKyc} disabled={isCheckingKyc} className="bg-white">
                      {isCheckingKyc ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : null}
                      Check KYC
                    </Button>
                  </div>
                  <div className="p-4 bg-white/50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-bold">KYC Status:</span>
                      <Badge className="bg-blue-600">VERIFIED</Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                      "Aadhaar & PAN verification for ${assignment.clientName} successfully pulled from master database."
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className={cn(
                "border-none shadow-sm border-l-4",
                advancePaid ? "bg-green-500/10 border-l-green-500" : "bg-amber-500/10 border-l-amber-500"
              )}>
                <CardContent className="p-6 space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <p className={cn("text-sm font-bold uppercase tracking-tight", advancePaid ? "text-green-600" : "text-amber-600")}>
                        Advance Payment Management
                      </p>
                      <p className="text-xs text-muted-foreground">Receipt verification before execution commencement.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="adv-req" className="text-[10px] font-bold uppercase">Required?</Label>
                      <Switch id="adv-req" checked={advanceRequired} onCheckedChange={setAdvanceRequired} />
                    </div>
                  </div>

                  {advanceRequired && !advancePaid && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-9 gap-2 text-[10px] font-bold uppercase bg-white"
                          onClick={() => handleSharePaymentDetails('WhatsApp')}
                          disabled={isSharingDetails !== null}
                        >
                          {isSharingDetails === 'WhatsApp' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Share2 className="w-3 h-3 text-green-600" />}
                          WhatsApp
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-9 gap-2 text-[10px] font-bold uppercase bg-white"
                          onClick={() => handleSharePaymentDetails('SMS')}
                          disabled={isSharingDetails !== null}
                        >
                          {isSharingDetails === 'SMS' ? <Loader2 className="w-3 h-3 animate-spin" /> : <MessageSquare className="w-3 h-3 text-blue-600" />}
                          Text/SMS
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-9 gap-2 text-[10px] font-bold uppercase bg-white"
                          onClick={() => handleSharePaymentDetails('Email')}
                          disabled={isSharingDetails !== null}
                        >
                          {isSharingDetails === 'Email' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3 text-red-600" />}
                          Email
                        </Button>
                      </div>
                      
                      {isAccounts ? (
                        <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold h-10 uppercase text-xs" onClick={handleConfirmAdvance} disabled={isConfirmingAdvance}>
                          {isConfirmingAdvance ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
                          Confirm Receipt of Advance
                        </Button>
                      ) : (
                        <div className="bg-amber-100/50 p-3 rounded border border-amber-200 flex gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                          <p className="text-[10px] text-amber-800 font-medium">Waiting for Accounts team to verify receipt of advance payment.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {advancePaid && (
                    <div className="flex items-center gap-3 p-4 bg-green-600/10 rounded-lg border border-green-600/20">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="text-xs font-bold text-green-700">Financial Clearance Received</p>
                        <p className="text-[10px] text-green-600/80">Payment verified by Priya Verma (Accounts) on {new Date().toLocaleDateString()}.</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {currentMacroStage === MacroStage.REPORT_LIFECYCLE && (
            <Card className="border-none shadow-md bg-amber-500/5 border-l-4 border-l-amber-500">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Technical Workflow (Drafting)</CardTitle>
                  <CardDescription className="text-[10px]">Track reporting milestones and technical capture.</CardDescription>
                </div>
                <Link href={`/assignments/${assignment.id}/report`}>
                  <Button size="sm" className="bg-primary text-primary-foreground font-bold uppercase text-[10px] tracking-widest gap-2 shadow-lg shadow-primary/20">
                    Open Report Workspace <ExternalLink className="w-3 h-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {draftingChecklist.map((item) => (
                    <div 
                      key={item.id} 
                      onClick={() => toggleDraftingItem(item.id)}
                      className={cn(
                        "flex items-center gap-2 p-3 rounded-lg border transition-all cursor-pointer",
                        item.checked ? "bg-white border-amber-200 shadow-sm" : "bg-muted/50 border-transparent opacity-60"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded-sm border flex items-center justify-center transition-colors",
                        item.checked ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground"
                      )}>
                        {item.checked && <CheckCircle2 className="w-3 h-3" />}
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-tighter leading-tight">{item.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {currentMacroStage === MacroStage.TECHNICAL_REVIEW && (
            <Card className="border-none shadow-sm bg-primary/10 border-l-4 border-l-primary">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Chief Engineer Review Panel</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox id="meth" checked={chiefChecklist.methodology} onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, methodology: !!c})} />
                    <label htmlFor="meth" className="text-xs font-medium">Methodology OK</label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox id="comp" checked={chiefChecklist.comparables} onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, comparables: !!c})} />
                    <label htmlFor="comp" className="text-xs font-medium">Comparables OK</label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox id="calc" checked={chiefChecklist.calculations} onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, calculations: !!c})} />
                    <label htmlFor="calc" className="text-xs font-medium">Calculations OK</label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox id="disc" checked={chiefChecklist.disclosures} onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, disclosures: !!c})} />
                    <label htmlFor="disc" className="text-xs font-medium">Disclosures OK</label>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold" onClick={handleApproveDraft} disabled={isApproving}>
                    {isApproving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileCheck className="w-4 h-4 mr-2" />}
                    APPROVE FOR E-SIGN
                  </Button>
                  <Button variant="outline" className="flex-1 border-destructive text-destructive hover:bg-destructive/10" onClick={handleSendBack} disabled={isSendingBack}>
                    {isSendingBack ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <History className="w-4 h-4 mr-2" />}
                    SEND BACK
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {subStatus === SubStatus.ESIGN_READY && (
            <Card className="border-none shadow-sm bg-indigo-500/10 border-l-4 border-l-indigo-500">
              <CardContent className="p-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <Fingerprint className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-indigo-600 uppercase tracking-tight">Regulatory e-Sign Required</p>
                    <p className="text-xs text-muted-foreground">The report has been approved. Use e-Mudhra gateway for Aadhaar based signing.</p>
                  </div>
                </div>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase text-[10px] tracking-widest gap-2 h-10 px-8" onClick={handleInitiateEsign} disabled={isESigning}>
                  {isESigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  AUTHORIZE SIGNATURE
                </Button>
              </CardContent>
            </Card>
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
                  <CardHeader><CardTitle className="text-lg font-headline">Audit Readiness Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-6 rounded-xl bg-muted text-foreground space-y-4 border border-primary/10">
                      <div className="flex items-center gap-3"><Bot className="w-6 h-6 text-primary" /><h4 className="font-bold uppercase tracking-widest text-sm">System Compliance Engine</h4></div>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">
                        "The report is currently in <strong>{StatusDisplayLabels[subStatus]}</strong>. 
                        {subStatus === SubStatus.SIGNED ? " Digital signature anchored. SHA-256 Verified." : " Waiting for technical sign-off."}"
                      </p>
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

          <TabsContent value="vault">
            <Card className="border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle className="text-lg font-headline">Compliance Repository</CardTitle><CardDescription>Immutable document storage with cryptographic verification.</CardDescription></div>
                <Button className="bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest gap-2"><Upload className="w-3 h-3" /> Batch Upload</Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border border-border bg-card flex items-center justify-between group hover:bg-muted transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-background flex items-center justify-center border text-muted-foreground"><FileText className="w-5 h-5" /></div>
                      <div><p className="text-sm font-bold">Signed Technical Report</p><div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Final Report</span>
                        {subStatus === SubStatus.SIGNED && <Badge className="text-[8px] bg-green-100 text-green-700 border-none">E-SIGNED</Badge>}
                      </div></div>
                    </div>
                    {subStatus === SubStatus.SIGNED && <Button variant="ghost" size="icon" className="text-primary"><ShieldCheck className="w-4 h-4" /></Button>}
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
