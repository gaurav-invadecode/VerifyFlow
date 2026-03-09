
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
  Circle, 
  FileText, 
  Upload, 
  Bot,
  ClipboardCheck,
  CreditCard,
  AlertTriangle,
  UserPlus,
  ShieldCheck,
  FileSearch,
  MapPin,
  Camera,
  Edit3,
  MessageSquare,
  Clock,
  ExternalLink,
  Lock,
  Stamp
} from "lucide-react"
import { mockAssignments, mockDocuments } from "../../lib/mock-data"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Link from "next/link"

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
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [currentStageIndex, setCurrentStageIndex] = useState(stages.indexOf(assignment.status))

  if (!assignment) return <div>Assignment not found</div>

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        {/* Advance Payment & Lock Warning */}
        <div className="space-y-4 mb-6">
          {!assignment.advancePaid && (
            <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertTitle className="font-bold">Advance Payment Pending</AlertTitle>
              <AlertDescription>
                Work initiation is restricted until advance payment confirmation.
              </AlertDescription>
            </Alert>
          )}
          {assignment.isLocked && (
            <Alert className="bg-blue-50 border-blue-200 text-blue-800">
              <Lock className="h-4 w-4 text-blue-600" />
              <AlertTitle className="font-bold">Assignment Immutable</AlertTitle>
              <AlertDescription>
                Report has been locked following Print-OK. Any changes require a formal addendum.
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
              {assignment.priorAssetRef && (
                <span className="ml-2 flex items-center gap-1 text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                  <FileSearch className="w-3 h-3" /> PRIOR VALUATION DETECTED
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold font-headline text-primary">{assignment.title}</h1>
            <p className="text-muted-foreground font-medium">Client: {assignment.clientName}</p>
          </div>
          <div className="flex gap-3">
            <Link href={`/client-portal/${assignment.id}`}>
              <Button variant="outline" className="gap-2 border-accent text-accent hover:bg-accent/10">
                <ExternalLink className="w-4 h-4" /> Client Portal
              </Button>
            </Link>
            <Link href={`/assignments/${assignment.id}/report`}>
              <Button className="gap-2 bg-primary" disabled={assignment.isLocked}>
                <Edit3 className="w-4 h-4" /> Prepare Report
              </Button>
            </Link>
            <Link href={`/assignments/${assignment.id}/site-visit`}>
              <Button className="gap-2 bg-accent hover:opacity-90" disabled={!assignment.advancePaid || assignment.isLocked}>
                <Camera className="w-4 h-4" /> Site Visit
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

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border w-full justify-start h-12 p-1 gap-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="documents">Vault</TabsTrigger>
            <TabsTrigger value="review">Review & Approval</TabsTrigger>
            <TabsTrigger value="queries">Queries ({assignment.comments?.length || 0})</TabsTrigger>
            <TabsTrigger value="team">Personnel</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="font-headline text-lg">Current Status Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-secondary/20 p-6 rounded-lg border border-dashed border-primary/20">
                    <div className="flex items-center gap-3 mb-4">
                      <Bot className="w-5 h-5 text-primary" />
                      <h4 className="font-bold text-primary">AI Status Summary</h4>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Report draft v2 is in Review. Two internal queries raised regarding DCF terminal value. 
                      Client has viewed the draft 3 times. Advance payment verified.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">Field Data Status</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle2 className="w-4 h-4" /> Site Visit Completed
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <MapPin className="w-4 h-4" /> GPS Coordinates Verified
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">Approval Gate</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <ShieldCheck className="w-4 h-4" /> Compliance Check Passed
                        </div>
                        <div className="flex items-center gap-2 text-sm text-yellow-600">
                          <Clock className="w-4 h-4" /> Final Director Approval Pending
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="bg-primary text-white">
                  <CardHeader>
                    <CardTitle className="text-sm font-headline">Dispatched Statistics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center border-b border-primary-foreground/20 pb-2">
                      <span className="text-[10px] uppercase font-bold">SHA-256 HASH</span>
                      <span className="text-[10px] font-mono">Verified</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-primary-foreground/20 pb-2">
                      <span className="text-[10px] uppercase font-bold">Print OK Status</span>
                      <span className="text-[10px] font-bold">{assignment.clientPrintOk ? 'RECEIVED' : 'PENDING'}</span>
                    </div>
                    <Button variant="secondary" size="sm" className="w-full text-[10px] font-bold uppercase">
                      <Stamp className="w-3 h-3 mr-2" /> Dispatch Final Report
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="review">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Review Hierarchy & Sign-off</CardTitle>
                <CardDescription>Multi-level validation trail for professional accountability.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {assignment.reviews?.map((review, idx) => (
                    <div key={review.role} className="flex items-start gap-6 p-4 rounded-lg border bg-secondary/5">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2",
                        review.status === 'Approved' ? "bg-green-500 border-green-500 text-white" :
                        review.status === 'Query Raised' ? "bg-yellow-500 border-yellow-500 text-white" :
                        "bg-white border-border text-muted-foreground"
                      )}>
                        {review.status === 'Approved' ? <CheckCircle2 className="w-6 h-6" /> : idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-bold text-sm uppercase tracking-wider">{review.role}</h4>
                            <p className="text-xs text-muted-foreground">
                              {review.user ? `Approved by: ${review.user}` : 'Assigned but pending'}
                            </p>
                          </div>
                          <Badge variant={review.status === 'Approved' ? 'default' : 'outline'}>
                            {review.status}
                          </Badge>
                        </div>
                        {review.timestamp && (
                          <p className="text-[10px] text-muted-foreground font-mono">Timestamp: {new Date(review.timestamp).toLocaleString()}</p>
                        )}
                        {review.slaDeadline && !review.timestamp && (
                          <div className="flex items-center gap-2 mt-2">
                            <Clock className="w-3 h-3 text-red-500" />
                            <span className="text-[10px] font-bold text-red-500 uppercase">SLA Deadline: {new Date(review.slaDeadline).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {review.status === 'Pending' && (
                          <>
                            <Button size="sm" variant="outline" className="text-yellow-600">Raise Query</Button>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">Approve</Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="queries">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline">Query Log & Communication</CardTitle>
                  <CardDescription>Track all internal and client interactions regarding this assignment.</CardDescription>
                </div>
                <Button size="sm" className="gap-2">
                  <MessageSquare className="w-4 h-4" /> New Query
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-4">
                    {assignment.comments?.map((comment) => (
                      <div key={comment.id} className={cn(
                        "p-4 rounded-lg border",
                        comment.isExternal ? "border-accent/20 bg-accent/5" : "bg-white"
                      )}>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold">
                              {comment.userName.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="text-xs font-bold">{comment.userName}</span>
                            {comment.isExternal && <Badge variant="secondary" className="text-[8px] uppercase">Client</Badge>}
                          </div>
                          <span className="text-[10px] text-muted-foreground">{new Date(comment.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-slate-700 mb-3">{comment.text}</p>
                        <div className="flex justify-between items-center">
                          <Button variant="ghost" size="sm" className="h-6 text-[10px] uppercase font-bold">Reply</Button>
                          {comment.isResolved ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 uppercase">
                              <CheckCircle2 className="w-3 h-3" /> Resolved
                            </span>
                          ) : (
                            <Button size="sm" variant="outline" className="h-6 text-[10px] uppercase font-bold">Mark Resolved</Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
             <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline">Assignment Document Vault</CardTitle>
                  <CardDescription>Immutable record of all client and site documents.</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Upload className="w-4 h-4" /> Upload New Version
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/10 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                          {doc.status === 'Verified' && <ShieldCheck className="w-4 h-4 text-green-600 absolute -top-1 -right-1 bg-white rounded-full" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{doc.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono text-muted-foreground uppercase">V{doc.version}</span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-[9px] font-mono text-muted-foreground uppercase">{doc.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        {doc.hash && (
                          <div className="text-right hidden md:block">
                            <p className="text-[8px] font-mono text-muted-foreground">SHA-256 INTEGRITY</p>
                            <p className="text-[10px] font-mono text-primary">{doc.hash.slice(0, 16)}...</p>
                          </div>
                        )}
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold border uppercase",
                          doc.status === 'Verified' ? "bg-green-50 text-green-700 border-green-200" : 
                          doc.status === 'Follow-up' ? "bg-red-50 text-red-700 border-red-200" :
                          "bg-blue-50 text-blue-700 border-blue-200"
                        )}>
                          {doc.status}
                        </span>
                        <Button variant="ghost" size="sm">View</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
