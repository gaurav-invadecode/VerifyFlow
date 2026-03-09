"use client"

import { useState } from "react"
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
  Sparkles
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

const steps = [
  { id: 1, title: 'Lead Intake', icon: Building2 },
  { id: 2, title: 'Technical Scope', icon: Briefcase },
  { id: 3, title: 'AI Verification', icon: Zap },
]

export default function NewLeadPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [isFetchingTemplate, setIsFetchingTemplate] = useState(false)
  const [assetType, setAssetType] = useState<string>("")
  const [scope, setScope] = useState<string>("")

  const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, 3))
  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 1))
  const handleSave = () => {
    toast({ title: "Lead Record Created", description: "Linked to BD pipeline with compliance tracking enabled." })
    router.push('/leads')
  }

  const fetchAiTemplate = () => {
    if (!assetType) {
      toast({ variant: "destructive", title: "Asset Type Required", description: "Select an asset type to fetch the relevant scope template." })
      return
    }
    setIsFetchingTemplate(true)
    setTimeout(() => {
      setScope(`Detailed valuation of the subject ${assetType} asset located at [Location].
Scope includes:
1. Physical inspection and photo documentation.
2. Market survey of comparable sales/rentals.
3. Analysis of replacement cost/depreciation.
4. Final valuation report as per IBBI/RICS guidelines.`)
      setIsFetchingTemplate(false)
      toast({ title: "Template Pulled", description: `Standard ${assetType} scope template applied.` })
    }, 1200)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <Link href="/leads" className="text-xs font-bold text-slate-400 hover:text-amber-500 flex items-center gap-1 mb-4 uppercase tracking-widest">
            <ArrowLeft className="w-3 h-3" /> Back to CRM Pipeline
          </Link>
          <h1 className="text-3xl font-bold font-headline text-slate-900">New Lead Intake Wizard</h1>
          <p className="text-muted-foreground">Capture multi-channel opportunities with regulatory-grade metadata.</p>
        </header>

        {/* Wizard Progress */}
        <div className="max-w-4xl mx-auto mb-8 flex justify-between px-12">
          {steps.map((step) => (
            <div key={step.id} className="flex flex-col items-center gap-2 relative group">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all",
                currentStep >= step.id ? "bg-amber-500 border-amber-500 text-slate-900 shadow-lg shadow-amber-500/20" : "bg-white border-slate-200 text-slate-400"
              )}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider",
                currentStep >= step.id ? "text-amber-600" : "text-slate-400"
              )}>{step.title}</span>
              {step.id < 3 && (
                <div className={cn(
                  "absolute top-5 left-[calc(100%+8px)] w-[140px] h-0.5 bg-slate-200",
                  currentStep > step.id && "bg-amber-500"
                )} />
              )}
            </div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto pb-20">
          {currentStep === 1 && (
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Step 1: Client & Engagement Context</CardTitle>
                <CardDescription>Capture the origin and professional details of the potential client.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Lead Source</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Source" /></SelectTrigger>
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
                  <Input placeholder="e.g. Skyline Infrastructure Ltd." />
                </div>
                <div className="space-y-2">
                  <Label>Primary Contact Name</Label>
                  <Input placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input placeholder="+1..." />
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
            <Card className="border-none shadow-sm">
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
                  className="gap-2 text-primary border-primary/20 hover:bg-primary/5"
                >
                  {isFetchingTemplate ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  AI Scope Suggestion
                </Button>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Primary Asset Type</Label>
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
              <Card className="border-none shadow-sm bg-amber-50 border-l-4 border-l-amber-500">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-500" />
                    <CardTitle className="text-lg font-headline text-amber-900">AI Intelligence Review</CardTitle>
                  </div>
                  <CardDescription className="text-amber-700/70">AI suggests similar past clients and assignments based on lead profile.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-amber-700 flex items-center gap-2">
                      <History className="w-3 h-3" /> Similar Historical Assignments
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      <div className="bg-white p-3 rounded border border-amber-200 flex justify-between items-center group hover:border-amber-400 transition-colors">
                        <div>
                          <p className="text-sm font-bold">Valuation of IT Park - Sector 45 (2023)</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Matched on: Asset Type & Purpose</p>
                        </div>
                        <span className="text-xs font-bold font-mono text-amber-600">$12,500 Fee</span>
                      </div>
                      <div className="bg-white p-3 rounded border border-amber-200 flex justify-between items-center group hover:border-amber-400 transition-colors">
                        <div>
                          <p className="text-sm font-bold">Commercial Portfolio - Metro Bank (2022)</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Matched on: Client Profile</p>
                        </div>
                        <span className="text-xs font-bold font-mono text-amber-600">$18,000 Fee</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-white rounded border border-amber-200 border-l-4 border-l-amber-500 shadow-sm">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-2 flex items-center gap-2">
                      <Bot className="w-3 h-3" /> Recommended Fee Structure
                    </h4>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-amber-900">$15,000 - $17,500</span>
                      <span className="text-[10px] font-bold text-slate-500 mb-1">Based on historical asset scale and scope complexity.</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Compliance Conflict Check</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <ShieldCheck className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="text-sm font-bold text-green-900">Independence Verified</p>
                      <p className="text-xs text-green-700">No active engagements or historical conflicts found for this client/asset combination.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 flex justify-between">
            <Button variant="ghost" onClick={handleBack} disabled={currentStep === 1} className="font-bold text-slate-400 uppercase tracking-widest text-xs">
              <ArrowLeft className="w-4 h-4 mr-2" /> Previous Step
            </Button>
            <div className="flex gap-3">
              <Link href="/leads">
                <Button variant="outline" className="font-bold uppercase tracking-widest text-xs">Discard</Button>
              </Link>
              {currentStep < 3 ? (
                <Button onClick={handleNext} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-widest text-xs px-8">
                  Next Step <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handleSave} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold uppercase tracking-widest text-xs px-8">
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
