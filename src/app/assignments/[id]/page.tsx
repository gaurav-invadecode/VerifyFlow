
"use client"

import { useState } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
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
  Edit3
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
        {/* Advance Payment Warning */}
        {!assignment.advancePaid && (
          <Alert variant="destructive" className="mb-6 bg-red-50 border-red-200 text-red-800">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertTitle className="font-bold">Advance Payment Pending</AlertTitle>
            <AlertDescription>
              Work initiation is restricted until advance payment confirmation. Please update billing status or contact the accounts team.
            </AlertDescription>
          </Alert>
        )}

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
            <Button variant="outline" className="gap-2">
              <ClipboardCheck className="w-4 h-4" /> Scope Variation
            </Button>
            <Link href={`/assignments/${assignment.id}/report`}>
              <Button className="gap-2 bg-primary">
                <Edit3 className="w-4 h-4" /> Prepare Report
              </Button>
            </Link>
            <Link href={`/assignments/${assignment.id}/site-visit`}>
              <Button className="gap-2 bg-accent hover:opacity-90" disabled={!assignment.advancePaid}>
                <Camera className="w-4 h-4" /> Site Visit Mode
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
            <TabsTrigger value="overview">Assignment Overview</TabsTrigger>
            <TabsTrigger value="documents">Document Vault</TabsTrigger>
            <TabsTrigger value="checklist">Field Checklist</TabsTrigger>
            <TabsTrigger value="team">Team & Workload</TabsTrigger>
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
                      Site visit data has been successfully synchronized. {assignment.siteVisit?.photos.length || 0} photos captured with geo-tags.
                      Missing property tax records identified. 
                      Initial valuation range suggests $14.2M - $14.8M based on similar comparables in Sector 45.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">Field Data Status</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle2 className="w-4 h-4" /> Site Visit {assignment.siteVisit?.visitDate ? 'Completed' : 'Scheduled'}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <MapPin className="w-4 h-4" /> GPS Coordinates Verified
                        </div>
                        <div className="flex items-center gap-2 text-sm text-yellow-600">
                          <Circle className="w-4 h-4" /> Site Narrative In-Progress
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">Accounts & Billing</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CreditCard className="w-4 h-4" /> Advance {assignment.advancePaid ? 'Received' : 'Pending'}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Circle className="w-4 h-4" /> Final Invoice Pending
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-headline text-lg">Assigned Personnel</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {assignment.team.map(member => (
                      <div key={member.userId} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-xs font-bold">{member.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase">{member.role}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-primary">{member.workloadCount} Jobs</p>
                          <p className="text-[8px] text-muted-foreground uppercase">Workload</p>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" className="w-full gap-2 text-[10px] font-bold uppercase">
                      <UserPlus className="w-3 h-3" /> Modify Team
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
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

          <TabsContent value="checklist">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Service-Line Checklist: {assignment.assetType}</CardTitle>
                <CardDescription>Compulsory data points for compliance with regulatory standards.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase text-primary border-b pb-1">Site Data</h5>
                    {assignment.siteVisit?.checklist.map(item => (
                      <div key={item.task} className="flex items-center gap-3">
                        <div className={cn(
                          "w-5 h-5 rounded border-2 flex items-center justify-center",
                          item.completed ? "bg-green-500 border-green-500 text-white" : "border-muted"
                        )}>
                          {item.completed && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <span className={cn("text-sm", item.completed ? "text-foreground" : "text-muted-foreground")}>{item.task}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase text-primary border-b pb-1">Legal & Regulatory</h5>
                    {[
                      { task: 'Master Plan Consistency Check', completed: true },
                      { task: 'Revenue Record Verification', completed: false },
                      { task: 'Environmental Compliance Clearance', completed: false },
                    ].map(item => (
                      <div key={item.task} className="flex items-center gap-3">
                        <div className={cn(
                          "w-5 h-5 rounded border-2 flex items-center justify-center",
                          item.completed ? "bg-green-500 border-green-500 text-white" : "border-muted"
                        )}>
                          {item.completed && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <span className={cn("text-sm", item.completed ? "text-foreground" : "text-muted-foreground")}>{item.task}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
