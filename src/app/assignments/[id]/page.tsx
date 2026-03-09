
"use client"

import { useState } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  FileText, 
  Upload, 
  Lock, 
  Bot,
  UserCheck,
  ClipboardCheck,
  CreditCard
} from "lucide-react"
import { mockAssignments } from "../../lib/mock-data"
import { useParams } from "next/navigation"
import { cn } from "@/lib/utils"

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
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  const [currentStageIndex, setCurrentStageIndex] = useState(stages.indexOf(assignment.status))

  if (!assignment) return <div>Assignment not found</div>

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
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
            <Button variant="outline" className="gap-2">
              <ClipboardCheck className="w-4 h-4" /> Scope Variation
            </Button>
            <Button className="gap-2 bg-accent hover:opacity-90 transition-opacity">
              Next Stage: {stages[currentStageIndex + 1]} <ArrowRight className="w-4 h-4" />
            </Button>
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
                  {/* Line */}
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
            <TabsTrigger value="documents">Document Management</TabsTrigger>
            <TabsTrigger value="ai-assist">AI Drafting & Analysis</TabsTrigger>
            <TabsTrigger value="review">Review Chain</TabsTrigger>
            <TabsTrigger value="audit">History & Audit</TabsTrigger>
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
                      Site visit data has been successfully synchronized. Missing property tax records identified. 
                      Initial valuation range suggests $14.2M - $14.8M based on similar comparables in Sector 45.
                      Recommended next step: Generate Narrative Draft for Sector Analysis.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3">Field Data Status</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle2 className="w-4 h-4" /> Site Photos Captured (24/24)
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle2 className="w-4 h-4" /> GPS Coordinates Verified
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
                          <CreditCard className="w-4 h-4" /> Advance Received ($5,000)
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Circle className="w-4 h-4" /> Final Invoice Pending
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-lg">Assigned Personnel</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">RK</div>
                    <div>
                      <p className="text-sm font-bold">Rajesh Kumar</p>
                      <p className="text-xs text-muted-foreground">Lead Engineer</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground font-bold text-sm">?</div>
                    <div>
                      <p className="text-sm font-bold text-muted-foreground">Assign Reviewer</p>
                      <p className="text-xs text-muted-foreground">Chief Engineer</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ai-assist">
             <Card>
              <CardHeader className="border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="font-headline text-xl">AI Workflow Engine</CardTitle>
                    <p className="text-sm text-muted-foreground">Generate drafts and check regulatory compliance. Human sign-off required.</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Bot className="w-4 h-4" /> Run Compliance Check
                    </Button>
                    <Button size="sm" className="gap-2">
                      <Plus className="w-4 h-4" /> Generate New Section
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        <span className="font-bold">Narrative Section: Market Analysis</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded font-bold uppercase">Pending Review</span>
                    </div>
                    <div className="bg-slate-50 p-4 rounded border text-sm text-slate-700 leading-relaxed font-body">
                      The commercial real estate market in Sector 45 has shown significant resilience over the past 24 months. 
                      Capital rates have compressed to 6.5% for Grade-A assets. Comparable transactions at Blue Tower ($12,400/sqft) 
                      and Orion Plaza ($12,800/sqft) provide a strong baseline for the current valuation. Supply pipeline remains constrained...
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                      <Button variant="ghost" size="sm">Discard</Button>
                      <Button variant="outline" size="sm">Edit Draft</Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">Approve & Insert</Button>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-green-600" />
                        <span className="font-bold">Compliance Checklist Verification</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 bg-green-100 text-green-800 rounded font-bold uppercase">All Passed</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 rounded bg-green-50/50">
                        <span className="text-sm">Mandatory Disclosures (RICS Standards)</span>
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-green-50/50">
                        <span className="text-sm">Consistency: Table figures vs Narrative Text</span>
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="font-headline">Mandatory Assignment Documents</CardTitle>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Upload className="w-4 h-4" /> Upload New
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Property Deed / Conveyance', status: 'Verified', date: '2024-03-01' },
                    { name: 'Building Approval Plan', status: 'Uploaded', date: '2024-03-05' },
                    { name: 'Latest Tax Receipt', status: 'Pending', date: '-' },
                    { name: 'Occupancy Certificate', status: 'Uploaded', date: '2024-03-10' },
                  ].map((doc) => (
                    <div key={doc.name} className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <FileText className="w-6 h-6 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-semibold">{doc.name}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Document ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-8">
                        <span className="text-xs text-muted-foreground">{doc.date}</span>
                        <span className={cn(
                          "px-2 py-1 rounded-full text-[10px] font-bold border",
                          doc.status === 'Verified' ? "bg-green-50 text-green-700 border-green-200" :
                          doc.status === 'Uploaded' ? "bg-blue-50 text-blue-700 border-blue-200" :
                          "bg-red-50 text-red-700 border-red-200"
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

        {/* Dispatch Action (Floating/Sticky at bottom if stage is late) */}
        {currentStageIndex >= 6 && (
          <div className="fixed bottom-8 right-8 z-50">
             <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-2xl gap-3 px-8 h-14 rounded-full">
               <Lock className="w-5 h-5" /> Lock & Finalize Report
             </Button>
          </div>
        )}
      </main>
    </div>
  )
}
