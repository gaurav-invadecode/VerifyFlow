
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

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Leads & CRM', href: '/leads', icon: TrendingUp },
  { name: 'Assignments', href: '/assignments', icon: Briefcase },
  { name: 'Client Master', href: '/clients', icon: Building2 },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Invoices', href: '/invoices', icon: CreditCard },
  { name: 'Intelligence', href: '/analytics', icon: BarChart4 },
  { name: 'Audit Logs', href: '/audit', icon: History },
  { name: 'User Management', href: '/users', icon: Users },
]

export function SidebarNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<{name: string, email: string} | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('verifyflow_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    } else {
      router.push('/login')
    }
    setMounted(true)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('verifyflow_user')
    router.push('/login')
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-full bg-white border-r w-64 shadow-sm">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">V</div>
          <span className="text-xl font-bold tracking-tight text-primary font-headline">VerifyFlow AI</span>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:bg-secondary hover:text-primary"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t bg-secondary/30 space-y-4">
        <Link href="/assignments/new">
          <button className="flex items-center gap-2 w-full px-3 py-2 text-sm font-semibold text-white bg-accent rounded-md shadow-sm hover:opacity-90 transition-opacity">
            <PlusCircle className="w-4 h-4" />
            New Assignment
          </button>
        </Link>
        
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0 uppercase">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'U'}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{user?.name || 'Guest User'}</span>
              <span className="text-[10px] text-muted-foreground truncate">{user?.email || 'Not logged in'}</span>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-md transition-colors uppercase tracking-wider"
          >
            <LogOut className="w-3 h-3" />
            Logout Session
          </button>
        </div>
      </div>
    </div>
  )
}
