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
  FileCheck
} from "lucide-react"
import { mockLeads, mockQuotations, mockClients } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { aiFeeProposalDrafting, AiFeeProposalDraftingOutput } from "@/ai/flows/ai-fee-proposal-drafting-flow"
import { aiEngagementLetterDrafting, AiEngagementLetterOutput } from "@/ai/flows/ai-engagement-letter-flow"
import { useToast } from "@/hooks/use-toast"

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const lead = mockLeads.find(l => l.id === params.id) || mockLeads[0]
  const leadQuotes = mockQuotations.filter(q => q.leadId === lead.id)

  const [mounted, setMounted] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDraftingLetter, setIsDraftingLetter] = useState(false)
  const [aiDraft, setAiDraft] = useState<AiFeeProposalDraftingOutput | null>(null)
  const [engagementLetter, setEngagementLetter] = useState<AiEngagementLetterOutput | null>(null)
  const [quoteStatus, setQuoteStatus] = useState<string>("Sent")

  useEffect(() => {
    setMounted(true)
  }, [])

  const runAiDrafting = async () => {
    setIsGenerating(true)
    try {
      const result = await aiFeeProposalDrafting({
        clientName: lead.clientName,
        clientRequirements: lead.requirements,
        assetType: lead.assetType
      })
      setAiDraft(result)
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
        agreedFee: aiDraft?.estimatedTotal || "$12,500",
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

  const handleClientAccept = () => {
    setQuoteStatus("Accepted")
    toast({ title: "Quotation Accepted", description: "Client has provided digital approval." })
  }

  const handleClientNegotiate = () => {
    setQuoteStatus("Negotiating")
    toast({ title: "Revision Requested", description: "Client has requested a fee adjustment." })
  }

  const handleClientReject = () => {
    setQuoteStatus("Rejected")
    toast({ title: "Lead Lost", description: "Client has rejected the proposal." })
  }

  const conflictHits = mockClients.filter(c => 
    c.name.toLowerCase().includes(lead.clientName.toLowerCase()) || 
    c.company?.toLowerCase().includes(lead.clientName.toLowerCase())
  )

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
              <Button variant="outline" className="text-destructive hover:bg-destructive/10">Mark Lost</Button>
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
          <TabsList className="bg-white border w-full justify-start h-12 p-1 gap-2">
            <TabsTrigger value="overview">Lead Overview</TabsTrigger>
            <TabsTrigger value="quotations">Quotation Builder</TabsTrigger>
            <TabsTrigger value="engagement">Engagement Letter</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Scope & Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-secondary/20 p-4 rounded border text-sm text-slate-700 whitespace-pre-wrap">
                    {lead.requirements}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded border">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Regulatory Body</p>
                      <p className="text-sm font-medium">{lead.regulatoryBody || 'IBBI'}</p>
                    </div>
                    <div className="p-4 rounded border">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Created On</p>
                      <p className="text-sm font-medium">10/03/2024</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-headline">Conflict of Interest</CardTitle>
                </CardHeader>
                <CardContent>
                  {conflictHits.length > 0 ? (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg space-y-3">
                      <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
                        <AlertTriangle className="w-4 h-4" /> Potential Conflict Detected
                      </div>
                      <p className="text-xs text-red-600">
                        {conflictHits.length} matching entity found. Review required.
                      </p>
                      <Button variant="outline" size="sm" className="w-full text-red-700 border-red-300 font-bold uppercase text-[10px]">
                        View Matches
                      </Button>
                    </div>
                  ) : (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-2 text-center">
                      <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-1" />
                      <p className="text-sm font-bold text-green-700">Clear for Quoting</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quotations">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <Card className="border-accent/20 bg-accent/5">
                  <CardHeader>
                    <div className="flex items-center gap-2 text-accent">
                      <Zap className="w-5 h-5" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-900">Client Response Simulation</CardTitle>
                    </div>
                    <CardDescription className="text-[10px] text-slate-600">Simulate client portal interactions for prototype flow.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-3">
                    <Button variant="outline" className="flex flex-col gap-1 h-auto py-3 border-green-200 hover:bg-green-50" onClick={handleClientAccept}>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-[9px] font-bold uppercase">Accept Quote</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col gap-1 h-auto py-3 border-blue-200 hover:bg-blue-50" onClick={handleClientNegotiate}>
                      <MessageSquare className="w-4 h-4 text-blue-600" />
                      <span className="text-[9px] font-bold uppercase">Negotiate</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col gap-1 h-auto py-3 border-red-200 hover:bg-red-50" onClick={handleClientReject}>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-[9px] font-bold uppercase">Reject</span>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-headline">Quotation History</CardTitle>
                    <Button size="sm" onClick={runAiDrafting} disabled={isGenerating} className="bg-primary hover:bg-primary/90">
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Bot className="w-4 h-4 mr-2" />}
                      AI Draft V2
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {leadQuotes.map(q => (
                        <div key={q.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-secondary/20 transition-colors">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-bold">Quotation V{q.version}</p>
                              <p className="text-[10px] text-muted-foreground">Issued: 11/03/2024</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-primary">{q.totalAmount}</span>
                            <Badge variant="outline" className={cn(
                              "text-[9px] uppercase font-bold",
                              quoteStatus === 'Accepted' ? "bg-green-100 text-green-700 border-green-200" :
                              quoteStatus === 'Negotiating' ? "bg-blue-100 text-blue-700 border-blue-200" :
                              quoteStatus === 'Rejected' ? "bg-red-100 text-red-700 border-red-200" :
                              "bg-slate-100 text-slate-700"
                            )}>
                              {quoteStatus}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {aiDraft && (
                <Card className="border-accent/40 shadow-lg shadow-accent/5">
                  <CardHeader className="bg-accent/5 border-b flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-accent" />
                      <CardTitle className="text-lg font-headline text-accent">AI Proposed Quote</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="space-y-3">
                      <h5 className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Service Breakdown</h5>
                      {aiDraft.serviceBreakdown.map((item, i) => (
                        <div key={i} className="flex justify-between items-start text-xs border-b pb-2">
                          <div className="max-w-[70%]">
                            <p className="font-bold">{item.serviceName}</p>
                            <p className="text-muted-foreground">{item.description}</p>
                          </div>
                          <span className="font-mono font-bold text-primary">{item.estimatedCharge}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between items-center p-3 bg-primary/5 rounded border border-primary/10">
                      <span className="text-sm font-bold">Estimated Total</span>
                      <span className="text-lg font-bold text-primary">{aiDraft.estimatedTotal}</span>
                    </div>
                    <Button className="w-full bg-accent hover:opacity-90 gap-2 text-[10px] font-bold uppercase h-10">
                      <Send className="w-3 h-3" /> Send to Client
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="engagement">
            {engagementLetter ? (
              <Card className="border-green-200 bg-white">
                <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                  <div>
                    <CardTitle className="text-lg font-headline flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-green-600" /> Engagement Letter Draft
                    </CardTitle>
                    <CardDescription className="text-xs">Generated from confirmed scope and agreed fee.</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2 text-[10px] font-bold uppercase">
                      <Download className="w-4 h-4" /> Download PDF
                    </Button>
                    <Button size="sm" className="bg-green-600 gap-2 text-[10px] font-bold uppercase" onClick={() => router.push('/assignments/new')}>
                      Convert to Live Job
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="bg-slate-50 p-6 rounded border font-serif text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                    {engagementLetter.letterContent}
                  </div>
                  <div className="mt-6 pt-6 border-t">
                    <h5 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Regulatory Compliance Clauses</h5>
                    <div className="flex flex-wrap gap-2">
                      {engagementLetter.mandatoryClausesIncluded.map((clause, idx) => (
                        <Badge key={idx} variant="secondary" className="text-[9px] uppercase">{clause}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="p-12 text-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-900 mb-2">Engagement Letter Pending</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
                  Engagement letters are generated automatically after a quotation is accepted by the client.
                </p>
                {quoteStatus === 'Accepted' && (
                  <Button onClick={runEngagementLetterDrafting} disabled={isDraftingLetter} className="bg-primary gap-2 uppercase text-xs font-bold tracking-widest">
                    {isDraftingLetter ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    Draft Engagement Letter Now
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
