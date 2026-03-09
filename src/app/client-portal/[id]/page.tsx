
"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"
import { 
  FileText, 
  CheckCircle2, 
  ArrowLeft, 
  MessageSquare, 
  ShieldCheck,
  Send,
  Lock,
  Download,
  Info
} from "lucide-react"
import { mockAssignments } from "@/app/lib/mock-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function ClientPortalPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  
  const [printOk, setPrintOk] = useState(assignment.clientPrintOk)
  const [newComment, setNewComment] = useState("")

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
      title: "Query Sent",
      description: "Our valuation team will respond shortly.",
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
            <p className="text-[10px] text-muted-foreground font-bold uppercase">Assignment Workspace</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Return
          </Button>
          <Button size="sm" className="bg-primary">
            <Download className="w-4 h-4 mr-2" /> Download Draft PDF
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-8">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-[10px] font-mono">JOB ID: {assignment.id.toUpperCase()}</Badge>
              <span className="text-muted-foreground text-xs font-medium">{assignment.assetType}</span>
            </div>
            <h2 className="text-3xl font-bold font-headline text-slate-900">{assignment.title}</h2>
          </div>
          {printOk ? (
            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full border border-green-200">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider">Print-OK Given</span>
            </div>
          ) : (
            <Button size="lg" className="bg-green-600 hover:bg-green-700 gap-2" onClick={handlePrintOk}>
              <CheckCircle2 className="w-5 h-5" /> Confirm Print-OK
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="bg-slate-50 border-b">
                <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" /> Report Narrative Draft
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed">
                  <h3 className="font-bold text-lg mb-4">1. Asset Overview</h3>
                  <p className="mb-6">
                    The subject property is a modern commercial complex situated in the prime industrial belt of Sector 45. 
                    Based on our site inspection conducted on {assignment.siteVisit?.visitDate || 'recently'}, 
                    the structural integrity remains robust with all primary utilities operational.
                  </p>
                  <h3 className="font-bold text-lg mb-4">2. Valuation Approach</h3>
                  <p className="mb-6">
                    We have adopted a weighted multi-approach methodology, prioritizing the Market Comparable method 
                    due to the high volume of recent transactions in the surrounding IT parks.
                  </p>
                  <div className="p-6 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 text-center italic text-muted-foreground">
                    Detailed valuation tables and appendices are attached to the full PDF version.
                  </div>
                </div>
              </CardContent>
            </Card>

            <Alert className="bg-blue-50 border-blue-200 text-blue-800">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertTitle className="font-bold uppercase text-[10px]">Print-OK Policy</AlertTitle>
              <AlertDescription className="text-xs">
                By clicking "Confirm Print-OK", you signify your acceptance of the draft content and values. 
                The report will be locked, cryptographically signed, and prepared for formal dispatch.
              </AlertDescription>
            </Alert>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-sm font-headline">Raise Query or Feedback</CardTitle>
                <CardDescription className="text-[10px]">Direct line to the Lead Valuer.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                  {assignment.comments?.filter(c => c.isExternal).map(comment => (
                    <div key={comment.id} className="p-3 rounded-lg border bg-secondary/5">
                      <div className="flex justify-between mb-1">
                        <span className="text-[10px] font-bold text-primary">{comment.userName}</span>
                        <span className="text-[8px] text-muted-foreground">{new Date(comment.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-snug">{comment.text}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <Textarea 
                    placeholder="Type your query here..." 
                    className="text-xs min-h-[100px]"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <Button className="w-full gap-2 text-xs font-bold uppercase" onClick={handlePostComment}>
                    <Send className="w-3 h-3" /> Post Query
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-sm">Technical Integrity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-green-400" />
                  <p className="text-[10px] text-slate-300">
                    This draft is timestamped and secured with SHA-256 integrity checks.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-slate-400" />
                  <p className="text-[10px] text-slate-300">
                    Once Print-OK is given, the report is finalized for regulatory compliance.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
