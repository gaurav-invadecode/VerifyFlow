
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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Search, 
  Filter, 
  Building2, 
  UserPlus, 
  Mail, 
  Phone, 
  ShieldCheck, 
  AlertTriangle,
  Loader2,
  Plus
} from "lucide-react"
import { mockClients } from "../lib/mock-data"
import { cn } from "@/lib/utils"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Client } from "../lib/types"

export default function ClientMasterPage() {
  const { toast } = useToast()
  const [mounted, setMounted] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [clients, setClients] = useState<Client[]>(mockClients)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [newClient, setNewClient] = useState({
    company: "",
    name: "",
    email: "",
    phone: ""
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddClient = () => {
    if (!newClient.company || !newClient.name || !newClient.email || !newClient.phone) {
      toast({
        variant: "destructive",
        title: "Mandatory Fields Missing",
        description: "Please provide Company, Contact Person, Email, and Phone."
      })
      return
    }

    setIsSubmitting(true)
    
    // Simulate API call
    setTimeout(() => {
      const clientToAdd: Client = {
        id: `c-${Date.now()}`,
        company: newClient.company,
        name: newClient.name,
        email: newClient.email,
        phone: newClient.phone,
        tenantId: 't1'
      }

      setClients([clientToAdd, ...clients])
      setIsSubmitting(false)
      setIsAddDialogOpen(false)
      setNewClient({ company: "", name: "", email: "", phone: "" })
      
      toast({
        title: "Client Registered",
        description: `${clientToAdd.company} has been added to the master directory.`
      })
    }, 1000)
  }

  if (!mounted) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-5 h-5 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-primary">Client Master</h1>
            </div>
            <p className="text-muted-foreground">Central directory of corporate entities and primary contacts.</p>
          </div>
          <Button className="gap-2 bg-primary text-primary-foreground font-bold h-11 px-6 shadow-lg shadow-primary/20" onClick={() => setIsAddDialogOpen(true)}>
            <UserPlus className="w-4 h-4" /> Add New Client
          </Button>
        </header>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-10 h-11 bg-card border-border shadow-sm" 
              placeholder="Search by company name, contact, or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2 h-11 font-bold uppercase text-[10px] tracking-widest">
            <Filter className="w-4 h-4" /> Filter by Type
          </Button>
        </div>

        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Entity / Company</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Primary Contact</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Engagement History</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-widest">Conflict Check</TableHead>
                <TableHead className="text-right text-[10px] font-bold uppercase tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client.id} className="hover:bg-secondary/5 border-border">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm text-primary">{client.company || 'Private Individual'}</span>
                      <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-tight">ID: {client.id.toUpperCase()}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold">{client.name}</span>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Mail className="w-3 h-3" /> {client.email}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Phone className="w-3 h-3" /> {client.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium">3 Active Jobs</span>
                      <span className="text-[10px] text-muted-foreground">Last updated 2 days ago</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-green-600">
                      <ShieldCheck className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase">Clear</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="font-bold text-primary text-xs uppercase tracking-widest hover:bg-primary/10 hover:text-primary">View History</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-headline flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" /> Register New Client
              </DialogTitle>
              <DialogDescription>
                Add a new entity to the master database for assignment linking and conflict checks.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="space-y-2">
                <Label htmlFor="company" className="text-[10px] font-bold uppercase text-muted-foreground">Entity / Company Name</Label>
                <Input 
                  id="company" 
                  placeholder="e.g. Skyline Infrastructure Ltd." 
                  className="h-10" 
                  value={newClient.company}
                  onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[10px] font-bold uppercase text-muted-foreground">Primary Contact Person</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. John Doe" 
                  className="h-10" 
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[10px] font-bold uppercase text-muted-foreground">Work Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="contact@client.com" 
                    className="h-10" 
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-[10px] font-bold uppercase text-muted-foreground">Phone Number</Label>
                  <Input 
                    id="phone" 
                    placeholder="+91..." 
                    className="h-10" 
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10 flex gap-3">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Registering a new client automatically triggers a background independence check against active assignments.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={handleAddClient} 
                disabled={isSubmitting}
                className="bg-primary text-primary-foreground h-10 px-8 font-bold uppercase text-xs tracking-widest gap-2"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add to Master
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
