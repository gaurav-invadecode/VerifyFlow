
"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  ShieldCheck, 
  Search, 
  Calculator, 
  Settings,
  CreditCard,
  UserCircle
} from "lucide-react"

const roles = [
  { id: 'admin', name: 'Admin / Operations', icon: Settings, color: 'bg-slate-900', email: 'admin@verifyflow.ai' },
  { id: 'bd', name: 'BD Team', icon: TrendingUp, color: 'bg-accent', email: 'bd@verifyflow.ai' },
  { id: 'engineer', name: 'Engineer / Analyst', icon: Calculator, color: 'bg-primary', email: 'engineer@verifyflow.ai' },
  { id: 'chief', name: 'Chief Engineer', icon: ShieldCheck, color: 'bg-purple-600', email: 'chief@verifyflow.ai' },
  { id: 'director', name: 'Director', icon: UserCircle, color: 'bg-indigo-700', email: 'director@verifyflow.ai' },
  { id: 'operator', name: 'Computer Operator', icon: Search, color: 'bg-orange-500', email: 'operator@verifyflow.ai' },
  { id: 'accounts', name: 'Accounts Team', icon: CreditCard, color: 'bg-emerald-600', email: 'accounts@verifyflow.ai' },
  { id: 'client', name: 'Client Portal', icon: Briefcase, color: 'bg-blue-500', email: 'client@external.com' },
  { id: 'auditor', name: 'Auditor', icon: Users, color: 'bg-amber-600', email: 'auditor@compliance.org' },
]

export default function LoginPage() {
  const router = useRouter()

  const handleLogin = (role: typeof roles[0]) => {
    localStorage.setItem('verifyflow_user', JSON.stringify({
      id: role.id,
      name: role.name,
      email: role.email,
      role: role.id
    }))
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4 text-white font-bold text-3xl shadow-xl">V</div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 mb-2">VerifyFlow AI</h1>
          <p className="text-muted-foreground">Professional Valuation Operating System</p>
        </div>

        <Card className="border-none shadow-2xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl font-headline">Select Persona to Enter</CardTitle>
            <CardDescription>Experience the workflow from different role perspectives.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roles.map((role) => (
                <Button
                  key={role.id}
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all group"
                  onClick={() => handleLogin(role)}
                >
                  <div className={`p-2 rounded-lg ${role.color} text-white group-hover:scale-110 transition-transform`}>
                    <role.icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs uppercase tracking-wider">{role.name}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <p className="text-center mt-8 text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em]">
          Regulatory Grade Security • SHA-256 Verified • Immutable Audit Trail
        </p>
      </div>
    </div>
  )
}
