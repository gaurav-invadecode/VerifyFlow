
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Loader2
} from "lucide-react"
import { mockLeads, mockQuotations, mockClients } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { aiFeeProposalDrafting, AiFeeProposalDraftingOutput } from "@/ai/flows/ai-fee-proposal-drafting-flow"

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const lead = mockLeads.find(l => l.id === params.id) || mockLeads[0]
  const leadQuotes = mockQuotations.filter(q => q.leadId === lead.id)

  const [mounted, setMounted] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiDraft, setAiDraft] = useState<AiFeeProposalDraftingOutput | null>(null)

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

  // Conflict Check Logic
  const conflictHits = mockClients.filter(c => 
    c.name.toLowerCase().includes(lead.clientName.toLowerCase()) || 
    c.company?.toLowerCase().includes(lead.clientName.toLowerCase())
  )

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
              <Button className="bg-green-600 hover:bg-green-700">Win Lead & Convert to Job</Button>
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
                      <p className="text-sm font-medium">{mounted ? new Date(lead.createdAt).toLocaleDateString() : '...'}</p>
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
                      <Button variant="outline" size="sm" className="w-full text-red-700 border-red-300">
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
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-headline">Version History</CardTitle>
                    <Button size="sm" onClick={runAiDrafting} disabled={isGenerating}>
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
                              <p className="text-[10px] text-muted-foreground">Issued: {mounted ? new Date(q.createdAt).toLocaleDateString() : '...'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-primary">{q.totalAmount}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 uppercase font-bold">{q.status}</span>
                            <Button variant="ghost" size="sm">View</Button>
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
                      <Button variant="outline" size="sm" className="gap-2">
                        Edit Locally
                      </Button>
                      <Button size="sm" className="bg-accent hover:opacity-90 gap-2">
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
