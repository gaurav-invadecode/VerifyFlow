
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ArrowUpRight
} from "lucide-react"
import { mockAssignments } from "./lib/mock-data"
import Link from "next/link"
import { useRouter } from "next/navigation"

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
    { title: "Active Jobs", value: "24", icon: Briefcase, color: "text-primary" },
    { title: "Pending Review", value: "8", icon: Clock, color: "text-yellow-600" },
    { title: "Completed (MTD)", value: "42", icon: CheckCircle2, color: "text-green-600" },
    { title: "Due Today", value: "3", icon: AlertCircle, color: "text-red-600" },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold font-headline text-primary">Assignment Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, here is an overview of your current workflow status.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline">Recent Assignments</CardTitle>
                <p className="text-sm text-muted-foreground">Your most recently updated jobs.</p>
              </div>
              <Link href="/assignments" className="text-sm font-medium text-accent hover:underline flex items-center gap-1">
                View All <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockAssignments.map((assignment) => (
                  <div key={assignment.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-secondary/20 transition-colors">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">{assignment.title}</span>
                      <span className="text-xs text-muted-foreground">{assignment.clientName} • {assignment.assetType}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                        {assignment.status}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(assignment.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Quick AI Tools</CardTitle>
              <p className="text-sm text-muted-foreground">Draft responses or check compliance.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <button className="w-full flex items-center justify-between p-3 text-sm border rounded-md hover:bg-secondary/50 transition-colors">
                <span>Fee Proposal Drafting</span>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="w-full flex items-center justify-between p-3 text-sm border rounded-md hover:bg-secondary/50 transition-colors">
                <span>Compliance Checker</span>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="w-full flex items-center justify-between p-3 text-sm border rounded-md hover:bg-secondary/50 transition-colors">
                <span>Data Extraction (OCR)</span>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
