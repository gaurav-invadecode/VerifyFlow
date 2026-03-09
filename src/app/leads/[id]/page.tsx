"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  TrendingUp, 
  Bot, 
  UserSearch, 
  FileText, 
  Plus, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Loader2,
  XCircle,
  MessageSquare,
  Zap,
  CheckCircle
} from "lucide-react"
import { mockLeads, mockQuotations, mockClients } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { aiFeeProposalDrafting, AiFeeProposalDraftingOutput } from "@/ai/flows/ai-fee-proposal-drafting-flow"
import { useToast } from "@/hooks/use-toast"

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const lead = mockLeads.find(l => l.id === params.id) || mockLeads[0]
  const leadQuotes = mockQuotations.filter(q => q.leadId === lead.id)

  const [mounted, setMounted] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiDraft, setAiDraft] = useState<AiFeeProposalDraftingOutput | null>(null)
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
      console.error("AI Drafting failed", error)
    } finally {
      setIsGenerating(false)
    }
  }

  // Simulations for Client Response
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

  // Conflict Check Logic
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
              <Button className={cn(
                "bg-green-600 hover:bg-green-700 font-bold uppercase text-xs tracking-widest h-10",
                quoteStatus !== 'Accepted' && "opacity-50 grayscale cursor-not-allowed"
              )} disabled={quoteStatus !== 'Accepted'}>
                Win Lead & Convert to Job
              </Button>
            </div>
          </div>
        </header>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border w-full justify-start h-12 p-1 gap-2">
            <TabsTrigger value="overview">Lead Overview</TabsTrigger>
            <TabsTrigger value="quotations">Quotation Builder</TabsTrigger>
            <TabsTrigger value="conflicts">Conflict Check</TabsTrigger>
            <TabsTrigger value="notes">BD Notes & History</TabsTrigger>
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
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Source</p>
                      <p className="text-sm font-medium">{lead.source}</p>
                    </div>
                    <div className="p-4 rounded border">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Created On</p>
                      <p className="text-sm font-medium">{new Date(lead.createdAt).toLocaleDateString()}</p>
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
                        {conflictHits.length} matching entity/entities found in existing client database. 
                        Review required before quoting.
                      </p>
                      <Button variant="outline" size="sm" className="w-full text-red-700 border-red-300 font-bold uppercase text-[10px]">
                        View Matches
                      </Button>
                    </div>
                  ) : (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-2 text-center">
                      <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-1" />
                      <p className="text-sm font-bold text-green-700">Clear for Quoting</p>
                      <p className="text-xs text-green-600">No matching entities found in master database.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quotations">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                {/* Quotation response simulation */}
                <Card className="border-accent/20 bg-accent/5">
                  <CardHeader>
                    <div className="flex items-center gap-2 text-accent">
                      <Zap className="w-5 h-5" />
                      <CardTitle className="text-sm font-bold uppercase tracking-widest">Simulation: Client Response (Steps 4a/b/c)</CardTitle>
                    </div>
                    <CardDescription className="text-[10px]">Simulate client portal interactions for the prototype.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-3">
                    <Button variant="outline" className="flex flex-col gap-1 h-auto py-3 border-green-200 hover:bg-green-50" onClick={handleClientAccept}>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-[9px] font-bold uppercase">4a: Accept</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col gap-1 h-auto py-3 border-blue-200 hover:bg-blue-50" onClick={handleClientNegotiate}>
                      <MessageSquare className="w-4 h-4 text-blue-600" />
                      <span className="text-[9px] font-bold uppercase">4b: Negotiate</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col gap-1 h-auto py-3 border-red-200 hover:bg-red-50" onClick={handleClientReject}>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-[9px] font-bold uppercase">4c: Reject</span>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-headline">Version History</CardTitle>
                    <Button size="sm" onClick={runAiDrafting} disabled={isGenerating} className="bg-primary hover:bg-primary/90">
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Bot className="w-4 h-4 mr-2" />}
                      Generate AI Draft
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {leadQuotes.length === 0 && !aiDraft && (
                        <p className="text-sm text-muted-foreground italic text-center py-8 border border-dashed rounded">
                          No quotations issued yet. Start by generating an AI draft or creating a manual one.
                        </p>
                      )}
                      {leadQuotes.map(q => (
                        <div key={q.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-secondary/20 transition-colors">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-bold">Quotation V{q.version}</p>
                              <p className="text-[10px] text-muted-foreground">Issued: {new Date(q.createdAt).toLocaleDateString()}</p>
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
                            <Button variant="ghost" size="sm" className="text-[10px] font-bold uppercase">View</Button>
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
                    <Button variant="ghost" size="sm" onClick={() => setAiDraft(null)}>Discard</Button>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-bold mb-2">{aiDraft.proposalTitle}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{aiDraft.introduction}</p>
                    </div>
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
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" size="sm" className="gap-2 text-[10px] font-bold uppercase">
                        Edit Locally
                      </Button>
                      <Button size="sm" className="bg-accent hover:opacity-90 gap-2 text-[10px] font-bold uppercase px-6">
                        <Send className="w-3 h-3" /> Approve & Send to Client
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
