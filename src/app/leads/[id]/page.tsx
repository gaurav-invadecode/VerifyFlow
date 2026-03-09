
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Bot, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Loader2,
  XCircle,
  MessageSquare,
  Zap,
  CheckCircle,
  Download,
  FileCheck,
  Plus,
  History,
  Trash2
} from "lucide-react"
import { mockLeads, mockQuotations, mockClients } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { aiFeeProposalDrafting, AiFeeProposalDraftingOutput } from "@/ai/flows/ai-fee-proposal-drafting-flow"
import { aiEngagementLetterDrafting, AiEngagementLetterOutput } from "@/ai/flows/ai-engagement-letter-flow"
import { useToast } from "@/hooks/use-toast"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const lead = mockLeads.find(l => l.id === params.id) || mockLeads[0]
  
  const [mounted, setMounted] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDraftingLetter, setIsDraftingLetter] = useState(false)
  const [engagementLetter, setEngagementLetter] = useState<AiEngagementLetterOutput | null>(null)
  const [quoteStatus, setQuoteStatus] = useState<string>("Sent")
  const [isLossDialogOpen, setIsLossDialogOpen] = useState(false)
  const [lossReason, setLossReason] = useState("")

  // Quotation Builder State
  const [quotes, setQuotes] = useState(mockQuotations.filter(q => q.leadId === lead.id))
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0)

  useEffect(() => {
    setMounted(true)
  }, [])

  const activeQuote = quotes[activeQuoteIndex]

  const recalculateTotal = (breakdown: { service: string; amount: string }[]) => {
    const total = breakdown.reduce((acc, curr) => {
      const val = parseInt(curr.amount.replace(/[^\d]/g, '')) || 0
      return acc + val
    }, 0)
    return `₹${total.toLocaleString()}`
  }

  const handleAddQuoteItem = () => {
    if (!activeQuote) return
    const newQuotes = [...quotes]
    const quote = { ...newQuotes[activeQuoteIndex] }
    quote.feeBreakdown = [...(quote.feeBreakdown || []), { service: "New Service", amount: "₹0" }]
    quote.totalAmount = recalculateTotal(quote.feeBreakdown)
    newQuotes[activeQuoteIndex] = quote
    setQuotes(newQuotes)
  }

  const handleUpdateQuoteItem = (itemIndex: number, field: 'service' | 'amount', value: string) => {
    if (!activeQuote) return
    const newQuotes = [...quotes]
    const quote = { ...newQuotes[activeQuoteIndex] }
    const newBreakdown = [...(quote.feeBreakdown || [])]
    newBreakdown[itemIndex] = { ...newBreakdown[itemIndex], [field]: value }
    quote.feeBreakdown = newBreakdown
    quote.totalAmount = recalculateTotal(newBreakdown)
    newQuotes[activeQuoteIndex] = quote
    setQuotes(newQuotes)
  }

  const handleRemoveQuoteItem = (itemIndex: number) => {
    if (!activeQuote) return
    const newQuotes = [...quotes]
    const quote = { ...newQuotes[activeQuoteIndex] }
    const newBreakdown = (quote.feeBreakdown || []).filter((_, i) => i !== itemIndex)
    quote.feeBreakdown = newBreakdown
    quote.totalAmount = recalculateTotal(newBreakdown)
    newQuotes[activeQuoteIndex] = quote
    setQuotes(newQuotes)
  }

  const runAiProposalDrafting = async () => {
    setIsGenerating(true)
    try {
      const result = await aiFeeProposalDrafting({
        clientName: lead.clientName,
        clientRequirements: lead.requirements,
        assetType: lead.assetType
      })
      
      const newQuote = {
        id: `q-${Date.now()}`,
        leadId: lead.id,
        version: quotes.length + 1,
        totalAmount: result.estimatedTotal.replace('$', '₹'),
        status: 'Draft' as const,
        createdAt: new Date().toISOString(),
        feeBreakdown: result.serviceBreakdown.map(s => ({ 
          service: s.serviceName, 
          amount: s.estimatedCharge.includes('₹') ? s.estimatedCharge : `₹${s.estimatedCharge}` 
        }))
      }
      
      setQuotes([newQuote, ...quotes])
      setActiveQuoteIndex(0)
      toast({ title: "AI Quotation Generated", description: "A new draft has been added to the history." })
    } catch (error) {
      toast({ variant: "destructive", title: "AI Drafting Failed" })
    } finally {
      setIsGenerating(false)
    }
  }

  const runEngagementLetterDrafting = async () => {
    setIsDraftingLetter(true)
    try {
      const result = await aiEngagementLetterDrafting({
        clientName: lead.clientName,
        assetTitle: `Valuation of ${lead.assetType} Asset`,
        scopeDescription: lead.requirements,
        agreedFee: quotes[activeQuoteIndex]?.totalAmount || "₹12,500",
        regulatoryBody: lead.regulatoryBody || "IBBI"
      })
      setEngagementLetter(result)
      toast({ title: "Engagement Letter Drafted", description: "AI has generated the draft EL from confirmed scope." })
    } catch (error) {
      toast({ variant: "destructive", title: "Drafting Failed" })
    } finally {
      setIsDraftingLetter(false)
    }
  }

  const handleStatusUpdate = (status: string) => {
    setQuoteStatus(status)
    toast({ title: `Lead Status: ${status}`, description: `The lead has been marked as ${status}.` })
  }

  const handleMarkLost = () => {
    handleStatusUpdate("Lost")
    setIsLossDialogOpen(false)
  }

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <Link href="/leads" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Funnel
          </Link>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 rounded bg-accent/10 text-accent text-[10px] font-bold border border-accent/20">
                  LEAD ID: {lead.id.toUpperCase()}
                </span>
                <span className="text-muted-foreground text-xs font-mono uppercase">/ {lead.assetType}</span>
              </div>
              <h1 className="text-3xl font-bold font-headline text-primary">{lead.clientName}</h1>
              <p className="text-muted-foreground font-medium">Contact: {lead.contactPerson} ({lead.email})</p>
            </div>
            <div className="flex gap-2">
              <Dialog open={isLossDialogOpen} onOpenChange={setIsLossDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="text-destructive hover:bg-destructive/10">Mark Lost</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Mark Lead as Lost</DialogTitle>
                    <DialogDescription>Select the primary reason for losing this opportunity for win/loss analysis.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Loss Reason Code</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Select reason" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="price">Price Too High</SelectItem>
                          <SelectItem value="timeline">Timeline Mismatch</SelectItem>
                          <SelectItem value="competitor">Lost to Competitor</SelectItem>
                          <SelectItem value="compliance">Compliance Conflict</SelectItem>
                          <SelectItem value="internal">Project Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Additional Details</Label>
                      <Textarea 
                        placeholder="Provide details for strategic review..." 
                        value={lossReason}
                        onChange={(e) => setLossReason(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsLossDialogOpen(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={handleMarkLost}>Confirm Loss</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button 
                onClick={runEngagementLetterDrafting}
                disabled={quoteStatus !== 'Accepted' || isDraftingLetter}
                className={cn(
                  "bg-green-600 hover:bg-green-700 font-bold uppercase text-xs tracking-widest h-10 gap-2",
                  quoteStatus !== 'Accepted' && "opacity-50 grayscale cursor-not-allowed"
                )}
              >
                {isDraftingLetter ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Win Lead & Draft EL
              </Button>
            </div>
          </div>
        </header>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted/50 border shadow-sm w-full justify-start h-auto p-1.5 gap-2 rounded-xl">
            <TabsTrigger 
              value="overview" 
              className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all text-[10px] font-bold uppercase tracking-widest border border-transparent data-[state=active]:border-primary/20"
            >
              Lead Overview
            </TabsTrigger>
            <TabsTrigger 
              value="quotations" 
              className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all text-[10px] font-bold uppercase tracking-widest border border-transparent data-[state=active]:border-primary/20"
            >
              Quotation Builder
            </TabsTrigger>
            <TabsTrigger 
              value="engagement" 
              className="px-6 py-2.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all text-[10px] font-bold uppercase tracking-widest border border-transparent data-[state=active]:border-primary/20"
            >
              Engagement Letter
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Scope & Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-secondary/20 p-4 rounded border text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                    {lead.requirements}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded border">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Regulatory Body</p>
                      <p className="text-sm font-medium">{lead.regulatoryBody || 'IBBI'}</p>
                    </div>
                    <div className="p-4 rounded border">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Service Line</p>
                      <p className="text-sm font-medium">{lead.assetType}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Lead Attribution</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground uppercase font-bold tracking-tight">Source</span>
                    <Badge variant="secondary">{lead.source}</Badge>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground uppercase font-bold tracking-tight">Status</span>
                    <Badge className={cn(
                      quoteStatus === 'Accepted' ? "bg-green-600" :
                      quoteStatus === 'Lost' ? "bg-destructive" :
                      "bg-primary"
                    )}>{quoteStatus}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quotations">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quote History Sidebar */}
              <div className="space-y-4">
                <Button 
                  onClick={runAiProposalDrafting} 
                  disabled={isGenerating} 
                  className="w-full bg-primary hover:bg-primary/90 gap-2 uppercase text-[10px] font-bold"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
                  Generate AI Proposal Draft
                </Button>
                
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2">Quotation Versions</h4>
                  {quotes.map((q, idx) => (
                    <button 
                      key={q.id}
                      onClick={() => setActiveQuoteIndex(idx)}
                      className={cn(
                        "w-full flex items-center justify-between p-3 border rounded-lg transition-all text-left",
                        activeQuoteIndex === idx ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-secondary/20"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className={cn("w-4 h-4", activeQuoteIndex === idx ? "text-primary" : "text-muted-foreground")} />
                        <div>
                          <p className="text-xs font-bold">V{q.version}</p>
                          <p className="text-[10px] text-muted-foreground">Issued: {mounted ? new Date(q.createdAt).toLocaleDateString() : '...'}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[8px] uppercase">{q.status}</Badge>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Quotation Builder */}
              <div className="lg:col-span-2">
                {activeQuote ? (
                  <Card className="border-accent/40 shadow-lg">
                    <CardHeader className="bg-accent/5 border-b flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-headline text-accent">Quotation V{activeQuote.version}</CardTitle>
                        <CardDescription className="text-xs">Fee schedule and scope summary.</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-8 text-[10px] uppercase font-bold" onClick={() => handleStatusUpdate("Sent")}>
                          <Send className="w-3 h-3 mr-1" /> Mark Sent
                        </Button>
                        <Button size="sm" className="h-8 text-[10px] uppercase font-bold bg-green-600" onClick={() => handleStatusUpdate("Accepted")}>
                          <CheckCircle className="w-3 h-3 mr-1" /> Accept
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h5 className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Service Fee Breakdown</h5>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-[10px] uppercase text-primary"
                            onClick={handleAddQuoteItem}
                          >
                            <Plus className="w-3 h-3 mr-1" /> Add Item
                          </Button>
                        </div>
                        {activeQuote.feeBreakdown?.map((item, i) => (
                          <div key={i} className="flex justify-between items-center text-xs p-2 border-b group">
                            <div className="flex-1">
                              <Input 
                                value={item.service} 
                                onChange={(e) => handleUpdateQuoteItem(i, 'service', e.target.value)}
                                className="h-7 text-xs font-bold p-0 border-none shadow-none focus-visible:ring-0 bg-transparent" 
                              />
                            </div>
                            <div className="flex items-center gap-4">
                              <Input 
                                value={item.amount} 
                                onChange={(e) => handleUpdateQuoteItem(i, 'amount', e.target.value)}
                                className="h-7 text-xs font-mono text-right w-24 p-0 border-none shadow-none focus-visible:ring-0 bg-transparent" 
                              />
                              <button 
                                onClick={() => handleRemoveQuoteItem(i)}
                                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="flex justify-between items-center p-4 bg-primary/5 rounded border border-primary/10">
                        <span className="text-sm font-bold">Total Agreed Fee</span>
                        <div className="text-right">
                          <span className="text-lg font-bold text-primary">{activeQuote.totalAmount}</span>
                          <p className="text-[9px] text-muted-foreground uppercase font-bold">+ GST (18%) where applicable</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-slate-50 dark:bg-slate-900/20 rounded-lg border-2 border-dashed">
                    <Bot className="w-12 h-12 text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Active Quotation</h3>
                    <p className="text-sm text-slate-500 mb-6">Use AI to draft a preliminary fee proposal or build one manually.</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="engagement">
            {engagementLetter ? (
              <Card className="border-green-200 bg-white dark:bg-slate-950 shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                  <div>
                    <CardTitle className="text-lg font-headline flex items-center gap-2 text-green-700">
                      <FileCheck className="w-5 h-5" /> Engagement Letter Draft
                    </CardTitle>
                    <CardDescription className="text-xs">Legally verified content generated from agreed scope.</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2 text-[10px] font-bold uppercase">
                      <Download className="w-4 h-4" /> PDF Export
                    </Button>
                    <Button size="sm" className="bg-green-600 gap-2 text-[10px] font-bold uppercase" onClick={() => router.push('/assignments/new')}>
                      Initialize Live Job Card
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-10">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-8 rounded-lg border font-serif text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200 shadow-inner">
                    {engagementLetter.letterContent}
                  </div>
                  <div className="mt-8 pt-8 border-t">
                    <h5 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Mandatory Compliance Clauses (Auto-Included)</h5>
                    <div className="flex flex-wrap gap-2">
                      {engagementLetter.mandatoryClausesIncluded.map((clause, idx) => (
                        <Badge key={idx} variant="secondary" className="text-[9px] uppercase font-bold">{clause}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="p-20 text-center bg-slate-50 dark:bg-slate-900/20 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Engagement Letter Generator</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mb-8">
                  Formal engagement letters are auto-generated once a quotation reaches the "Accepted" stage.
                </p>
                {quoteStatus === 'Accepted' && (
                  <Button onClick={runEngagementLetterDrafting} disabled={isDraftingLetter} className="bg-primary hover:bg-primary/90 gap-2 uppercase text-xs font-bold tracking-widest h-12 px-8 shadow-lg">
                    {isDraftingLetter ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    Generate Formal Engagement Letter
                  </Button>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
