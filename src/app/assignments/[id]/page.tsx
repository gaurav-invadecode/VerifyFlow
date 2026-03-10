
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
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
  UserCheck
} from "lucide-react"
import { mockAssignments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { MacroStage, StatusDisplayLabels, SubStatus, VaultItem, UserRole } from "@/app/lib/types"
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

/**
 * HELPER: Determines if a role is authorized to interact with/advance a specific stage.
 */
const isRoleAuthorizedForStage = (role: UserRole, stage: MacroStage): boolean => {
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
      return role === 'chief';
    case MacroStage.FINANCIAL_DISPATCH:
      return role === 'accounts';
    case MacroStage.POST_DELIVERY:
      return ['engineer', 'chief', 'accounts'].includes(role);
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

  // Technical Workflow Checklist (As per specific instructions)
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

  // Document Vault Simulation
  const [vaultItems, setVaultItems] = useState<VaultItem[]>([
    { id: 'v1', name: 'Ownership Title Deed', category: 'Ownership', status: 'VERIFIED', isMandatory: true },
    { id: 'v2', name: 'Latest Property Tax Receipt', category: 'Compliance', status: 'UPLOADED', isMandatory: true },
    { id: 'v3', name: 'Sanctioned Building Plan', category: 'Technical', status: 'PENDING', isMandatory: true },
    { id: 'v4', name: '7/12 Extract / RTC', category: 'Ownership', status: 'VERIFIED', isMandatory: false },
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

  const userRole = currentUser?.role as UserRole;
  const isAuthorizedForCurrentStage = isRoleAuthorizedForStage(userRole, currentMacroStage);

  const handleAdvanceStage = () => {
    if (!isAuthorizedForCurrentStage) {
      toast({ 
        variant: "destructive", 
        title: "Authorization Required", 
        description: `Only authorized personnel for the ${stageLabels[currentMacroStage]} stage can advance the workflow.` 
      })
      return
    }

    const currentIndex = stages.indexOf(currentMacroStage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1] as MacroStage;
      setCurrentMacroStage(nextStage)
      toast({ title: "Workflow Advanced", description: `Moved to ${stageLabels[nextStage]}` })
    }
  }

  const handleReportScopeVariation = () => {
    if (userRole !== 'engineer' && userRole !== 'admin') {
      toast({ variant: "destructive", title: "Access Restricted", description: "Only technical lead engineers can flag scope variations." })
      return
    }
    toast({
      variant: "destructive",
      title: "Scope Variation Flagged",
      description: "Assignment returned to BD for scope/fee revision based on technical findings."
    })
    setSubStatus(SubStatus.SCOPE_VARIATION)
  }

  const handleInitiateEsign = async () => {
    if (userRole !== 'chief' && userRole !== 'admin' && userRole !== 'engineer') {
      toast({ variant: "destructive", title: "Access Restricted", description: "Only technical lead engineers or chief engineers can initiate e-Sign." })
      return
    }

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

  const handleApproveDraft = () => {
    if (userRole !== 'chief' && userRole !== 'admin') {
      toast({ variant: "destructive", title: "Access Restricted", description: "Only Chief Engineers can provide technical sign-off." })
      return
    }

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

  const toggleDraftingItem = (id: string) => {
    if (userRole !== 'engineer' && userRole !== 'admin') return;
    setDraftingChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item))
  }

  const toggleVaultStatus = (id: string) => {
    if (userRole !== 'engineer' && userRole !== 'admin' && userRole !== 'accounts') return;
    setVaultItems(prev => prev.map(item => {
      if (item.id === id) {
        const nextStatus = item.status === 'PENDING' ? 'UPLOADED' : item.status === 'UPLOADED' ? 'VERIFIED' : 'PENDING';
        return { ...item, status: nextStatus };
      }
      return item;
    }))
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
                disabled={isESigning || (userRole !== 'chief' && userRole !== 'admin' && userRole !== 'engineer')}
              >
                {isESigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Fingerprint className="w-4 h-4" />}
                e-Sign via e-Mudhra
              </Button>
            ) : (
              <Button 
                className="gap-2 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-xs h-10 px-6 shadow-lg shadow-primary/20"
                onClick={() => setSubStatus(SubStatus.CLOSED)}
                disabled={isSigningOff || subStatus === SubStatus.CLOSED || userRole !== 'admin'}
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
                    "w-6 h-6 rounded-full flex items-center justify-center z-10 border-2 transition-all duration-300 text-[10px] font-bold z-10",
                    isPast ? "bg-primary border-primary text-primary-foreground" :
                    isCurrent ? "bg-card border-primary text-primary shadow-md scale-110" :
                    "bg-card border-border text-muted-foreground",
                    userRole === 'admin' ? "cursor-pointer hover:scale-110" : "cursor-default"
                  )} onClick={() => {
                    if (userRole === 'admin') setCurrentMacroStage(stage as MacroStage)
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
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className={cn(
                  "text-destructive font-bold text-[10px] uppercase tracking-widest gap-1",
                  (userRole !== 'engineer' && userRole !== 'admin') && "opacity-50 grayscale cursor-not-allowed"
                )} 
                onClick={handleReportScopeVariation}
              >
                Report Scope Variation <AlertTriangle className="w-3 h-3" />
              </Button>
              {currentMacroStage !== MacroStage.TERMINAL && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={cn(
                    "text-primary font-bold text-[10px] uppercase tracking-widest gap-1",
                    !isAuthorizedForCurrentStage && "opacity-50 cursor-not-allowed"
                  )} 
                  onClick={handleAdvanceStage}
                  disabled={!isAuthorizedForCurrentStage}
                >
                  Advance Workflow <Zap className={cn("w-3 h-3", isAuthorizedForCurrentStage ? "fill-primary" : "")} />
                </Button>
              )}
            </div>
          </div>

          {!isAuthorizedForCurrentStage && (
            <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <p className="text-xs text-amber-800 font-medium">
                Interaction restricted. This stage is handled by the <strong>{
                  currentMacroStage === MacroStage.COMPLIANCE ? 'Accounts' :
                  currentMacroStage === MacroStage.EXECUTION || currentMacroStage === MacroStage.REPORT_LIFECYCLE ? 'Lead Engineer' :
                  currentMacroStage === MacroStage.TECHNICAL_REVIEW ? 'Chief Engineer' : 'System Admin'
                }</strong>.
              </p>
            </div>
          )}

          {currentMacroStage === MacroStage.EXECUTION && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm bg-accent/5 border-l-4 border-l-accent">
                <CardContent className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-accent uppercase tracking-tight">On-Site Engagement</p>
                      <p className="text-xs text-muted-foreground">Schedule and conduct physical inspection.</p>
                    </div>
                    {isAuthorizedForCurrentStage ? (
                      <Link href={`/assignments/${assignment.id}/site-visit`}>
                        <Button size="sm" className="bg-accent text-white font-bold uppercase text-[10px]">
                          Open Site visit Mode <Camera className="ml-2 w-3 h-3" />
                        </Button>
                      </Link>
                    ) : (
                      <Button size="sm" disabled className="bg-accent/50 text-white font-bold uppercase text-[10px]">
                        Restricted Mode <Lock className="ml-2 w-3 h-3" />
                      </Button>
                    )}
                  </div>
                  <div className="p-4 bg-white/50 rounded-lg border border-accent/20 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-muted-foreground uppercase">Scheduled Date</span>
                      <span className="font-mono">24th March, 2024</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                      "Engineer to verify area measurements and capture GPS-tagged photos as per firm SOP."
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-blue-500/5 border-l-4 border-l-blue-500">
                <CardContent className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-blue-500 uppercase tracking-tight">Document Collection Checklist</p>
                      <p className="text-xs text-muted-foreground">Required documents based on {assignment.assetType} service line.</p>
                    </div>
                    <Badge variant="outline" className="border-blue-200 text-blue-600 bg-white">
                      {vaultItems.filter(v => v.status === 'VERIFIED').length}/{vaultItems.length} Verified
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {vaultItems.map(item => (
                      <div key={item.id} className="flex items-center justify-between p-2 rounded bg-white border border-blue-100 group transition-all hover:shadow-sm">
                        <div className="flex items-center gap-2">
                          <div onClick={() => toggleVaultStatus(item.id)} className={cn(
                            "w-4 h-4 rounded-full border flex items-center justify-center transition-colors",
                            item.status === 'VERIFIED' ? "bg-blue-500 border-blue-500 text-white" : "border-slate-300",
                            isAuthorizedForCurrentStage ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                          )}>
                            {item.status === 'VERIFIED' && <Check className="w-3 h-3" />}
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-tight">{item.name}</span>
                          {item.isMandatory && <span className="text-[8px] text-red-500 font-bold">*</span>}
                        </div>
                        <Badge className={cn(
                          "text-[8px] uppercase px-1.5",
                          item.status === 'VERIFIED' ? "bg-green-100 text-green-700" :
                          item.status === 'UPLOADED' ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                        )}>{item.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {currentMacroStage === MacroStage.REPORT_LIFECYCLE && (
            <Card className="border-none shadow-md bg-amber-500/5 border-l-4 border-l-amber-500">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest">Technical Workflow (Drafting)</CardTitle>
                  <CardDescription className="text-[10px]">Granular milestones for technical capture and value calculation.</CardDescription>
                </div>
                {isAuthorizedForCurrentStage ? (
                  <Link href={`/assignments/${assignment.id}/report`}>
                    <Button size="sm" className="bg-primary text-primary-foreground font-bold uppercase text-[10px] tracking-widest gap-2 shadow-lg shadow-primary/20">
                      Open Technical Workspace <ExternalLink className="w-3 h-3" />
                    </Button>
                  </Link>
                ) : (
                  <Button size="sm" disabled className="bg-primary/50 text-primary-foreground font-bold uppercase text-[10px] tracking-widest gap-2">
                    Restricted Mode <Lock className="w-3 h-3" />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {draftingChecklist.map((item) => (
                    <div 
                      key={item.id} 
                      onClick={() => toggleDraftingItem(item.id)}
                      className={cn(
                        "flex items-center gap-2 p-3 rounded-lg border transition-all",
                        item.checked ? "bg-white border-amber-200 shadow-sm" : "bg-muted/50 border-transparent opacity-60",
                        isAuthorizedForCurrentStage ? "cursor-pointer" : "cursor-not-allowed"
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
                    <Checkbox 
                      id="meth" 
                      disabled={!isAuthorizedForCurrentStage}
                      checked={chiefChecklist.methodology} 
                      onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, methodology: !!c})} 
                    />
                    <label htmlFor="meth" className="text-xs font-medium">Methodology OK</label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox 
                      id="comp" 
                      disabled={!isAuthorizedForCurrentStage}
                      checked={chiefChecklist.comparables} 
                      onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, comparables: !!c})} 
                    />
                    <label htmlFor="comp" className="text-xs font-medium">Comparables OK</label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox 
                      id="calc" 
                      disabled={!isAuthorizedForCurrentStage}
                      checked={chiefChecklist.calculations} 
                      onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, calculations: !!c})} 
                    />
                    <label htmlFor="calc" className="text-xs font-medium">Calculations OK</label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-muted rounded border">
                    <Checkbox 
                      id="disc" 
                      disabled={!isAuthorizedForCurrentStage}
                      checked={chiefChecklist.disclosures} 
                      onCheckedChange={(c) => setChiefChecklist({...chiefChecklist, disclosures: !!c})} 
                    />
                    <label htmlFor="disc" className="text-xs font-medium">Disclosures OK</label>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button 
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold" 
                    onClick={handleApproveDraft} 
                    disabled={isApproving || !isAuthorizedForCurrentStage}
                  >
                    {isApproving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileCheck className="w-4 h-4 mr-2" />}
                    APPROVE FOR E-SIGN
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 border-destructive text-destructive hover:bg-destructive/10" 
                    onClick={() => toast({ title: "Sent Back", description: "Report returned to Engineer." })} 
                    disabled={isSendingBack || !isAuthorizedForCurrentStage}
                  >
                    {isSendingBack ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <History className="w-4 h-4 mr-2" />}
                    REVISION REQUESTED
                  </Button>
                </div>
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
                <Button 
                  disabled={!['engineer', 'admin', 'accounts'].includes(userRole)}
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
                        disabled={!['engineer', 'admin', 'accounts'].includes(userRole)}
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

    