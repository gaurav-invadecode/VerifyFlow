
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
  AlertCircle,
  FileCheck,
  PackageCheck,
  HelpCircle
} from "lucide-react"
import { mockAssignments } from "@/app/lib/mock-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { SubStatus } from "@/app/lib/types"

export default function ClientPortalPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  
  const [mounted, setMounted] = useState(false)
  const [printOk, setPrintOk] = useState(assignment.printOkStatus === 'Received')
  const [isDispatched, setIsDispatched] = useState(assignment.subStatus === SubStatus.DISPATCHED)
  const [newComment, setNewComment] = useState("")
  const [queryCategory, setQueryCategory] = useState("Clarification")

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePrintOk = () => {
    setPrintOk(true)
    toast({
      title: "Print-OK Received",
      description: "Report has been locked for final digital signature and dispatch. No further queries can be raised.",
    })
  }

  const handlePostComment = () => {
    if (!newComment) return
    
    const isPostDispatch = isDispatched;
    toast({
      title: isPostDispatch ? "Post-Dispatch Ticket Raised" : "Technical Ticket Raised",
      description: `Your query has been assigned to the lead valuer. Standard SLA is 48 business hours.`,
    })
    setNewComment("")
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col">
      {/* Client Header */}
      <header className="bg-white dark:bg-slate-900 border-b p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm">V</div>
          <div>
            <h1 className="text-lg font-bold text-primary font-headline">VerifyFlow Client Portal</h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              {isDispatched ? "Official Report Dispatched" : printOk ? "Draft Finalized" : "Assignment Security Integrity Verified"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Exit Portal
          </Button>
          {!printOk ? (
            <Button size="sm" className="bg-green-600 hover:bg-green-700 font-bold uppercase text-xs px-6" onClick={handlePrintOk}>
              <CheckCircle2 className="w-4 h-4 mr-2" /> Submit Print-OK
            </Button>
          ) : isDispatched ? (
            <Badge className="bg-blue-600 text-white border-blue-700 gap-1 px-4 py-2">
              <PackageCheck className="w-4 h-4" /> Official Version Released
            </Badge>
          ) : (
            <Badge className="bg-green-100 text-green-700 border-green-200 gap-1 px-4 py-2">
              <FileCheck className="w-4 h-4" /> Final Approval Received
            </Badge>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-8">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={cn(
                "text-[10px] font-mono uppercase",
                isDispatched ? "border-blue-300 text-blue-700 bg-blue-50 dark:bg-blue-950" :
                printOk ? "border-green-300 text-green-700 bg-green-50 dark:bg-green-950" : "border-primary/30 text-primary"
              )}>
                {isDispatched ? "DISPATCHED: FINAL CLEAN" : printOk ? "LOCKED: READY FOR DISPATCH" : "Draft Stage / Print-OK Required"}
              </Badge>
              <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">{assignment.assetType} Valuation • V{assignment.versionNumber}.0</span>
            </div>
            <h2 className="text-3xl font-bold font-headline text-slate-900 dark:text-slate-100">{assignment.title}</h2>
          </div>
          <div className="flex gap-3">
             <div className="flex items-center gap-2 text-slate-600 bg-white dark:bg-slate-900 px-4 py-2 rounded-full border shadow-sm">
                <ShieldCheck className={cn("w-5 h-5", printOk ? "text-primary" : "text-green-600")} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Factual Integrity Verified</span>
              </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="report">
              <TabsList className="w-fit justify-start h-12 bg-white dark:bg-slate-900 border rounded-xl p-1 shadow-sm">
                <TabsTrigger value="report" className="px-8 rounded-lg">{isDispatched ? "Final Report" : "Draft Review"}</TabsTrigger>
                <TabsTrigger value="queries" className="px-8 rounded-lg">Query History</TabsTrigger>
              </TabsList>
              
              <TabsContent value="report" className="mt-6">
                <Card className="border-none shadow-xl bg-white dark:bg-slate-950">
                  <CardHeader className={cn(
                    "border-b p-6",
                    isDispatched ? "bg-blue-50 dark:bg-blue-950/20" : "bg-slate-50 dark:bg-slate-900/20"
                  )}>
                    <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" /> Technical Narrative {isDispatched ? "(Final Signed Version)" : printOk ? "(Approved Version)" : "(Review Version)"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-12 relative">
                    {/* Watermark Distinction */}
                    {!isDispatched && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 rotate-12">
                        <span className="text-9xl font-black uppercase border-8 border-slate-900 dark:border-slate-100 p-8 tracking-tighter">WATERMARKED DRAFT</span>
                      </div>
                    )}

                    <div className="prose prose-sm max-w-none text-slate-700 dark:text-slate-300 leading-relaxed font-serif relative z-10">
                      {isDispatched ? (
                        <div className="mb-10 p-6 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl flex items-center gap-4 text-blue-800 dark:text-blue-200">
                          <PackageCheck className="w-8 h-8 shrink-0" />
                          <div>
                            <p className="font-bold text-sm">Official Version Dispatched</p>
                            <p className="text-xs opacity-80">This is the final, digitally signed technical report. A GST tax invoice has been generated for this version.</p>
                          </div>
                        </div>
                      ) : printOk && (
                        <div className="mb-10 p-6 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-4 text-green-800 dark:text-green-200">
                          <ShieldCheck className="w-8 h-8 shrink-0" />
                          <div>
                            <p className="font-bold text-sm">Draft Finalized</p>
                            <p className="text-xs opacity-80">This draft was approved on {new Date().toLocaleDateString()}. It is now locked for digital signature injection.</p>
                          </div>
                        </div>
                      )}
                      
                      <h3 className="font-bold text-xl mb-6 border-b pb-4 dark:text-slate-100">Executive Technical Summary</h3>
                      <p className="mb-6">
                        This report serves as the {isDispatched ? "final official determination" : "preliminary determination"} of value for the subject asset. All technical data points, area measurements, and ownership details have been reviewed.
                      </p>
                      
                      <div className="p-8 bg-slate-50 dark:bg-slate-900 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 mb-8">
                        <h4 className="text-sm font-bold uppercase mb-4 text-slate-500 tracking-widest">Site Observations</h4>
                        <ul className="space-y-3 list-disc pl-5 text-sm font-medium">
                          <li>Asset verified as per physical boundaries observed.</li>
                          <li>Infrastructure availability confirmed (Industrial Power Grid + Wide Access Road).</li>
                          <li>Occupancy confirmed as "Owner Occupied" during inspection.</li>
                        </ul>
                      </div>

                      <div className={cn(
                        "p-12 rounded-lg border-2 border-dashed text-center flex flex-col items-center",
                        isDispatched ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800" :
                        printOk ? "bg-slate-50 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800" : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800"
                      )}>
                        {isDispatched ? <FileCheck className="w-8 h-8 text-blue-600 mb-4" /> :
                         printOk ? <CheckCircle2 className="w-8 h-8 text-green-600 mb-4" /> : <Lock className="w-8 h-8 text-amber-400 mb-4" />}
                        <p className={cn(
                          "font-bold uppercase text-xs tracking-widest",
                          isDispatched ? "text-blue-700 dark:text-blue-300" : ""
                        )}>{isDispatched ? "FINAL SIGNED REPORT" : printOk ? "APPROVED DOCUMENT" : "Watermarked Draft"}</p>
                        <p className="text-[10px] text-muted-foreground mt-2 font-medium">
                          {isDispatched ? "This version is legally anchored and cryptographically signed." :
                           printOk ? "This version is ready for official release." : "Factual verification required. Download the secure PDF for multi-approach calculations."}
                        </p>
                        <Button variant="outline" size="sm" className={cn(
                          "mt-6 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 font-bold uppercase text-[10px]",
                          isDispatched && "border-blue-300 text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950"
                        )}>
                          <Download className="w-3 h-3 mr-2" /> Download {isDispatched ? "Final Clean Version" : "Draft"} PDF
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="queries" className="mt-6">
                 <div className="space-y-4">
                  {assignment.comments?.filter((c: any) => c.isExternal).map((comment: any) => (
                    <Card key={comment.id} className={cn(
                      "transition-all border-none shadow-sm",
                      comment.isResolved ? "opacity-60 bg-slate-50 dark:bg-slate-900" : "border-l-4 border-l-accent bg-white dark:bg-slate-950"
                    )}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[8px] uppercase font-bold">{comment.category || 'General'}</Badge>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                                <Clock className="w-3 h-3" /> {mounted ? new Date(comment.timestamp).toLocaleString() : '...'}
                              </span>
                            </div>
                            <p className="text-sm font-bold mt-2 text-slate-800 dark:text-slate-200">{comment.text}</p>
                          </div>
                          <Badge variant={comment.isResolved ? "default" : "outline"} className={cn(
                            "text-[10px] font-bold uppercase",
                            comment.isResolved ? "bg-green-600" : "text-amber-600 border-amber-200"
                          )}>
                            {comment.isResolved ? 'Resolved' : 'Reviewing'}
                          </Badge>
                        </div>
                        {comment.isResolved && (
                          <div className="bg-green-50/50 dark:bg-green-950/20 p-4 rounded-xl border border-green-100 dark:border-green-900 mt-4">
                            <p className="text-[10px] font-bold text-green-800 dark:text-green-200 mb-1 uppercase tracking-widest">Valuer's Response:</p>
                            <p className="text-xs text-green-700 dark:text-green-300 font-medium">The technical methodology has been clarified and additional comparable site data was integrated into the final valuation reconciliation.</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>

            <Alert className={cn(
              "rounded-xl",
              isDispatched ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200" :
              printOk ? "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400" : "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200"
            )}>
              <Info className="h-4 w-4" />
              <AlertTitle className="font-bold uppercase text-[10px] tracking-widest">
                {isDispatched ? "Final Dispatch Integrity Notification" : printOk ? "Report Amendment Lock Active" : "Technical Support Notice"}
              </AlertTitle>
              <AlertDescription className="text-[10px] font-medium leading-relaxed">
                {isDispatched ? "This report has been officially dispatched. For any post-release amendments or regulatory clarifications, please raise a ticket below." :
                 printOk 
                  ? "As Print-OK has been provided, this report is now locked. Any further factual changes will require a formal addendum process and may incur additional service fees."
                  : "Factual errors (area, address, owner name) must be reported now. Changes requested after the Print-OK and digital signature injection may incur addendum charges."
                }
              </AlertDescription>
            </Alert>
          </div>

          {/* Sticky Sidebar Container */}
          <div className="space-y-6 sticky top-24 self-start">
            <Card className="border-accent/20 dark:border-accent/10 shadow-lg shadow-accent/5 overflow-hidden rounded-2xl">
              <CardHeader className={cn("border-b py-6", printOk && !isDispatched ? "bg-slate-50 dark:bg-slate-900" : "bg-accent/5")}>
                <CardTitle className={cn("text-sm font-headline uppercase tracking-widest font-bold", printOk && !isDispatched ? "text-slate-400" : "text-accent")}>
                  {isDispatched ? "Post-Dispatch Query" : printOk ? "Queries Closed" : "Raise Technical Query"}
                </CardTitle>
                <CardDescription className="text-[10px] font-medium">
                  {isDispatched ? "Contact lead valuer for regulatory clarifications." : printOk ? "Report locked for amendments." : "Direct communication with the technical lead."}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {printOk && !isDispatched ? (
                  <div className="py-10 flex flex-col items-center justify-center text-center space-y-4">
                    <Lock className="w-12 h-12 text-slate-200 dark:text-slate-800" />
                    <p className="text-xs text-slate-400 font-medium">No further queries can be raised during the final signature phase.</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Query Category</label>
                      <Select value={queryCategory} onValueChange={setQueryCategory}>
                        <SelectTrigger className="text-xs font-bold rounded-lg h-11">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {isDispatched ? (
                            <>
                              <SelectItem value="Regulatory">Regulatory/Bank Query</SelectItem>
                              <SelectItem value="NCLT">NCLT Clarification</SelectItem>
                              <SelectItem value="Addendum">Request Formal Addendum</SelectItem>
                            </>
                          ) : (
                            <>
                              <SelectItem value="Clarification">Technical Clarification</SelectItem>
                              <SelectItem value="DataCorrection">Factual Data Correction</SelectItem>
                              <SelectItem value="Regulatory">Compliance Concern</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Details</label>
                      <Textarea 
                        placeholder={isDispatched ? "Reference specific sections challenged by bank or regulator..." : "Reference specific report sections or site observations..."}
                        className="text-xs min-h-[150px] rounded-xl"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                      />
                      <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl flex gap-3 border border-amber-200 dark:border-amber-800">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-amber-800 dark:text-amber-200 font-medium leading-relaxed">
                          {isDispatched ? "Official tickets are logged for regulatory audit. Response SLA is 48 business hours." : "Raising a formal query pauses the 'Print-OK' window."}
                        </p>
                      </div>
                      <Button className="w-full gap-2 text-[10px] font-bold uppercase bg-accent hover:bg-amber-600 h-11 shadow-lg shadow-accent/20" onClick={handlePostComment}>
                        <Send className="w-3.5 h-3.5" /> {isDispatched ? "Submit Regulatory Ticket" : "Submit Official Ticket"}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-900 text-white border-none shadow-xl rounded-2xl">
              <CardHeader className="p-6">
                <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-400">Assigned Technical Lead</CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-0 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-lg">RK</div>
                  <div>
                    <p className="text-sm font-bold text-white">Rajesh Kumar</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">Lead Valuer / Signing Engineer</p>
                  </div>
                </div>
                <div className="pt-6 border-t border-slate-800">
                   <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
                      <span className="text-slate-500">Service SLA</span>
                      <span className="text-primary">48 Business Hours</span>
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
