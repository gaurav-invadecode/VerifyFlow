
"use client"

import { useState } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts"
import { 
  TrendingUp, 
  Users, 
  CreditCard, 
  ShieldCheck, 
  Download, 
  Bot, 
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Loader2
} from "lucide-react"
import { mockAssignments, mockLeads } from "../lib/mock-data"
import { aiWinLossAnalysis, AiWinLossAnalysisOutput } from "@/ai/flows/ai-win-loss-analysis-flow"
import { useToast } from "@/hooks/use-toast"

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const revenueData = [
  { month: 'Jan', revenue: 45000, margin: 32 },
  { month: 'Feb', revenue: 52000, margin: 35 },
  { month: 'Mar', revenue: 48000, margin: 31 },
  { month: 'Apr', revenue: 61000, margin: 38 },
  { month: 'May', revenue: 55000, margin: 34 },
  { month: 'Jun', revenue: 67000, margin: 40 },
];

const leadConversionData = [
  { name: 'Won', value: 45 },
  { name: 'Lost', value: 25 },
  { name: 'In Pipeline', value: 30 },
];

export default function AnalyticsPage() {
  const { toast } = useToast()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [winLossAnalysis, setWinLossAnalysis] = useState<AiWinLossAnalysisOutput | null>(null)

  const runWinLossAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      const result = await aiWinLossAnalysis({
        historicalLeads: mockLeads.map(l => ({
          clientName: l.clientName,
          assetType: l.assetType,
          status: l.status,
          source: l.source,
          estimatedFee: 5000 // mock
        })),
        timePeriod: "Current Quarter"
      })
      setWinLossAnalysis(result)
    } catch (error) {
      console.error("Analysis failed", error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleExportBoardReport = () => {
    setIsExporting(true)
    setTimeout(() => {
      setIsExporting(false)
      toast({
        title: "Board Report Exported",
        description: "The strategic overview has been compiled into a secure PDF and is ready for download.",
      })
    }, 2000)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-primary">Firm Intelligence</h1>
            </div>
            <p className="text-muted-foreground">Strategic overview of performance, profitability, and compliance.</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="gap-2" 
              onClick={handleExportBoardReport}
              disabled={isExporting}
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Export Board Report
            </Button>
            <Button className="gap-2 bg-primary" onClick={runWinLossAnalysis} disabled={isAnalyzing}>
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
              AI strategic Review
            </Button>
          </div>
        </header>

        {winLossAnalysis && (
          <Card className="mb-8 border-accent/20 bg-accent/5">
            <CardHeader className="flex flex-row items-center gap-3">
              <Zap className="w-5 h-5 text-accent" />
              <div>
                <CardTitle className="text-lg text-accent">AI Strategic Insights</CardTitle>
                <CardDescription>Conversion Rate: {winLossAnalysis.conversionRate}%</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-widest text-slate-500">Key Loss Patterns</h4>
                <div className="space-y-2">
                  {winLossAnalysis.primaryLossReasons.map((reason, i) => (
                    <div key={i} className="bg-white p-3 rounded border text-xs">
                      <div className="flex justify-between mb-1">
                        <span className="font-bold">{reason.reason}</span>
                        <span className="text-red-600 font-mono">Impact: {reason.impact}</span>
                      </div>
                      <p className="text-muted-foreground">Found in {reason.frequency} recent lost leads.</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-widest text-slate-500">Strategic Recommendation</h4>
                <div className="bg-white p-4 rounded border text-sm leading-relaxed text-slate-700 italic border-l-4 border-l-accent">
                  "{winLossAnalysis.strategicRecommendations}"
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Avg. Profit Margin</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">34.2%</span>
                <span className="text-[10px] text-green-600 font-bold mb-1 flex items-center">
                  <ArrowUpRight className="w-3 h-3" /> +2.1%
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Pipeline Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">₹1.2M</span>
                <span className="text-[10px] text-amber-600 font-bold mb-1 flex items-center">
                  <ArrowDownRight className="w-3 h-3" /> -5%
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Receivables Aging</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">22 Days</span>
                <span className="text-[10px] text-green-600 font-bold mb-1 flex items-center">
                  <ArrowUpRight className="w-3 h-3" /> -4 days
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase text-muted-foreground">Compliance Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">98.5%</span>
                <ShieldCheck className="w-4 h-4 text-green-600 mb-1" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="financials" className="space-y-6">
          <TabsList className="bg-white border w-full justify-start h-12 p-1 gap-2">
            <TabsTrigger value="financials">Financial Performance</TabsTrigger>
            <TabsTrigger value="pipeline">BD & Pipeline</TabsTrigger>
            <TabsTrigger value="operations">Operational Efficiency</TabsTrigger>
            <TabsTrigger value="market">Market Data Index</TabsTrigger>
          </TabsList>

          <TabsContent value="financials">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Revenue & Gross Margin Trend</CardTitle>
                </CardHeader>
                <CardContent className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" orientation="left" stroke="#2563eb" />
                      <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} name="Revenue (₹)" />
                      <Line yAxisId="right" dataKey="margin" stroke="#10b981" strokeWidth={3} name="Margin (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Lead Outcome Distribution</CardTitle>
                </CardHeader>
                <CardContent className="h-[350px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={leadConversionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {leadConversionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="market">
             <Card>
              <CardHeader>
                <CardTitle className="text-lg">Market Data Store (Master)</CardTitle>
                <CardDescription>Historical land rates and construction indices used for report generation.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded border grid grid-cols-4 gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500">Asset Index</span>
                      <p className="text-sm font-bold">Land: Residential - Sector 45</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500">Current Rate</span>
                      <p className="text-sm font-bold">₹4,500 / sqft</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500">Last Updated</span>
                      <p className="text-sm">2 days ago</p>
                    </div>
                    <div className="flex justify-end items-center">
                      <Button variant="ghost" size="sm" className="text-accent font-bold">Update Rate</Button>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded border grid grid-cols-4 gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500">Asset Index</span>
                      <p className="text-sm font-bold">Industrial: Warehousing</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500">Current Rate</span>
                      <p className="text-sm font-bold">₹2,800 / sqft</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500">Last Updated</span>
                      <p className="text-sm">1 week ago</p>
                    </div>
                    <div className="flex justify-end items-center">
                      <Button variant="ghost" size="sm" className="text-accent font-bold">Update Rate</Button>
                    </div>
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
