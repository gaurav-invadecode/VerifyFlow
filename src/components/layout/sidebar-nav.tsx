
"use client"

import { useState, useEffect } from "react"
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
  Building2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['admin', 'bd', 'engineer', 'chief', 'director', 'accounts'] },
  { name: 'Leads & CRM', href: '/leads', icon: TrendingUp, roles: ['admin', 'bd'] },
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
  const [user, setUser] = useState<{name: string, email: string, role: string} | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setMounted(true)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('verifyflow_user')
    router.push('/login')
  }

  if (!mounted) return null

  // Filter navigation items based on the user's role
  const filteredNavItems = navItems.filter(item => 
    !user || item.roles.includes(user.role)
  )

  return (
    <div className="flex flex-col h-full bg-[#0F172A] w-64 border-r border-slate-800 shadow-xl font-body">
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#F59E0B] rounded-lg flex items-center justify-center text-[#0F172A] font-bold shadow-lg">V</div>
            <span className="text-xl font-bold tracking-tight text-white font-headline">VerifyFlow</span>
          </div>
          <ThemeToggle />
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
                    ? "bg-[#F59E0B] text-[#0F172A] shadow-md shadow-amber-500/20" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive ? "text-[#0F172A]" : "text-slate-400")} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-800 bg-slate-900/30 space-y-4">
        {(user?.role === 'admin' || user?.role === 'bd') && (
          <Link href="/leads/new">
            <button className="flex items-center gap-2 w-full px-3 py-2 text-sm font-bold text-[#0F172A] bg-[#F59E0B] rounded-md shadow-lg hover:bg-amber-600 transition-all uppercase tracking-wider border border-[#0F172A]/10">
              <PlusCircle className="w-4 h-4" />
              New Lead Intake
            </button>
          </Link>
        )}
        {(user?.role === 'engineer' || user?.role === 'chief') && (
          <Link href="/assignments/new">
            <button className="flex items-center gap-2 w-full px-3 py-2 text-sm font-bold text-[#0F172A] bg-[#F59E0B] rounded-md shadow-lg hover:bg-amber-600 transition-all uppercase tracking-wider border border-[#0F172A]/10">
              <PlusCircle className="w-4 h-4" />
              New Job Card
            </button>
          </Link>
        )}
        
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/40">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 text-xs font-bold shrink-0 uppercase">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'U'}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate text-slate-100">{user?.name || 'Guest User'}</span>
              <span className="text-[10px] text-slate-500 truncate">{user?.email || 'Demo Access'}</span>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-[10px] font-bold text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-all uppercase tracking-widest"
          >
            <LogOut className="w-3 h-3" />
            Sign Out Session
          </button>
        </div>
      </div>
    </div>
  )
}
