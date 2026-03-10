
"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Users, 
  History, 
  PlusCircle,
  TrendingUp,
  CreditCard,
  BarChart4,
  LogOut,
  Building2,
  MapPin,
  ChevronDown
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu"
import { Branch } from "@/app/lib/types"

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['admin', 'bd', 'engineer', 'chief', 'director', 'accounts'] },
  { name: 'Leads & CRM', href: '/leads', icon: TrendingUp, roles: ['admin', 'bd', 'accounts'] },
  { name: 'Assignments', href: '/assignments', icon: Briefcase, roles: ['admin', 'engineer', 'chief'] },
  { name: 'Client Master', href: '/clients', icon: Building2, roles: ['admin', 'bd'] },
  { name: 'Reports', href: '/reports', icon: FileText, roles: ['admin', 'engineer', 'chief', 'accounts'] },
  { name: 'Invoices', href: '/invoices', icon: CreditCard, roles: ['admin', 'accounts'] },
  { name: 'Intelligence', href: '/analytics', icon: BarChart4, roles: ['admin', 'chief', 'director'] },
  { name: 'Audit Logs', href: '/audit', icon: History, roles: ['admin', 'director'] },
  { name: 'User Management', href: '/users', icon: Users, roles: ['admin', 'director'] },
]

export function SidebarNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [mounted, setMounted] = useState(false)
  const [activeBranch, setActiveBranch] = useState<Branch>('Pune')

  const loadUserData = useCallback(() => {
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      setUser(parsedUser)
      const savedBranch = localStorage.getItem('verifyflow_active_branch')
      setActiveBranch((savedBranch as Branch) || parsedUser.homeBranch || 'Pune')
    }
  }, [])

  useEffect(() => {
    loadUserData()
    setMounted(true)

    // Listen for storage changes or custom sync events
    window.addEventListener('storage', loadUserData)
    window.addEventListener('user-sync', loadUserData)
    
    return () => {
      window.removeEventListener('storage', loadUserData)
      window.removeEventListener('user-sync', loadUserData)
    }
  }, [loadUserData])

  const handleBranchSwitch = (branch: Branch) => {
    setActiveBranch(branch)
    localStorage.setItem('verifyflow_active_branch', branch)
    router.refresh()
  }

  const handleLogout = () => {
    localStorage.removeItem('verifyflow_user')
    localStorage.removeItem('verifyflow_active_branch')
    router.push('/login')
  }

  if (!mounted) return null

  const filteredNavItems = navItems.filter(item => 
    !user || item.roles.includes(user.role)
  )

  const accessibleBranches: Branch[] = user?.accessibleBranches || ['Pune']
  const isAdmin = user?.role === 'admin' || user?.role === 'director'

  return (
    <div className="flex flex-col h-full bg-card dark:bg-black w-64 border-r border-border dark:border-slate-900 shadow-sm font-body transition-colors">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#F59E0B] rounded-lg flex items-center justify-center text-black font-bold shadow-lg">V</div>
            <span className="text-xl font-bold tracking-tight text-foreground dark:text-white font-headline">VerifyFlow</span>
          </div>
          <ThemeToggle />
        </div>

        {/* Branch Switcher UI */}
        <div className="mb-6">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center justify-between w-full p-2 px-3 rounded-lg border bg-accent/5 hover:bg-accent/10 transition-all group">
                <div className="flex items-center gap-2 overflow-hidden">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <div className="flex flex-col items-start overflow-hidden">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Location</span>
                    <span className="text-xs font-bold truncate">{activeBranch}</span>
                  </div>
                </div>
                <ChevronDown className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52" align="start">
              <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Switch Branch</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {accessibleBranches.map((branch) => (
                <DropdownMenuItem 
                  key={branch} 
                  onClick={() => handleBranchSwitch(branch)}
                  className={cn(
                    "flex items-center gap-2 cursor-pointer",
                    activeBranch === branch ? "bg-primary/10 font-bold text-primary" : ""
                  )}
                >
                  <MapPin className="w-3 h-3" />
                  {branch}
                </DropdownMenuItem>
              ))}
              {(accessibleBranches.length <= 1 && !isAdmin) && (
                <div className="px-2 py-1.5 text-[10px] text-muted-foreground italic border-t mt-1">
                  Contact admin for cross-branch access.
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <nav className="space-y-1">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-all",
                  isActive 
                    ? "bg-primary text-black shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-accent/10 hover:text-foreground dark:hover:bg-slate-900 dark:hover:text-white"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive ? "text-black" : "text-muted-foreground")} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-border dark:border-slate-900 bg-muted/30 dark:bg-black/50 space-y-4">
        {(user?.role === 'admin' || user?.role === 'bd') && (
          <Link href="/leads/new">
            <button className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-bold text-black bg-primary rounded-md shadow-lg hover:opacity-90 transition-all uppercase tracking-wider border border-black/10">
              <PlusCircle className="w-4 h-4" />
              New Lead Intake
            </button>
          </Link>
        )}
        {(user?.role === 'engineer' || user?.role === 'chief') && (
          <Link href="/assignments/new">
            <button className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-bold text-black bg-primary rounded-md shadow-lg hover:opacity-90 transition-all uppercase tracking-wider border border-black/10">
              <PlusCircle className="w-4 h-4" />
              New Job Card
            </button>
          </Link>
        )}
        
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-accent/5 dark:bg-slate-900/50 border border-border dark:border-transparent">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0 uppercase">
              {user?.name ? user.name.split(' ').map((n: string) => n[0]).join('') : 'U'}
            </div>
            <div className="flex flex-col overflow-hidden text-left">
              <span className="text-sm font-medium truncate text-foreground dark:text-slate-100">{user?.name || 'Guest User'}</span>
              <span className="text-[10px] text-muted-foreground truncate uppercase tracking-widest font-bold">{user?.role || 'User'}</span>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-[10px] font-bold text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-all uppercase tracking-widest"
          >
            <LogOut className="w-3 h-3" />
            Sign Out Session
          </button>
        </div>
      </div>
    </div>
  )
}
