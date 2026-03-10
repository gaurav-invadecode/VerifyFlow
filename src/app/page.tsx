
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  IndianRupee,
  BarChart3,
  ArrowRight,
  Zap,
  Target,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  MapPin,
  ShieldCheck
} from "lucide-react"
import { mockAssignments, mockLeads } from "./lib/mock-data"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell,
  LineChart,
  Line,
  PieChart,
  Pie
} from "recharts"
import { SubStatus, StatusDisplayLabels, Branch } from "./lib/types"

const utilizationData = [
  { name: 'Rajesh K.', usage: 85 },
  { name: 'Sarah S.', usage: 42 },
  { name: 'Dr. Mehta', usage: 92 },
  { name: 'Anil P.', usage: 20 },
];

const revenueTrendData = [
  { month: 'Jan', amount: 45000 },
  { month: 'Feb', amount: 52000 },
  { month: 'Mar', amount: 48000 },
  { month: 'Apr', amount: 61000 },
  { month: 'May', amount: 55000 },
  { month: 'Jun', amount: 67000 },
];

const statusDistributionData = [
  { name: 'Leads', value: 12, color: '#f59e0b' },
  { name: 'Site Visit', value: 8, color: '#3b82f6' },
  { name: 'Reporting', value: 15, color: '#8b5cf6' },
  { name: 'Review', value: 5, color: '#ec4899' },
  { name: 'Closed', value: 10, color: '#10b981' },
];

