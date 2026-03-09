
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { 
  FileText, 
  CheckCircle2, 
  ArrowLeft, 
  MessageSquare, 
  ShieldCheck,
  Send,
  Lock,
  Download,
  Info,
  Clock,
  AlertCircle
} from "lucide-react"
import { mockAssignments } from "@/app/lib/mock-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function ClientPortalPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  
  const [mounted, setMounted] = useState(false)
  const [printOk, setPrintOk] = useState(assignment.clientPrintOk)
  const [newComment, setNewComment] = useState("")
  const [queryCategory, setQueryCategory] = useState("Clarification")

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePrintOk = () => {
    setPrintOk(true)
    toast({
      title: "Print-OK Received",
      description: "Report has been locked for final dispatch.",
    })
  }

  const handlePostComment = () => {
    if (!newComment) return
    toast({
      title: "Ticket Raised",
      description: "A formal query ticket has been created and assigned to the Lead Engineer.",
    })
    setNewComment("")
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Client Header */}
      <header className="bg-white border-b p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl">V</div>
          <div>
            <h1 className="text-lg font-bold text-primary font-headline">VerifyFlow Client Portal</h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Regulatory Grade Assignment Portal</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Return
          </Button>
          <Button size="sm" className="bg-primary">
            <Download className="w-4 h-4 mr-2" /> Download Dispatched Report
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-8">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-[10px] font-mono">JOB ID: {assignment.id.toUpperCase()}</Badge>
              <span className="text-muted-foreground text-xs font-medium">{assignment.assetType}</span>
            </div>
            <h2 className="text-3xl font-bold font-headline text-slate-900">{assignment.title}</h2>
          </div>
          <div className="flex gap-3">
             <div className="flex items-center gap-2 text-slate-600 bg-white px-4 py-2 rounded-full border">
                <ShieldCheck className="w-5 h-5 text-green-600" />
                <span className="text-sm font-bold uppercase tracking-wider">SHA-256 Verified</span>
              </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="report">
              <TabsList className="w-full justify-start h-12 bg-white border">
                <TabsTrigger value="report">Report Access</TabsTrigger>
                <TabsTrigger value="queries">Query Dashboard</TabsTrigger>
              </TabsList>
              
              <TabsContent value="report" className="mt-6">
                <Card>
                  <CardHeader className="bg-slate-50 border-b">
                    <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" /> Final Technical Report
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed">
                      <h3 className="font-bold text-lg mb-4">Executive Summary</h3>
                      <p className="mb-6">
                        This report serves as the final determination of value for the subject asset. All methodologies
                        applied are in strict compliance with the IVS (International Valuation Standards).
                      </p>
                      <div className="p-12 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 text-center flex flex-col items-center">
                        <Lock className="w-8 h-8 text-slate-400 mb-4" />
                        <p className="font-bold text-slate-600">Report Locked & Dispatched</p>
                        <p className="text-xs text-slate-400 mt-2">Download the secure PDF for full calculations and appendices.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="queries" className="mt-6">
                 <div className="space-y-4">
                  {assignment.comments?.filter(c => c.isExternal).map(comment => (
                    <Card key={comment.id} className={cn(
                      "transition-all",
                      comment.isResolved ? "opacity-60 bg-slate-50" : "border-l-4 border-l-accent"
                    )}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[8px]">{comment.category || 'General'}</Badge>
                              <span className="text-[10px] text-muted-foreground">{mounted ? new Date(comment.timestamp).toLocaleString() : '...'}</span>
                            </div>
                            <p className="text-sm font-bold mt-2">{comment.text}</p>
                          </div>
                          <Badge variant={comment.isResolved ? "default" : "outline"} className={cn(
                            "text-[10px]",
                            comment.isResolved ? "bg-green-600" : "text-amber-600 border-amber-200"
                          )}>
                            {comment.isResolved ? 'Resolved' : 'In Progress'}
                          </Badge>
                        </div>
                        {comment.isResolved && (
                          <div className="bg-green-50/50 p-4 rounded border border-green-100 mt-4">
                            <p className="text-xs font-bold text-green-800 mb-1">Valuer's Response:</p>
                            <p className="text-xs text-green-700">The methodology has been clarified and additional property tax data was integrated into the final annexure.</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>

            <Alert className="bg-blue-50 border-blue-200 text-blue-800">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertTitle className="font-bold uppercase text-[10px]">Post-Dispatch Query Support</AlertTitle>
              <AlertDescription className="text-xs">
                Queries raised via this portal are tracked as formal tickets. Our technical team is mandated to respond 
                within the stipulated SLA.
              </AlertDescription>
            </Alert>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-24 border-accent/20">
              <CardHeader className="bg-accent/5 border-b">
                <CardTitle className="text-sm font-headline text-accent">Raise Technical Query</CardTitle>
                <CardDescription className="text-[10px]">Linked to your formal assignment record.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Query Category</label>
                  <Select value={queryCategory} onValueChange={setQueryCategory}>
                    <SelectTrigger className="text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Clarification">Technical Clarification</SelectItem>
                      <SelectItem value="DataCorrection">Data Correction</SelectItem>
                      <SelectItem value="Regulatory">Regulatory Concern</SelectItem>
                      <SelectItem value="Addendum">Request Addendum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Query Details</label>
                  <Textarea 
                    placeholder="Provide specific details or section references..." 
                    className="text-xs min-h-[150px]"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <div className="bg-amber-50 p-3 rounded flex gap-2 border border-amber-200">
                    <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                    <p className="text-[10px] text-amber-800 font-medium">
                      Formal queries may delay the final payment release and archival of the job.
                    </p>
                  </div>
                  <Button className="w-full gap-2 text-xs font-bold uppercase bg-accent" onClick={handlePostComment}>
                    <Send className="w-3 h-3" /> Raise Official Ticket
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-sm">Assigned Technical Support</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold">RK</div>
                  <div>
                    <p className="text-xs font-bold">Rajesh Kumar</p>
                    <p className="text-[10px] text-slate-400">Lead Valuer / Signing Engineer</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-800">
                   <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">SLA Response Window</span>
                      <span className="font-bold">48 Business Hours</span>
                   </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
