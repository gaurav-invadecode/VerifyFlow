"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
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
import { 
  ArrowLeft, 
  Save, 
  Briefcase, 
  Info, 
  Users, 
  Zap, 
  Loader2, 
  CheckCircle2,
  Building2,
  MapPin,
  TrendingUp,
  Cpu,
  Lock,
  ShieldAlert
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ServiceLine, User } from "@/app/lib/types"
import { mockUsers, mockClients } from "@/app/lib/mock-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { aiResourceAllocationRecommendation, AiResourceAllocationOutput } from "@/ai/flows/ai-resource-allocation-flow"

const serviceLines: ServiceLine[] = [
  'Land', 'Building', 'Plant & Machinery', 'Business', 'Securities', 'TEVS', 'DPR', 'LIER', 'Chartered Engineering'
]

export default function NewAssignmentPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [mounted, setMounted] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [assetType, setAssetType] = useState<ServiceLine | "">("")
  const [isAllocating, setIsAllocating] = useState(false)
  const [aiRecommendation, setAiRecommendation] = useState<AiResourceAllocationOutput | null>(null)
  const [selectedEngineerId, setSelectedEngineerId] = useState<string>("")
  const [urgency, setUrgency] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM')
  const [title, setTitle] = useState("")

  useEffect(() => {
    setMounted(true)
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
  }, [])

  const handleCreate = () => {
    if (currentUser?.role !== 'admin') {
      toast({ 
        variant: "destructive", 
        title: "Access Denied", 
        description: "Only the Administrator can officially initialize a Job Card." 
      })
      return
    }

    if (!title || !assetType || !selectedEngineerId) {
      toast({ variant: "destructive", title: "Missing Information", description: "Title, Service Line, and Engineer are mandatory." })
      return
    }
    toast({ title: "Job Card Initialized", description: `Job ID assigned. Audit trail started.` })
    router.push('/assignments')
  }

  const runAiAllocation = async () => {
    if (!assetType || !title) {
      toast({ variant: "destructive", title: "Details Required", description: "Please enter a title and select a service line first." })
      return
    }
    setIsAllocating(true)
    try {
      const engineers = mockUsers.filter(u => u.role === 'engineer' || u.role === 'chief')
      const result = await aiResourceAllocationRecommendation({
        assignmentDetails: {
          title,
          assetType,
          urgency
        },
        availableEngineers: engineers.map(e => ({
          userId: e.id,
          name: e.name,
          role: e.role,
          currentWorkload: e.workload,
          expertise: e.expertise || []
        }))
      })
      setAiRecommendation(result)
      setSelectedEngineerId(result.recommendedEngineerId)
      toast({ title: "Resource Optimized", description: "AI has identified the best engineer for this job." })
    } catch (error) {
      toast({ variant: "destructive", title: "Allocation Failed", description: "Manual assignment required." })
    } finally {
      setIsAllocating(false)
    }
  }

  if (!mounted) return null

  const isAdmin = currentUser?.role === 'admin'

  if (mounted && !isAdmin) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <SidebarNav />
        <main className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <ShieldAlert className="w-10 h-10 text-red-600" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold font-headline text-slate-900">Restricted Action</h1>
              <p className="text-slate-500 text-sm leading-relaxed">
                As per firm protocols, **Job Cards** can only be initialized by the **Operations Admin**. 
                Your role ({currentUser?.role?.toUpperCase()}) does not have permission to finalize new assignments.
              </p>
            </div>
            <Button variant="outline" className="w-full gap-2" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4" /> Go Back
            </Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <Link href="/assignments" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Pipeline
          </Link>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
              <Briefcase className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold font-headline text-primary">Initialize Job Card</h1>
          </div>
          <p className="text-muted-foreground">Convert a won lead or create a standalone assignment with compliance-first metadata.</p>
        </header>

        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-sm shadow-primary/5 border-l-4 border-l-primary bg-card">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Assignment Core Details</CardTitle>
                <CardDescription>Define the scope and primary service line for this job.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 lg:col-span-2">
                  <Label htmlFor="title">Assignment Title</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g. Valuation of Blue Star Factory" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Service Line</Label>
                  <Select onValueChange={(val) => setAssetType(val as ServiceLine)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service line" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceLines.map(line => (
                        <SelectItem key={line} value={line}>
                          {line}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority / Urgency</Label>
                  <Select defaultValue={urgency} onValueChange={(val: any) => setUrgency(val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="CRITICAL">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Service Line Specific Fields */}
                {assetType === 'Land' && (
                  <div className="lg:col-span-2 grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border border-dashed border-primary/20">
                    <div className="space-y-2"><Label>Survey Number</Label><Input placeholder="e.g. 45/1/A" /></div>
                    <div className="space-y-2"><Label>Taluka / Village</Label><Input placeholder="e.g. Haveli" /></div>
                  </div>
                )}
                {assetType === 'Business' && (
                  <div className="lg:col-span-2 grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border border-dashed border-primary/20">
                    <div className="space-y-2"><Label>Methodology Preference</Label><Select><SelectTrigger><SelectValue placeholder="e.g. DCF" /></SelectTrigger><SelectContent><SelectItem value="dcf">DCF</SelectItem><SelectItem value="multiples">Market Multiples</SelectItem></SelectContent></Select></div>
                    <div className="space-y-2"><Label>Valuation Date</Label><Input type="date" /></div>
                  </div>
                )}

                <div className="space-y-2 lg:col-span-2">
                  <Label htmlFor="description">Detailed Scope Description</Label>
                  <Textarea id="description" placeholder="Specify asset location, capacity, and valuation purpose..." className="min-h-[100px]" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm shadow-accent/5 border-l-4 border-l-accent bg-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline">Resource Allocation</CardTitle>
                  <CardDescription>Assign the technical lead based on availability and expertise.</CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 text-accent border-accent/20 hover:bg-accent/5"
                  onClick={runAiAllocation}
                  disabled={isAllocating}
                >
                  {isAllocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                  AI Optimizer
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {aiRecommendation && (
                  <div className="p-4 bg-accent/5 rounded-lg border border-accent/20 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase tracking-widest">
                      <Zap className="w-3 h-3 fill-accent" /> AI Recommendation Engine
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {aiRecommendation.recommendationReason}
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-white rounded border text-[10px] font-bold text-muted-foreground uppercase">
                        <TrendingUp className="w-3 h-3" /> Risk: {aiRecommendation.riskAssessment}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select Technical Lead</Label>
                  <div className="grid grid-cols-1 gap-3">
                    {mockUsers.filter(u => u.role === 'engineer' || u.role === 'chief').map(engineer => (
                      <div 
                        key={engineer.id}
                        onClick={() => setSelectedEngineerId(engineer.id)}
                        className={cn(
                          "p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between group",
                          selectedEngineerId === engineer.id 
                            ? "border-primary bg-primary/5 shadow-md shadow-primary/10" 
                            : "border-border hover:border-primary/20 bg-background"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2",
                            selectedEngineerId === engineer.id ? "bg-primary text-black border-black/10" : "bg-muted text-muted-foreground border-transparent"
                          )}>
                            {engineer.name[0]}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground">{engineer.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">{engineer.role} • {engineer.homeBranch}</span>
                              <span className={cn(
                                "text-[9px] font-bold px-1.5 py-0.5 rounded",
                                engineer.workload > 10 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                              )}>
                                {engineer.workload} Active Jobs
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                          selectedEngineerId === engineer.id ? "bg-primary border-primary text-black" : "border-muted group-hover:border-primary/30"
                        )}>
                          {selectedEngineerId === engineer.id && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-widest font-bold">Initialization Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary-foreground/20 flex items-center justify-center text-[10px] font-bold">1</div>
                    <span className="text-xs font-medium">Verify Compliance Thresholds</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary-foreground/20 flex items-center justify-center text-[10px] font-bold">2</div>
                    <span className="text-xs font-medium">Spawn Unique Document Vault</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary-foreground/20 flex items-center justify-center text-[10px] font-bold">3</div>
                    <span className="text-xs font-medium">Lock Immutable Audit Anchor</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-primary-foreground/20">
                  <p className="text-[10px] opacity-80 leading-relaxed font-medium italic">
                    "Initial allocation creates a permanent link between the asset and the technical lead for regulatory accountability."
                  </p>
                </div>
                <Button onClick={handleCreate} className="w-full bg-white text-primary hover:bg-white/90 gap-2 font-bold uppercase text-[10px] h-11 tracking-widest">
                  <Save className="w-4 h-4" /> Finalize & Start Audit
                </Button>
              </CardContent>
            </Card>

            <Card className="border shadow-sm border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-500" />
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-blue-500">Intake Intelligence</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  The system will auto-generate a **Document Checklist** specific to <strong>{assetType || 'the selected service line'}</strong>.
                </p>
                <div className="p-3 bg-muted rounded border text-[10px] font-mono text-muted-foreground">
                  Expected SLA: 5 Business Days
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