export default function Dashboard() {
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [activeBranch, setActiveBranch] = useState<Branch>('Pune')
  const router = useRouter()

  useEffect(() => {
    const storedUser = localStorage.getItem('verifyflow_user')
    if (!storedUser) {
      router.push('/login')
    } else {
      setUser(JSON.parse(storedUser))
      const savedBranch = localStorage.getItem('verifyflow_active_branch')
      setActiveBranch((savedBranch as Branch) || 'Pune')
    }
    setMounted(true)
  }, [router])

  if (!mounted || !user) return null

  // Filter assignments based on active branch
  const filteredAssignments = mockAssignments.filter(a => a.branch === activeBranch)
  
  // Leads requiring advance verification (for accounts)
  const leadsNeedingAdvance = mockLeads.filter(l => 
    l.status === 'Won' && 
    l.branch === activeBranch &&
    l.advanceRequired === true &&
    !l.advancePaid
  )

  const getStats = () => {
    switch(user.role) {
      case 'bd':
        return [
          { title: "Lead Pipeline", value: "₹1.2M", icon: Target, color: "text-blue-500" },
          { title: "Conversion Rate", value: "34%", icon: Zap, color: "text-amber-500" },
          { title: "Active Leads", value: "24", icon: TrendingUp, color: "text-green-500" },
          { title: "Won this Month", value: "12", icon: CheckCircle2, color: "text-purple-500" },
        ]
      case 'engineer':
        return [
          { title: "Active Jobs", value: String(filteredAssignments.length), icon: Briefcase, color: "text-blue-500" },
          { title: "Drafting Phase", value: "2", icon: Clock, color: "text-amber-500" },
          { title: "Site Visits", value: "1", icon: CheckCircle2, color: "text-green-500" },
          { title: "SLA Status", value: "On Track", icon: Zap, color: "text-purple-500" },
        ]
      case 'chief':
        return [
          { title: "Jobs for Review", value: "12", icon: Briefcase, color: "text-amber-500" },
          { title: "Firm Utilization", value: "78%", icon: BarChart3, color: "text-green-500" },
          { title: "Compliance Score", value: "98.5%", icon: Zap, color: "text-blue-500" },
          { title: "High Value Jobs", value: "5", icon: TrendingUp, color: "text-purple-500" },
        ]
      case 'accounts':
        return [
          { title: "Outstanding", value: "₹1,42,500", icon: IndianRupee, color: "text-red-500" },
          { title: "Paid this Month", value: "₹85,200", icon: CheckCircle2, color: "text-green-500" },
          { title: "Overdue (90+)", value: "₹12,400", icon: AlertCircle, color: "text-red-600" },
          { title: "Pending Advances", value: String(leadsNeedingAdvance.length), icon: ShieldCheck, color: "text-amber-500" },
        ]
      default:
        return [
          { title: "Total Pipeline", value: "₹420,500", icon: TrendingUp, color: "text-amber-500" },
          { title: "Overdue Payments", value: "₹12,400", icon: IndianRupee, color: "text-red-500" },
          { title: "Pending Review", value: "8 Jobs", icon: Clock, color: "text-purple-500" },
          { title: "Active Utilization", value: "78%", icon: BarChart3, color: "text-green-500" },
        ]
    }
  }

  const stats = getStats()

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold font-headline text-foreground">Welcome, {user.name}</h1>
              <Badge variant="outline" className="text-[10px] uppercase tracking-widest bg-card">{user.role.replace('-', ' ')} Workspace</Badge>
            </div>
            <p className="text-muted-foreground">Strategic overview of your department's performance.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-accent/5 rounded-full border border-accent/10">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider">{activeBranch} Office</span>
          </div>
        </header>

        {/* Top Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title} className="border-none shadow-sm bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Primary Row: Action Items & Resource Intel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <Card className="lg:col-span-2 border-none shadow-sm bg-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-headline">
                  {user.role === 'bd' ? 'Hot Leads Pipeline' : 
                   user.role === 'accounts' ? 'Pending Advance Clearance' :
                   'Critical Action Items'}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {user.role === 'accounts' ? 'Leads awaiting financial receipt verification.' : `Priority items in ${activeBranch} requiring your attention.`}
                </p>
              </div>
              <Link href={user.role === 'bd' || user.role === 'accounts' ? '/leads' : '/assignments'}>
                <button className="text-xs font-bold text-amber-500 hover:underline uppercase tracking-wider">
                  View All <ArrowRight className="inline w-3 h-3 ml-1" />
                </button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {user.role === 'accounts' && leadsNeedingAdvance.length > 0 ? (
                  leadsNeedingAdvance.map((lead) => (
                    <Link key={lead.id} href={`/leads/${lead.id}`}>
                      <div className="flex items-center justify-between p-4 rounded-lg border border-amber-200 bg-amber-50/30 hover:bg-amber-100/50 transition-colors mb-2">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono font-bold text-amber-600">LEAD ID: {lead.id.toUpperCase()}</span>
                            <span className="font-bold text-sm text-foreground">{lead.clientName}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">Asset: {lead.assetType} • Needs Advance Clearance</span>
                        </div>
                        <Badge variant="outline" className="text-[10px] font-bold uppercase border-amber-300 text-amber-700 bg-white">Verify Payment</Badge>
                      </div>
                    </Link>
                  ))
                ) : filteredAssignments.length > 0 ? (
                  filteredAssignments.slice(0, 4).map((assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-background hover:bg-secondary/20 transition-colors">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono font-bold text-muted-foreground">{assignment.jobNumber || assignment.id.toUpperCase()}</span>
                          <span className="font-bold text-sm text-foreground">{assignment.title}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{assignment.clientName} • {assignment.assetType}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={cn(
                          "px-2 py-1 rounded-full text-[10px] font-bold border",
                          assignment.subStatus === SubStatus.CLOSED || assignment.subStatus === SubStatus.ARCHIVED 
                            ? "bg-green-100/10 text-green-600 border-green-600/20" 
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        )}>
                          {StatusDisplayLabels[assignment.subStatus]}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center bg-slate-50 rounded-lg border-2 border-dashed">
                    <p className="text-xs text-muted-foreground">No active items found requiring your immediate attention.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm flex flex-col bg-card">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Resource Intelligence</CardTitle>
              <p className="text-sm text-muted-foreground">Current workload distribution.</p>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={utilizationData} layout="vertical" margin={{ left: 0, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '10px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Bar dataKey="usage" radius={[0, 4, 4, 0]} barSize={20}>
                      {utilizationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.usage > 90 ? '#ef4444' : entry.usage > 70 ? '#f59e0b' : '#10b981'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-auto pt-4 border-t border-border space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground font-bold uppercase">Health Index</span>
                  <span className="font-bold text-green-600">STABLE</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground font-bold uppercase">Efficiency</span>
                  <span className="font-bold text-amber-500">84%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Row: Financial Trend & Pipeline Pie */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <LineChartIcon className="w-5 h-5 text-amber-500" /> Financial Velocity
                </CardTitle>
                <CardDescription>Revenue trajectory for {activeBranch} Office.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueTrendData}>
                  <XAxis dataKey="month" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis fontSize={10} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#f59e0b" 
                    strokeWidth={3} 
                    dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-blue-500" /> Assignment Distribution
                </CardTitle>
                <CardDescription>Operational lifecycle breakdown.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-2 pr-4">
                {statusDistributionData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">{item.name} ({item.value})</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
