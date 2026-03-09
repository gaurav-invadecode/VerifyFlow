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
  ArrowRight, 
  Save, 
  CheckCircle2, 
  Briefcase,
  History,
  Zap,
  ShieldCheck,
  Building2,
  Bot,
  Loader2,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Search
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { mockClients, mockAssignments } from "@/app/lib/mock-data"
import { aiLeadIntelligenceAnalysis, AiLeadIntelligenceOutput } from "@/ai/flows/ai-lead-intelligence-flow"

const steps = [
  { id: 1, title: 'Lead Intake', icon: Building2 },
  { id: 2, title: 'Technical Scope', icon: Briefcase },
  { id: 3, title: 'Intelligence & Conflicts', icon: ShieldCheck },
]

export default function NewLeadPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [isFetchingTemplate, setIsFetchingTemplate] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [aiIntelligence, setAiIntelligence] = useState<AiLeadIntelligenceOutput | null>(null)
  
  // Form State
  const [assetType, setAssetType] = useState<string>("")
  const [scope, setScope] = useState<string>("")
  const [clientName, setClientName] = useState("")

  const handleNext = () => {
    if (currentStep === 2) {
      runIntelligenceAnalysis()
    }
    setCurrentStep(prev => Math.min(prev + 1, 3))
  }
  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 1))
  
  const handleSave = () => {
    toast({ title: "Lead Record Created", description: "Linked to BD pipeline with compliance tracking enabled." })
    router.push('/leads')
  }

  const runIntelligenceAnalysis = async () => {
    if (!assetType || !clientName) return;
    
    setIsAnalyzing(true)
    try {
      const result = await aiLeadIntelligenceAnalysis({
        clientName,
        assetType,
        requirements: scope,
        pastAssignments: mockAssignments.slice(0, 10).map(a => ({
          id: a.id,
          title: a.title,
          clientName: a.clientName,
          assetType: a.assetType
        })),
        pastClients: mockClients.slice(0, 10).map(c => ({
          id: c.id,
          name: c.name,
          company: c.company
        }))
      })
      setAiIntelligence(result)
    } catch (error) {
      console.error("AI Analysis failed", error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const fetchAiTemplate = () => {
    if (!assetType) {
      toast({ variant: "destructive", title: "Asset Type Required", description: "Select an asset type to fetch the relevant scope template." })
      return
    }
    setIsFetchingTemplate(true)
    setTimeout(() => {
      setScope(`Detailed valuation of the subject ${assetType} asset.
Scope includes:
1. Physical inspection and photo documentation.
2. Market survey of comparable sales/rentals.
3. Analysis of replacement cost/depreciation.
4. Final valuation report as per IBBI/RICS guidelines.`)
      setIsFetchingTemplate(false)
      toast({ title: "Template Pulled", description: `Standard ${assetType} scope template applied.` })
    }, 1200)
  }

  // Simulate Conflict Check (Basic)
  const conflictHits = clientName ? mockClients.filter(c => 
    c.name.toLowerCase().includes(clientName.toLowerCase()) || 
    c.company?.toLowerCase().includes(clientName.toLowerCase())
  ) : []

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <Link href="/leads" className="text-xs font-bold text-muted-foreground hover:text-primary flex items-center gap-1 mb-4 uppercase tracking-widest text-primary">
            <ArrowLeft className="w-3 h-3" /> Back to CRM Pipeline
          </Link>
          <h1 className="text-3xl font-bold font-headline text-foreground">New Lead Intake Wizard</h1>
          <p className="text-muted-foreground">Capture multi-channel opportunities with regulatory-grade metadata.</p>
        </header>

        {/* Wizard Progress */}
        <div className="max-w-4xl mx-auto mb-8 flex justify-between px-12">
          {steps.map((step) => (
            <div key={step.id} className="flex flex-col items-center gap-2 relative group">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all",
                currentStep >= step.id ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20" : "bg-card border-border text-muted-foreground"
              )}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider",
                currentStep >= step.id ? "text-primary" : "text-muted-foreground"
              )}>{step.title}</span>
              {step.id < 3 && (
                <div className={cn(
                  "absolute top-5 left-[calc(100%+8px)] w-[140px] h-0.5 bg-border",
                  currentStep > step.id && "bg-primary"
                )} />
              )}
            </div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto pb-20">
          {currentStep === 1 && (
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Step 1: Client & Engagement Context</CardTitle>
                <CardDescription>Capture the origin and professional details of the potential client.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Lead Source (Attribution)</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select Lead Source" /></SelectTrigger>
                    <SelectContent>
                      {['BD Team', 'Direct', 'Phone', 'Email', 'Website', 'Referral', 'Tender'].map(s => (
                        <SelectItem key={s} value={s.toLowerCase()}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Company Type</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Entity Type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Private Individual</SelectItem>
                      <SelectItem value="company">Corporate Company</SelectItem>
                      <SelectItem value="bank">Banking / Financial Institution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <Label>Full Entity / Client Name</Label>
                  <Input 
                    placeholder="e.g. Skyline Infrastructure Ltd." 
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Primary Contact Name</Label>
                  <Input placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input placeholder="+91..." />
                </div>
                <div className="space-y-2">
                  <Label>Work Email</Label>
                  <Input type="email" placeholder="contact@client.com" />
                </div>
                <div className="space-y-2">
                  <Label>GST Identification Number (GSTIN)</Label>
                  <Input placeholder="Optional for individuals" />
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 2 && (
            <Card className="border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline">Step 2: Technical Scope & Asset Definition</CardTitle>
                  <CardDescription>Define the regulatory purpose and asset specifications.</CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={fetchAiTemplate} 
                  disabled={isFetchingTemplate}
                  className="gap-2 text-primary border-primary/20 hover:bg-primary/5 font-bold uppercase text-[10px]"
                >
                  {isFetchingTemplate ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  AI Scope Suggestion
                </Button>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Primary Asset Type (Service Line)</Label>
                  <Select onValueChange={setAssetType}>
                    <SelectTrigger><SelectValue placeholder="Select asset type" /></SelectTrigger>
                    <SelectContent>
                      {['Land', 'Building', 'Plant & Machinery', 'Business', 'Securities', 'TEVS', 'DPR', 'LIER', 'Chartered Engineering'].map(a => (
                        <SelectItem key={a} value={a}>{a}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Valuation Purpose</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select purpose" /></SelectTrigger>
                    <SelectContent>
                      {['Bank Finance', 'IBC', 'Tax', 'ESOP', 'Insurance', 'Custom'].map(p => (
                        <SelectItem key={p} value={p.toLowerCase()}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Governing Regulatory Body</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Regulatory standards" /></SelectTrigger>
                    <SelectContent>
                      {['IBBI', 'RICS', 'ICAI', 'IVSC'].map(r => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Final Deliverable Format</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Format" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="detailed">Detailed Narrative Report</SelectItem>
                      <SelectItem value="summary">Summary Valuation Table</SelectItem>
                      <SelectItem value="certification">Official Certification Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <Label>Scope & Requirements Description</Label>
                  <Textarea 
                    className="min-h-[120px]" 
                    placeholder="Detailed breakdown of asset location, capacity, and valuation scope..." 
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              {isAnalyzing && (
                <Card className="border-accent bg-accent/5 animate-pulse">
                  <CardContent className="p-12 flex flex-col items-center justify-center text-center space-y-4">
                    <Loader2 className="w-10 h-10 text-accent animate-spin" />
                    <div className="space-y-2">
                      <h3 className="font-bold text-accent font-headline">AI Intelligence Analysis in Progress</h3>
                      <p className="text-xs text-muted-foreground">Cross-referencing lead metadata with historical assignments and client behavior...</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {aiIntelligence && !isAnalyzing && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Card className="border-primary/20 bg-primary/5 border-l-4 border-l-primary">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <Bot className="w-5 h-5 text-primary" />
                        <CardTitle className="text-lg font-headline text-primary">Strategic Intelligence Insights</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-2">
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-primary/10 shadow-sm">
                        <div className="flex items-start gap-3">
                          <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                          <p className="text-sm font-medium leading-relaxed italic text-slate-700 dark:text-slate-300">
                            "{aiIntelligence.strategicInsights}"
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <History className="w-3.5 h-3.5" /> Similar Past Assignments
                          </h4>
                          <div className="space-y-2">
                            {aiIntelligence.suggestedAssignments.map((job, idx) => (
                              <div key={idx} className="p-3 bg-white dark:bg-slate-900 rounded-lg border text-xs group hover:border-primary transition-all">
                                <p className="font-bold text-slate-900 dark:text-slate-100">{job.title}</p>
                                <p className="text-[10px] text-muted-foreground mb-2">Client: {job.clientName}</p>
                                <div className="p-2 bg-slate-50 dark:bg-black/20 rounded text-[9px] border-l-2 border-primary/30">
                                  {job.similarityReason}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5" /> Related Sector Clients
                          </h4>
                          <div className="space-y-2">
                            {aiIntelligence.suggestedClients.map((client, idx) => (
                              <div key={idx} className="p-3 bg-white dark:bg-slate-900 rounded-lg border text-xs group hover:border-accent transition-all">
                                <p className="font-bold text-slate-900 dark:text-slate-100">{client.name}</p>
                                <div className="mt-2 text-[9px] text-muted-foreground">
                                  <span className="font-bold text-accent uppercase">Match Reason:</span> {client.matchReason}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              <Card className="border shadow-sm border-l-4 border-l-destructive/50">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-destructive" />
                    <CardTitle className="text-lg font-headline">Conflict & Independence Check</CardTitle>
                  </div>
                  <CardDescription>Verified against existing client database.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {conflictHits.length > 0 ? (
                    <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20 space-y-3">
                      <div className="flex items-center gap-2 text-destructive font-bold text-sm">
                        <AlertTriangle className="w-4 h-4" /> Potential Conflict Detected
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Matches found for "{clientName}" in existing records:
                      </p>
                      <ul className="text-xs list-disc pl-4 space-y-1">
                        {conflictHits.map(c => (
                          <li key={c.id}>{c.company} (ID: {c.id})</li>
                        ))}
                      </ul>
                      <Button variant="outline" size="sm" className="w-full text-destructive border-destructive/20 hover:bg-destructive/10 text-[10px] font-bold uppercase">
                        Request Conflict Waiver
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="text-sm font-bold text-green-600">No Direct Conflicts Found</p>
                        <p className="text-xs text-muted-foreground">Independence verified against active assignments.</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 flex justify-between">
            <Button variant="ghost" onClick={handleBack} disabled={currentStep === 1} className="font-bold text-muted-foreground uppercase tracking-widest text-xs">
              <ArrowLeft className="w-4 h-4 mr-2" /> Previous Step
            </Button>
            <div className="flex gap-3">
              <Link href="/leads">
                <Button variant="outline" className="font-bold uppercase tracking-widest text-xs">Discard</Button>
              </Link>
              {currentStep < 3 ? (
                <Button onClick={handleNext} className="bg-primary hover:opacity-90 text-primary-foreground font-bold uppercase tracking-widest text-xs px-8">
                  Next Step <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handleSave} className="bg-primary hover:opacity-90 text-primary-foreground font-bold uppercase tracking-widest text-xs px-8">
                  <Save className="w-4 h-4 mr-2" /> Initialize Lead Record
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
