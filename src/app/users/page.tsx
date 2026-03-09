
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
  ShieldCheck, 
  UserCheck,
  MapPin
} from "lucide-react"
import { cn } from "@/lib/utils"
import { mockUsers } from "../lib/mock-data"
import { Branch, User } from "../lib/types"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

const branches: Branch[] = ['Pune', 'Mumbai', 'Bangalore', 'Delhi'];

export default function UserManagementPage() {
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isAccessDialogOpen, setIsAccessDialogOpen] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleOpenAccess = (user: User) => {
    setSelectedUser(user)
    setIsAccessDialogOpen(true)
  }

  const toggleBranchAccess = (branch: Branch) => {
    if (!selectedUser) return
    const newAccess = selectedUser.accessibleBranches.includes(branch)
      ? selectedUser.accessibleBranches.filter(b => b !== branch)
      : [...selectedUser.accessibleBranches, branch]
    
    setSelectedUser({ ...selectedUser, accessibleBranches: newAccess })
  }

  const saveAccessChanges = () => {
    if (!selectedUser) return
    
    // Update local state for table
    const updatedUsers = users.map(u => u.id === selectedUser.id ? selectedUser : u);
    setUsers(updatedUsers)
    
    // Sync with localStorage if the edited user is the currently logged-in persona
    const storedUserStr = localStorage.getItem('verifyflow_user');
    if (storedUserStr) {
      const currentUser = JSON.parse(storedUserStr);
      if (currentUser.id === selectedUser.id) {
        localStorage.setItem('verifyflow_user', JSON.stringify({
          ...currentUser,
          accessibleBranches: selectedUser.accessibleBranches
        }));
        
        // Dispatch custom event to notify SidebarNav
        window.dispatchEvent(new Event('user-sync'));
      }
    }

    setIsAccessDialogOpen(false)
    toast({
      title: "Access Updated",
      description: `Branch access for ${selectedUser.name} has been updated.`
    })
  }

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
            <p className="text-muted-foreground">Manage roles, cross-branch access, and track workloads.</p>
          </div>
          <Button className="gap-2 bg-primary text-primary-foreground font-bold">
            <UserPlus className="w-4 h-4" /> Provision New User
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Active Professional Staff</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{users.length}</span>
                <UserCheck className="w-4 h-4 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Cross-Branch Enabled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{users.filter(u => u.accessibleBranches.length > 1).length}</span>
                <MapPin className="w-4 h-4 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">RBAC Integrity Status</CardTitle>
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

        <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">User / Email</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">System Role</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Home Branch</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Branch Access</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Status</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-secondary/10">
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
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs font-medium">{user.homeBranch}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {user.accessibleBranches.map(branch => (
                        <Badge key={branch} className="text-[8px] bg-muted text-muted-foreground hover:bg-muted border-none font-bold uppercase">
                          {branch}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[10px] uppercase font-bold border",
                      user.status === 'Active' 
                        ? "bg-green-500/10 text-green-600 border-green-500/20" 
                        : "bg-red-500/10 text-red-600 border-red-500/20"
                    )}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="font-bold text-primary text-xs uppercase tracking-widest" onClick={() => handleOpenAccess(user)}>
                      Manage Access
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Dialog open={isAccessDialogOpen} onOpenChange={setIsAccessDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Manage Location Access</DialogTitle>
              <DialogDescription>
                Grant or revoke cross-branch access for <strong>{selectedUser?.name}</strong>.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="p-4 bg-muted/50 rounded-lg border">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3 block">Available Locations</Label>
                <div className="grid grid-cols-2 gap-4">
                  {branches.map(branch => (
                    <div key={branch} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`branch-${branch}`} 
                        checked={selectedUser?.accessibleBranches.includes(branch)}
                        onCheckedChange={() => toggleBranchAccess(branch)}
                      />
                      <label 
                        htmlFor={`branch-${branch}`} 
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {branch}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                <div className="flex gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Changes will take effect immediately. Users can switch between their granted locations via the location switcher in the sidebar.
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAccessDialogOpen(false)}>Cancel</Button>
              <Button onClick={saveAccessChanges} className="bg-primary text-primary-foreground">Save Permissions</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
