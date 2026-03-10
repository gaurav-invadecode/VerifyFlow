
"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { 
  Bot, 
  ArrowLeft, 
  Save, 
  FileCheck, 
  Calculator, 
  History, 
  ShieldCheck,
  Zap,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  FileSpreadsheet,
  RotateCcw,
  Lock
} from "lucide-react"
import { mockAssignments } from "@/app/lib/mock-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { aiNarrativeDrafting } from "@/ai/flows/ai-narrative-drafting-flow"
import { aiRegulatoryComplianceReview, AiRegulatoryComplianceReviewOutput } from "@/ai/flows/ai-regulatory-compliance-review-flow"

export default function ReportPreparationPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [isLocked, setIsLocked] = useState(assignment.isLocked)
  
  const [isDrafting, setIsDrafting] = useState<string | null>(null)
  const [isReviewing, setIsReviewing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isModelLoading, setIsModelLoading] = useState(false)
  const [isModelInitialized, setIsModelInitialized] = useState(false)
  const [complianceResults, setComplianceResults] = useState<AiRegulatoryComplianceReviewOutput | null>(null)
  const [activeTab, setActiveTab] = useState("narrative")
  
  const [valuationValues, setValuationValues] = useState({
    market: 42000000,
    cost: 38500000,
    income: 40000000,
    marketWeight: 60,
    costWeight: 40
  })

  const [narratives, setNarratives] = useState([
    { title: 'Asset Description', content: 'Detailed technical description of the subject asset.', status: 'Draft' },
    { title: 'Market Analysis', content: 'Comprehensive review of Sector 45 land indices and neighboring commercial transactions.', status: 'Draft' },
    { title: 'Valuation Methodology', content: 'Multi-approach reconciliation leveraging Comparative and Cost methods.', status: 'Draft' },
    { title: 'Documents Referred', content: 'Ownership deeds dated Jan 2024, Land Tax receipts, and Sanctioned plans.', status: 'Draft' },
  ])

  const finalValue = (valuationValues.market * (valuationValues.marketWeight / 100)) + 
                     (valuationValues.cost * (valuationValues.costWeight / 100));

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  }

  const handleAiDraft = async (title: string, index: number) => {
    if (isLocked) return
    setIsDrafting(title)
    try {
      const result = await aiNarrativeDrafting({
        sectionTitle: title,
        assignmentData: {
          assetType: assignment.assetType,
          client: assignment.clientName,
          siteNotes: assignment.siteVisit?.notes || ''
        },
        templateContent: "Adhere to IVS and RICS standards for transparency and objectivity."
      })
      
      const newNarratives = [...narratives]
      newNarratives[index] = { 
        ...newNarratives[index], 
        content: result.draftedNarrative, 
        status: 'AI Suggested' 
      }
      setNarratives(newNarratives)
      toast({ title: "Narrative Drafted", description: `AI generated content for ${title}` })
    } catch (error) {
      toast({ variant: "destructive", title: "AI Drafting Failed" })
    } finally {
      setIsDrafting(null)
    }
  }

  const runComplianceCheck = async () => {
    setIsReviewing(true)
    const fullContent = narratives.map(n => `## ${n.title}\n${n.content}`).join('\n\n')
    try {
      const result = await aiRegulatoryComplianceReview({
        reportContent: fullContent,
        regulatoryGuidelines: "IBBI Valuation Standards & IVS 2024",
        internalComplianceRules: "No valuation summary should be missing. All site photos must be referenced."
      })
      setComplianceResults(result)
    } catch (error) {
      toast({ variant: "destructive", title: "Compliance Review Failed" })
    } finally {
      setIsReviewing(false)
    }
  }

  const handleInitializeModel = () => {
    if (isLocked) return
    setIsModelLoading(true)
    setTimeout(() => {
      setIsModelInitialized(true)
      setIsModelLoading(false)
      toast({
        title: "Model Initialized",
        description: `Technical valuation parameters for ${assignment.assetType} loaded.`
      })
    }, 1500)
  }

  const handlePushToNarrative = () => {
    if (isLocked) return
    const summaryText = `
VALUATION CONCLUSION & DETERMINATION
------------------------------------
Based on the technical analysis and market data indices reviewed for this assignment, the following valuation determinations were reached:

1. Market Approach (Comparison Method): ${formatCurrency(valuationValues.market)}
2. Cost Approach (Depreciated Replacement): ${formatCurrency(valuationValues.cost)}
3. Income Approach (Capitalization Method): ${formatCurrency(valuationValues.income)}

Weighted Determination:
The subject asset value is derived using a weighted reconciliation of the Market Approach (${valuationValues.marketWeight}%) and Cost Approach (${valuationValues.costWeight}%). 

FINAL OPINION OF VALUE: ${formatCurrency(finalValue)}
(Audit Anchor Hash: 0x8f2a...c91)
    `.trim();

    const newNarratives = narratives.map(n => {
      if (n.title === 'Valuation Methodology') {
        return {
          ...n,
          content: n.content ? `${n.content}\n\n${summaryText}` : summaryText,
          status: 'Model Integrated'
        }
      }
      return n
    })

    setNarratives(newNarratives)
    setActiveTab("narrative")
    toast({
      title: "Model Data Pushed",
      description: "Technical conclusion has been integrated into the Valuation Methodology narrative."
    })
  }

  const handleResetModel = () => {
    if (isLocked) return
    setValuationValues({
      market: 42000000,
      cost: 38500000,
      income: 40000000,
      marketWeight: 60,
      costWeight: 40
    })
    setIsModelInitialized(false)
    toast({
      title: "Model Session Reset",
      description: "Valuation parameters and initialization state have been cleared."
    })
  }

  const handleRelinkSource = () => {
    if (isLocked) return
    setIsModelLoading(true)
    setTimeout(() => {
      setIsModelLoading(false)
      toast({
        title: "Source Synchronized",
        description: "Excel model data has been refreshed and re-linked to current inputs."
      })
    }, 1200)
  }

  const handleSaveDraft = () => {
    if (isLocked) return
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      toast({
        title: "Draft Saved",
        description: "Your technical report changes have been synchronized with the immutable audit trail."
      })
    }, 1000)
  }

  const handleReadyForReview = () => {
    if (isLocked) return
    const isAnyEmpty = narratives.some(n => !n.content.trim())
    if (isAnyEmpty) {
      toast({
        variant: "destructive",
        title: "Incomplete Narrative",
        description: "Please ensure all mandatory sections are drafted before submitting for review."
      })
      return
    }

    setIsSubmitting(true)
    
    setTimeout(() => {
      setIsSubmitting(false)
      toast({
        title: "Workflow Advanced",
        description: "Draft has been locked and submitted to the Chief Engineer for technical sign-off."
      })
      router.push(`/assignments/${assignment.id}`)
    }, 1500)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex justify-between items-end">
          <div>
            <Button variant="ghost" size="sm" className="mb-4 -ml-2" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Assignment
            </Button>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold border border-primary/20">
                REPORT MODE
              </span>
              <span className="text-muted-foreground text-xs uppercase font-mono">/ Job ID: {assignment.id}</span>
              {isLocked && <Badge className="bg-slate-900 text-white gap-1 ml-2"><Lock className="w-3 h-3" /> Locked</Badge>}
            </div>
            <h1 className="text-3xl font-bold font-headline text-primary">Technical Report Workspace</h1>
            <p className="text-muted-foreground font-medium">Drafting for: {assignment.title}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2" onClick={runComplianceCheck} disabled={isReviewing || isSubmitting}>
              {isReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              Compliance Check
            </Button>
            <Button className="gap-2 bg-accent hover:opacity-90" onClick={handleSaveDraft} disabled={isSubmitting || isLocked}>
              <Save className="w-4 h-4" /> {isLocked ? "Draft Locked" : "Save Final Draft"}
            </Button>
          </div>
        </header>

        {isLocked && (
          <Alert className="mb-8 border-slate-900 bg-slate-50">
            <Lock className="w-5 h-5 text-slate-900" />
            <AlertTitle className="font-bold text-slate-900">Amendment Lock Active</AlertTitle>
            <AlertDescription className="text-xs text-slate-600">
              The client has provided Print-OK for Version {assignment.versionNumber}.0. To maintain the factual integrity of the signed report, further edits to the narrative or valuation model are disabled.
            </AlertDescription>
          </Alert>
        )}

        {complianceResults && (
          <Alert className={cn(
            "mb-8",
            complianceResults.complianceIssues.length > 0 ? "border-yellow-200 bg-yellow-50" : "border-green-200 bg-green-50"
          )}>
            <div className="flex items-start gap-4">
              {complianceResults.complianceIssues.length > 0 ? 
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-1" /> : 
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-1" />
              }
              <div>
                <AlertTitle className="font-bold">
                  {complianceResults.complianceIssues.length > 0 
                    ? `Regulatory Review: ${complianceResults.complianceIssues.length} Potential Issues` 
                    : "Compliance Check Passed"}
                </AlertTitle>
                <AlertDescription className="text-sm">
                  {complianceResults.summary}
                </AlertDescription>
                {complianceResults.complianceIssues.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {complianceResults.complianceIssues.map((issue, idx) => (
                      <div key={idx} className="bg-white p-3 rounded border border-yellow-200 shadow-sm">
                        <div className="flex justify-between mb-1">
                          <span className="text-[10px] font-bold uppercase text-yellow-700">{issue.relevantRule}</span>
                          <Badge variant="outline" className="text-[8px] uppercase">{issue.severity}</Badge>
                        </div>
                        <p className="text-xs font-semibold mb-1">{issue.issueDescription}</p>
                        <p className="text-[10px] text-muted-foreground italic">Action: {issue.suggestedAction}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border w-fit justify-start h-12 p-1 gap-2 rounded-xl">
            <TabsTrigger value="narrative" className="gap-2 px-6"><Bot className="w-4 h-4" /> Narrative Drafting</TabsTrigger>
            <TabsTrigger value="valuation" className="gap-2 px-6"><Calculator className="w-4 h-4" /> Valuation Modeling</TabsTrigger>
            <TabsTrigger value="audit" className="gap-2 px-6"><History className="w-4 h-4" /> Revision History</TabsTrigger>
          </TabsList>

          <TabsContent value="narrative">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3 space-y-6">
                {narratives.map((section, idx) => (
                  <Card key={section.title} className="relative group overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between bg-secondary/10 pb-4">
                      <div>
                        <CardTitle className="text-sm font-bold uppercase tracking-wider">{section.title}</CardTitle>
                        <CardDescription className="text-[10px]">
                          Status: <span className={cn(
                            "font-bold",
                            section.status === 'AI Suggested' || section.status === 'Model Integrated' ? "text-accent" : "text-muted-foreground"
                          )}>{section.status}</span>
                        </CardDescription>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2 bg-white" 
                        onClick={() => handleAiDraft(section.title, idx)}
                        disabled={isDrafting === section.title || isSubmitting || isLocked}
                      >
                        {isDrafting === section.title ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-3 h-3 text-accent" />}
                        AI Draft
                      </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                      <Textarea 
                        value={section.content} 
                        onChange={(e) => {
                          const newNarratives = [...narratives]
                          newNarratives[idx].content = e.target.value
                          newNarratives[idx].status = 'Draft'
                          setNarratives(newNarratives)
                        }}
                        className="min-h-[200px] border-none focus-visible:ring-0 rounded-none p-6 text-sm leading-relaxed"
                        placeholder={`Start drafting the ${section.title}...`}
                        disabled={isSubmitting || isLocked}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-headline">Guidelines & Templates</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 rounded-lg border bg-secondary/5 space-y-2">
                      <h6 className="text-[10px] font-bold text-primary uppercase">Active Service Line</h6>
                      <p className="text-xs font-semibold">{assignment.assetType}</p>
                    </div>
                    <div className="p-3 rounded-lg border bg-secondary/5 space-y-2">
                      <h6 className="text-[10px] font-bold text-primary uppercase">Mandatory Disclosures</h6>
                      <ul className="text-[10px] space-y-1 text-muted-foreground list-disc pl-4">
                        <li>Purpose of valuation</li>
                        <li>Limiting conditions</li>
                        <li>Statement of independence</li>
                        <li>Compliance with IVS/IBBI</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card className={cn(
                  "text-white",
                  isLocked ? "bg-slate-800" : "bg-primary"
                )}>
                  <CardHeader>
                    <CardTitle className="text-sm">
                      {isLocked ? "Approved Version Locked" : "Human Review Sign-off"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-[10px] text-primary-foreground/80 leading-relaxed">
                      {isLocked 
                        ? "This report has received final Print-OK and is currently locked for dispatch. Amendments are disabled."
                        : "AI suggestions are provided for efficiency. Final professional judgment and factual accuracy reside with the signing engineer."
                      }
                    </p>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="w-full gap-2 font-bold text-primary hover:bg-secondary/90 transition-all"
                      onClick={handleReadyForReview}
                      disabled={isSubmitting || isLocked}
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <FileCheck className="w-4 h-4" />
                      )}
                      {isLocked ? "Workflow Complete" : isSubmitting ? "Submitting..." : "Ready for Review"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="valuation">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline">Valuation Summary Calculation</CardTitle>
                  <CardDescription>Multi-approach weighting for final value estimation.</CardDescription>
                </div>
                {isModelInitialized && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2 border-primary text-primary font-bold uppercase text-[10px]"
                    onClick={handleRelinkSource}
                    disabled={isModelLoading || isLocked}
                  >
                    {isModelLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileSpreadsheet className="w-3 h-3" />}
                    Re-link Excel Source
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {!isModelInitialized && !isLocked ? (
                  <div className="bg-slate-50 dark:bg-slate-900/20 p-12 rounded-lg border-2 border-dashed flex flex-col items-center justify-center text-center">
                    <Calculator className="w-12 h-12 text-muted-foreground mb-4" />
                    <h4 className="text-lg font-bold mb-2">Valuation Model Not Configured</h4>
                    <p className="text-sm text-muted-foreground max-w-sm mb-8">
                      Connect your {assignment.assetType} specific Excel model or use our integrated DCF/Market approach calculator.
                    </p>
                    <Button 
                      variant="outline" 
                      className="gap-2 px-8 h-11 font-bold uppercase tracking-widest text-xs" 
                      onClick={handleInitializeModel}
                      disabled={isModelLoading}
                    >
                      {isModelLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                      Initialize Valuation Model
                    </Button>
                  </div>
                ) : (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary border-b pb-2">
                          <TrendingUp className="w-4 h-4" /> Technical Approach Inputs
                        </div>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Market Approach (Comparison Method)</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-2.5 text-muted-foreground font-bold">₹</span>
                              <Input 
                                type="number" 
                                value={valuationValues.market} 
                                onChange={(e) => setValuationValues({...valuationValues, market: Number(e.target.value)})}
                                className="pl-8 font-mono font-bold" 
                                disabled={isLocked}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Cost Approach (Depreciated Replacement)</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-2.5 text-muted-foreground font-bold">₹</span>
                              <Input 
                                type="number" 
                                value={valuationValues.cost} 
                                onChange={(e) => setValuationValues({...valuationValues, cost: Number(e.target.value)})}
                                className="pl-8 font-mono font-bold" 
                                disabled={isLocked}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Income Approach (Capitalization Method)</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-2.5 text-muted-foreground font-bold">₹</span>
                              <Input 
                                type="number" 
                                value={valuationValues.income} 
                                onChange={(e) => setValuationValues({...valuationValues, income: Number(e.target.value)})}
                                className="pl-8 font-mono font-bold" 
                                disabled={isLocked}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-primary/5 p-8 rounded-xl border border-primary/20 flex flex-col justify-between">
                        <div className="space-y-6">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-primary border-b border-primary/10 pb-2">Weighted Determination</h4>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-muted-foreground font-medium">Market Weight ({valuationValues.marketWeight}%)</span>
                              <span className="font-bold font-mono">{formatCurrency(valuationValues.market * (valuationValues.marketWeight / 100))}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-muted-foreground font-medium">Cost Weight ({valuationValues.costWeight}%)</span>
                              <span className="font-bold font-mono">{formatCurrency(valuationValues.cost * (valuationValues.costWeight / 100))}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-8 mt-8 border-t border-primary/20">
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-[10px] font-bold uppercase text-primary mb-1 tracking-widest">Final Opinion of Value</p>
                              <p className="text-4xl font-bold tracking-tighter text-foreground">{formatCurrency(finalValue)}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge className="bg-green-600 uppercase text-[8px] font-bold tracking-widest">Balanced Opinion</Badge>
                              <p className="text-[9px] text-muted-foreground font-mono">HASH: 0x8f2a...c91</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-8 pt-6 border-t flex justify-end gap-3">
                      <Button variant="outline" className="text-xs font-bold uppercase h-10 px-6 gap-2" onClick={handleResetModel} disabled={isLocked}>
                        <RotateCcw className="w-3 h-3" /> Discard & Reset
                      </Button>
                      <Button 
                        className="bg-primary hover:opacity-90 font-bold uppercase text-xs h-10 px-8 shadow-lg shadow-primary/20"
                        onClick={handlePushToNarrative}
                        disabled={isLocked}
                      >
                        {isLocked ? "Calculation Locked" : "Confirm & Push to Narrative"}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
