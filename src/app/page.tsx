
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  DollarSign,
  BarChart3,
  ArrowRight
} from "lucide-react"
import { mockAssignments } from "./lib/mock-data"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell 
} from "recharts"

const utilizationData = [
  { name: 'Rajesh K.', usage: 85 },
  { name: 'Sarah S.', usage: 42 },
  { name: 'Dr. Mehta', usage: 92 },
  { name: 'Anil P.', usage: 20 },
];

export default function Dashboard() {
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const user = localStorage.getItem('verifyflow_user')
    if (!user) {
      router.push('/login')
    }
    setMounted(true)
  }, [router])

  if (!mounted) return null

  const stats = [
    { title: "Pipeline Value", value: "$420,500", icon: TrendingUp, color: "text-amber-500" },
    { title: "Overdue Payments", value: "$12,400", icon: DollarSign, color: "text-red-500" },
    { title: "Pending Review", value: "8 Jobs", icon: Clock, color: "text-purple-500" },
    { title: "Active Utilization", value: "78%", icon: BarChart3, color: "text-green-500" },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold font-headline text-slate-900">Firm Overview</h1>
          <p className="text-muted-foreground">Strategic dashboard for valuation firm operations.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title} className="border-none shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-headline">Critical Action Items</CardTitle>
                <p className="text-sm text-muted-foreground">Assignments requiring immediate attention.</p>
              </div>
              <Link href="/assignments">
                <button className="text-xs font-bold text-amber-500 hover:underline uppercase tracking-wider">Full Pipeline <ArrowRight className="inline w-3 h-3 ml-1" /></button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockAssignments.slice(0, 4).map((assignment) => (
                  <div key={assignment.id} className="flex items-center justify-between p-4 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono font-bold text-slate-400">{assignment.id.toUpperCase()}</span>
                        <span className="font-bold text-sm text-slate-900">{assignment.title}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{assignment.clientName} • {assignment.assetType}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        {assignment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Engineer Utilization</CardTitle>
              <p className="text-sm text-muted-foreground">Active workload capacity per lead engineer.</p>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={utilizationData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={80} fontSize={12} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="usage" radius={[0, 4, 4, 0]} barSize={20}>
                    {utilizationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.usage > 90 ? '#ef4444' : entry.usage > 70 ? '#f59e0b' : '#10b981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Avg. Workload</span>
                  <span className="font-bold">4.2 Jobs</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Available Capacity</span>
                  <span className="font-bold text-green-600">22%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
