
"use client"

import { useState } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  CheckCircle2, 
  FileText, 
  Upload, 
  Bot,
  ClipboardCheck,
  AlertTriangle,
  ShieldCheck,
  FileSearch,
  MapPin,
  Camera,
  Edit3,
  MessageSquare,
  Clock,
  ExternalLink,
  Lock,
  Stamp,
  Zap,
  Loader2,
  Archive
} from "lucide-react"
import { mockAssignments, mockDocuments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { aiQueryResponse } from "@/ai/flows/ai-query-response-flow"
import { useToast } from "@/hooks/use-toast"

const stages = [
  'Lead',
  'Proposal & Quote',
  'Advance & KYC',
  'Assignment',
  'Site & Data',
  'Report Preparation',
  'Review & Sign',
  'Dispatch & Invoice',
  'Closed'
]

export default function AssignmentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [currentStageIndex, setCurrentStageIndex] = useState(stages.indexOf(assignment.status))
  const [isDraftingId, setIsDraftingId] = useState<string | null>(null)

  if (!assignment) return <div>Assignment not found</div>

  const handleAiResponse = async (comment: any) => {
    setIsDraftingId(comment.id)
    try {
      const result = await aiQueryResponse({
        queryText: comment.text,
        queryCategory: comment.category || 'General',
        assignmentContext: `Asset: ${assignment.assetType}, Title: ${assignment.title}, Status: ${assignment.status}`
      })
      
      // Update local state (in a real app, this would be a Firestore update)
      const updatedComments = assignment.comments?.map(c => 
        c.id === comment.id ? { ...c, aiSuggestedResponse: result.responseDraft } : c
      )
      assignment.comments = updatedComments
      
      toast({
        title: "AI Draft Ready",
        description: "Check the query log for the suggested technical response.",
      })
    } catch (error) {
      toast({ variant: "destructive", title: "AI Response Drafting Failed" })
    } finally {
      setIsDraftingId(null)
    }
  }

  const handleCloseAssignment = () => {
    const unresolved = assignment.comments?.filter(c => !c.isResolved).length || 0
    if (unresolved > 0) {
      toast({
        variant: "destructive",
        title: "Cannot Close Assignment",
        description: `There are ${unresolved} unresolved queries. Please resolve all tickets before archival.`
      })
      return
    }
    toast({
      title: "Assignment Closed",
      description: "Job card has been archived and moved to the immutable record vault.",
    })
    setCurrentStageIndex(stages.length - 1)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        {/* Post-Delivery Alerts */}
        <div className="space-y-4 mb-6">
          {assignment.status === 'Dispatch & Invoice' && (
            <Alert className="bg-amber-50 border-amber-200 text-amber-800">
              <Clock className="h-4 w-4 text-amber-600" />
              <AlertTitle className="font-bold">Post-Delivery Mode</AlertTitle>
              <AlertDescription>
                Assignment is in the 30-day query window. Regulatory-grade responses required for all tickets.
              </AlertDescription>
            </Alert>
          )}
          {!assignment.advancePaid && (
            <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertTitle className="font-bold">Advance Payment Pending</AlertTitle>
              <AlertDescription>
                Work initiation is restricted until advance payment confirmation.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <header className="mb-8 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold border border-primary/20">
                JOB ID: {assignment.id.toUpperCase()}
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="text-sm text-muted-foreground">{assignment.assetType}</span>
            </div>
            <h1 className="text-3xl font-bold font-headline text-primary">{assignment.title}</h1>
            <p className="text-muted-foreground font-medium">Client: {assignment.clientName}</p>
          </div>
          <div className="flex gap-3">
            {currentStageIndex < stages.length - 1 ? (
              <Button variant="outline" className="gap-2 border-red-200 text-red-700 hover:bg-red-50" onClick={handleCloseAssignment}>
                <Archive className="w-4 h-4" /> Close Assignment
              </Button>
            ) : (
              <Badge className="bg-green-600 text-white p-2 px-4">ARCHIVED & CLOSED</Badge>
            )}
            <Link href={`/client-portal/${assignment.id}`}>
              <Button variant="outline" className="gap-2 border-accent text-accent hover:bg-accent/10">
                <ExternalLink className="w-4 h-4" /> Client Portal
              </Button>
            </Link>
          </div>
        </header>

        {/* Workflow Stepper */}
        <div className="relative mb-12 overflow-x-auto pb-4">
          <div className="flex justify-between min-w-[1000px]">
            {stages.map((stage, idx) => {
              const isPast = idx < currentStageIndex
              const isCurrent = idx === currentStageIndex
              return (
                <div key={stage} className="flex flex-col items-center flex-1 relative">
                  {idx < stages.length - 1 && (
                    <div className={cn(
                      "absolute top-4 left-1/2 w-full h-0.5 z-0",
                      idx < currentStageIndex ? "bg-green-500" : "bg-border"
                    )} />
                  )}
                  
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center z-10 border-2 transition-colors",
                    isPast ? "bg-green-500 border-green-500 text-white" :
                    isCurrent ? "bg-white border-primary text-primary" :
                    "bg-white border-border text-muted-foreground"
                  )}>
                    {isPast ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <span className={cn(
                    "mt-2 text-[10px] font-bold text-center px-1 uppercase tracking-wider",
                    isCurrent ? "text-primary" : "text-muted-foreground"
                  )}>
                    {stage}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <Tabs defaultValue="queries" className="space-y-6">
          <TabsList className="bg-white border w-full justify-start h-12 p-1 gap-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="queries">Query Ticketing ({assignment.comments?.length || 0})</TabsTrigger>
            <TabsTrigger value="documents">Vault</TabsTrigger>
            <TabsTrigger value="review">Review Queue</TabsTrigger>
          </TabsList>

          <TabsContent value="queries">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline">Query Log & SLA Management</CardTitle>
                  <CardDescription>All regulatory and client challenges must be resolved within 48 hours.</CardDescription>
                </div>
                <Button size="sm" className="gap-2 bg-accent">
                  <MessageSquare className="w-4 h-4" /> Raise Internal Ticket
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {assignment.comments?.map((comment) => (
                    <div key={comment.id} className={cn(
                      "p-6 rounded-lg border-2 transition-all",
                      comment.isResolved ? "bg-slate-50 border-slate-100 opacity-80" : 
                      comment.category === 'Regulatory' ? "border-red-100 bg-red-50/30" : "border-accent/10 bg-white"
                    )}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold border border-primary/20">
                            {comment.userName.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold">{comment.userName}</span>
                              <Badge variant={comment.isExternal ? "secondary" : "outline"} className="text-[8px] uppercase">
                                {comment.isExternal ? 'Client' : 'Internal'}
                              </Badge>
                              {comment.category && (
                                <Badge className="text-[8px] uppercase bg-slate-900">{comment.category}</Badge>
                              )}
                            </div>
                            <span className="text-[10px] text-muted-foreground font-mono">{new Date(comment.timestamp).toLocaleString()}</span>
                          </div>
                        </div>
                        {!comment.isResolved && comment.slaDeadline && (
                          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded border border-red-200">
                            <Clock className="w-3 h-3 text-red-600" />
                            <span className="text-[10px] font-bold text-red-600 uppercase">SLA: {new Date(comment.slaDeadline).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="pl-11 space-y-4">
                        <p className="text-sm text-slate-700 leading-relaxed font-medium">"{comment.text}"</p>
                        
                        {comment.aiSuggestedResponse && (
                          <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 relative overflow-hidden">
                            <div className="flex items-center gap-2 mb-2">
                              <Bot className="w-4 h-4 text-primary" />
                              <span className="text-[10px] font-bold uppercase text-primary">AI Proposed Technical Response</span>
                            </div>
                            <p className="text-xs text-slate-600 italic leading-relaxed whitespace-pre-wrap">{comment.aiSuggestedResponse}</p>
                            <div className="flex gap-2 mt-4">
                              <Button size="sm" variant="outline" className="text-[10px] h-7">Edit Draft</Button>
                              <Button size="sm" className="bg-primary text-[10px] h-7">Send Response</Button>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-between items-center">
                          <div className="flex gap-2">
                            {!comment.isResolved && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-8 gap-2 border-primary text-primary hover:bg-primary/10"
                                onClick={() => handleAiResponse(comment)}
                                disabled={isDraftingId === comment.id}
                              >
                                {isDraftingId === comment.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                                AI Assistance
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" className="h-8 text-[10px] uppercase font-bold">Reply Manually</Button>
                          </div>
                          {comment.isResolved ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 uppercase bg-green-50 px-3 py-1 rounded-full border border-green-200">
                              <CheckCircle2 className="w-3 h-3" /> Resolved
                            </span>
                          ) : (
                            <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700 text-[10px] uppercase font-bold">Close Ticket</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="font-headline text-lg">Job Intelligence Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-secondary/20 p-6 rounded-lg border border-dashed border-primary/20">
                    <div className="flex items-center gap-3 mb-4">
                      <Bot className="w-5 h-5 text-primary" />
                      <h4 className="font-bold text-primary">System Log</h4>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Final Report dispatched. Query window active. SHA-256 integrity verified at time of dispatch.
                      {assignment.comments?.some(c => !c.isResolved) && " ACTION REQUIRED: Open queries detected."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
