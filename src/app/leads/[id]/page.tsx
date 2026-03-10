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
  Trash2,
  RefreshCw,
  Printer,
  ShieldCheck,
  UserCheck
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
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDraftingLetter, setIsDraftingLetter] = useState(false)
  const [isNotifyingAdmin, setIsNotifyingAdmin] = useState(false)
  const [engagementLetter, setEngagementLetter] = useState<AiEngagementLetterOutput | null>(null)
  const [editableLetterContent, setEditableLetterContent] = useState<string>("")
  const [quoteStatus, setQuoteStatus] = useState<string>(lead.status === 'Won' ? 'Accepted' : 'Sent')
  const [isLossDialogOpen, setIsLossDialogOpen] = useState(false)
  const [lossReason, setLossReason] = useState("")

  // Quotation Builder State
  const [quotes, setQuotes] = useState(mockQuotations.filter(q => q.leadId === lead.id))
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0)

  useEffect(() => {
    setMounted(true)
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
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
          amount: s.estimatedCharge.includes('₹') ? s.estimatedCharge : `₹${s.estimatedCharge.replace('$', '')}` 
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
      setEditableLetterContent(result.letterContent)
      toast({ title: "Engagement Letter Drafted", description: "AI has generated the draft EL from confirmed scope." })
    } catch (error) {
      toast({ variant: "destructive", title: "Drafting Failed" })
    } finally {
      setIsDraftingLetter(false)
    }
  }

  const handleNotifyAdmin = () => {
    setIsNotifyingAdmin(true)
    setTimeout(() => {
      setIsNotifyingAdmin(false)
      toast({
        title: "Admin Notified",
        description: "Request to initialize Job Card has been sent to the Operations Admin.",
      })
    }, 1500)
  }

  const handleExportPdf = () => {
    toast({ 
      title: "Exporting Document", 
      description: "Converting your edited engagement letter to PDF format." 
    })
    window.print()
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

  const isAdmin = currentUser?.role === 'admin'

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
                  <Button variant="outline" className="text-destructive hover:bg-destructive/10 h-10 px-6 font-bold uppercase text-[10px] tracking-widest">Mark Lost</Button>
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
                  "bg-green-600 hover:bg-green-700 font-bold uppercase text-xs tracking-widest h-10 px-6 gap-2 transition-all shadow-lg shadow-green-600/20",
                  quoteStatus !== 'Accepted' && "opacity-50 grayscale cursor-not-allowed shadow-none"
                )}
              >
                {isDraftingLetter ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Win Lead & Draft EL
              </Button>
            </div>
          </div>
        </header>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted/50 border shadow-sm w-fit justify-start h-auto p-1.5 gap-2 rounded-xl">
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
              <Card className="lg:col-span-2 border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Scope & Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-secondary/20 p-6 rounded-xl border text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {lead.requirements}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border bg-card shadow-sm">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Regulatory Body</p>
                      <p className="text-sm font-semibold">{lead.regulatoryBody || 'IBBI'}</p>
                    </div>
                    <div className="p-4 rounded-xl border bg-card shadow-sm">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Service Line</p>
                      <p className="text-sm font-semibold">{lead.assetType}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Lead Attribution</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Source</span>
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] font-bold">{lead.source}</Badge>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Pipeline Status</span>
                    <Badge className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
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
                  className="w-full bg-primary hover:bg-primary/90 gap-2 uppercase text-[10px] font-bold h-11 shadow-lg shadow-primary/20"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
                  Generate AI Proposal Draft
                </Button>
                
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2 py-2 border-b">Quotation Versions</h4>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {quotes.map((q, idx) => (
                      <button 
                        key={q.id}
                        onClick={() => setActiveQuoteIndex(idx)}
                        className={cn(
                          "w-full flex items-center justify-between p-4 border rounded-xl transition-all text-left",
                          activeQuoteIndex === idx ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm" : "bg-card hover:bg-secondary/20"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <FileText className={cn("w-5 h-5", activeQuoteIndex === idx ? "text-primary" : "text-muted-foreground")} />
                          <div>
                            <p className="text-xs font-bold">Version {q.version}</p>
                            <p className="text-[10px] text-muted-foreground">Issued: {mounted ? new Date(q.createdAt).toLocaleDateString() : '...'}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-[8px] uppercase font-bold px-1.5">{q.status}</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Quotation Builder */}
              <div className="lg:col-span-2">
                {activeQuote ? (
                  <Card className="border-accent/40 shadow-xl overflow-hidden bg-card">
                    <CardHeader className="bg-accent/5 border-b flex flex-row items-center justify-between py-6">
                      <div>
                        <CardTitle className="text-xl font-headline text-accent">Quotation V{activeQuote.version}</CardTitle>
                        <CardDescription className="text-xs font-medium">Finalize fee schedule and technical scope.</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-9 px-4 text-[10px] uppercase font-bold border-accent/20 text-accent hover:bg-accent/10" onClick={() => handleStatusUpdate("Sent")}>
                          <Send className="w-3.5 h-3.5 mr-1.5" /> Mark Sent
                        </Button>
                        <Button size="sm" className="h-9 px-4 text-[10px] uppercase font-bold bg-green-600 hover:bg-green-700 shadow-md shadow-green-600/20" onClick={() => handleStatusUpdate("Accepted")}>
                          <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Accept & Win
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-8 space-y-8">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h5 className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest border-l-2 border-primary pl-2">Service Fee Breakdown</h5>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-7 text-[10px] uppercase text-primary font-bold hover:bg-primary/10"
                            onClick={handleAddQuoteItem}
                          >
                            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add New Service
                          </Button>
                        </div>
                        <div className="space-y-1">
                          {activeQuote.feeBreakdown?.map((item, i) => (
                            <div key={i} className="flex justify-between items-center text-xs p-3 rounded-lg border border-transparent hover:border-border hover:bg-muted/30 group transition-all">
                              <div className="flex-1">
                                <Input 
                                  value={item.service} 
                                  onChange={(e) => handleUpdateQuoteItem(i, 'service', e.target.value)}
                                  className="h-8 text-sm font-bold p-0 border-none shadow-none focus-visible:ring-0 bg-transparent" 
                                />
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="relative">
                                  <Input 
                                    value={item.amount} 
                                    onChange={(e) => handleUpdateQuoteItem(i, 'amount', e.target.value)}
                                    className="h-8 text-sm font-mono font-bold text-right w-28 p-0 border-none shadow-none focus-visible:ring-0 bg-transparent pr-1" 
                                  />
                                </div>
                                <button 
                                  onClick={() => handleRemoveQuoteItem(i)}
                                  className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all p-1 hover:bg-destructive/10 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center p-6 bg-primary/10 rounded-2xl border border-primary/20 shadow-inner">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-primary tracking-widest mb-1 block">Total Agreed Fee</span>
                          <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-tight">Plus statutory GST (18%)</p>
                        </div>
                        <div className="text-right">
                          <span className="text-3xl font-bold text-primary tracking-tighter">{activeQuote.totalAmount}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-20 text-center bg-slate-50 dark:bg-slate-900/20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <Bot className="w-16 h-16 text-slate-300 mb-6" />
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Active Quotation</h3>
                    <p className="text-sm text-slate-500 mb-8 max-w-xs mx-auto">Use the AI engine to generate a professional fee proposal based on the lead requirements.</p>
                    <Button onClick={runAiProposalDrafting} disabled={isGenerating} className="bg-primary px-8 h-11 font-bold uppercase text-xs tracking-widest">
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Bot className="w-4 h-4 mr-2" />}
                      Start AI Proposal Engine
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="engagement">
            {engagementLetter ? (
              <Card className="border-green-200 bg-white dark:bg-slate-950 shadow-2xl overflow-hidden print:shadow-none print:border-none">
                <CardHeader className="flex flex-row items-center justify-between border-b bg-green-50/30 dark:bg-green-950/10 py-6 px-8 print:hidden">
                  <div>
                    <CardTitle className="text-xl font-headline flex items-center gap-2 text-green-700">
                      <FileCheck className="w-6 h-6" /> Engagement Letter Draft
                    </CardTitle>
                    <CardDescription className="text-xs font-medium">Fully editable. AI-generated content based on {lead.regulatoryBody || 'IBBI'} standards.</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2 text-[10px] font-bold uppercase h-9 px-4 border-primary text-primary hover:bg-primary/10"
                      onClick={handleExportPdf}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export PDF
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2 text-[10px] font-bold uppercase h-9 px-4 border-green-600/30 text-green-600 hover:bg-green-600/10"
                      onClick={runEngagementLetterDrafting}
                      disabled={isDraftingLetter}
                    >
                      {isDraftingLetter ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      Re-draft with AI
                    </Button>
                    
                    {isAdmin ? (
                      <Button 
                        size="sm" 
                        className="bg-primary hover:opacity-90 gap-2 text-[10px] font-bold uppercase h-9 px-4 shadow-lg shadow-primary/20" 
                        onClick={() => router.push('/assignments/new')}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Initialize Live Job Card
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        className="bg-indigo-600 hover:bg-indigo-700 gap-2 text-[10px] font-bold uppercase h-9 px-4 shadow-lg shadow-indigo-600/20" 
                        onClick={handleNotifyAdmin}
                        disabled={isNotifyingAdmin}
                      >
                        {isNotifyingAdmin ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                        Notify Admin for Onboarding
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="max-h-[700px] overflow-y-auto p-12 bg-slate-50/50 dark:bg-slate-900/30 print:max-h-none print:p-0 print:bg-white">
                    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border shadow-sm print:shadow-none print:border-none">
                      <Textarea 
                        value={editableLetterContent}
                        onChange={(e) => setEditableLetterContent(e.target.value)}
                        className="w-full p-12 font-serif text-[15px] leading-relaxed min-h-[1000px] text-slate-800 dark:text-slate-200 focus-visible:ring-0 resize-none border-none outline-none bg-transparent"
                        placeholder="Drafting engagement letter content..."
                      />
                    </div>
                  </div>
                  <div className="p-8 border-t bg-card print:hidden">
                    <h5 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 border-l-2 border-green-600 pl-2">Mandatory Compliance Clauses (Auto-Included)</h5>
                    <div className="flex flex-wrap gap-2">
                      {engagementLetter.mandatoryClausesIncluded.map((clause, idx) => (
                        <Badge key={idx} variant="secondary" className="text-[9px] uppercase font-bold py-1.5 px-3 bg-green-50 text-green-700 border border-green-100 hover:bg-green-100">{clause}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="p-20 text-center bg-slate-50 dark:bg-slate-900/20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 shadow-inner">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
                  <FileText className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Engagement Letter Generator</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mb-10 leading-relaxed font-medium">
                  Formal engagement letters are auto-generated once a quotation reaches the "Accepted" stage. The AI ensures all {lead.regulatoryBody || 'IBBI'} standards are met.
                </p>
                {quoteStatus === 'Accepted' ? (
                  <Button onClick={runEngagementLetterDrafting} disabled={isDraftingLetter} className="bg-primary hover:bg-primary/90 gap-2 uppercase text-xs font-bold tracking-widest h-12 px-10 shadow-xl shadow-primary/20 transition-all hover:scale-105">
                    {isDraftingLetter ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
                    Generate Formal Engagement Letter
                  </Button>
                ) : (
                  <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-200 dark:border-amber-900 max-w-md mx-auto inline-flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <p className="text-xs text-amber-800 dark:text-amber-400 font-bold uppercase tracking-tight">Lead must be "Accepted" before drafting EL</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
