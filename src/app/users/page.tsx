
"use client"

import { useState, useEffect } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  ShieldCheck, 
  Briefcase,
  UserCheck
} from "lucide-react"
import { cn } from "@/lib/utils"

const mockUsers = [
  { id: 'u1', name: 'Rajesh Kumar', email: 'rajesh.k@verifyflow.ai', role: 'Lead Engineer', status: 'Active', workload: 4, lastLogin: '2024-03-18T10:30:00Z' },
  { id: 'u2', name: 'Sarah Smith', email: 'sarah.s@verifyflow.ai', role: 'Lead Engineer', status: 'Active', workload: 2, lastLogin: '2024-03-18T09:15:00Z' },
  { id: 'u3', name: 'Dr. Mehta', email: 'mehta.d@verifyflow.ai', role: 'Chief Engineer', status: 'Active', workload: 12, lastLogin: '2024-03-17T16:45:00Z' },
  { id: 'u4', name: 'Anil P.', email: 'anil.p@verifyflow.ai', role: 'Operator', status: 'Active', workload: 0, lastLogin: '2024-03-18T11:00:00Z' },
  { id: 'u5', name: 'Mr. Singh', email: 'singh.m@verifyflow.ai', role: 'Director', status: 'Active', workload: 1, lastLogin: '2024-03-15T14:20:00Z' },
  { id: 'u6', name: 'Priya Verma', email: 'priya.v@verifyflow.ai', role: 'Accounts Team', status: 'Active', workload: 0, lastLogin: '2024-03-18T08:00:00Z' },
  { id: 'u7', name: 'James Wilson', email: 'j.wilson@auditor.com', role: 'Auditor', status: 'Active', workload: 0, lastLogin: '2024-03-10T10:00:00Z' },
  { id: 'u8', name: 'Amit Gupta', email: 'amit.g@verifyflow.ai', role: 'BD Team', status: 'Inactive', workload: 0, lastLogin: '2024-02-28T11:30:00Z' },
];

export default function UserManagementPage() {
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredUsers = mockUsers.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-5 h-5 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-primary">User Management</h1>
            </div>
            <p className="text-muted-foreground">Manage roles, access permissions, and track professional workloads.</p>
          </div>
          <Button className="gap-2 bg-accent hover:opacity-90">
            <UserPlus className="w-4 h-4" /> Provision New User
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Professional Staff</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">142</span>
                <UserCheck className="w-4 h-4 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Average Engineer Workload</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">4.2 Jobs</span>
                <Briefcase className="w-4 h-4 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">RBAC Integrity Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-green-600">Verified</span>
                <ShieldCheck className="w-4 h-4 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-10" 
              placeholder="Search by name, email, or role..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Role Filter
          </Button>
        </div>

        <div className="bg-white rounded-lg border shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User / Email</TableHead>
                <TableHead>System Role</TableHead>
                <TableHead>Current Workload</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-secondary/5">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-[10px] font-bold">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm">{user.name}</span>
                        <span className="text-[10px] text-muted-foreground font-mono">{user.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-tight">
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.role === 'Lead Engineer' || user.role === 'Chief Engineer' ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full",
                              user.workload > 8 ? "bg-red-500" : user.workload > 4 ? "bg-amber-500" : "bg-green-500"
                            )}
                            style={{ width: `${Math.min((user.workload / 15) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold">{user.workload} Jobs</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[10px] uppercase font-bold",
                      user.status === 'Active' ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
                    )}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {mounted ? new Date(user.lastLogin).toLocaleString() : '...'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  )
}
