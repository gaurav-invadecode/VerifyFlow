
"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  ShieldCheck, 
  Search, 
  Calculator, 
  Settings,
  CreditCard,
  UserCircle,
  Lock,
  Mail
} from "lucide-react"

const roles = [
  { id: 'admin', name: 'Admin / Operations', icon: Settings, color: 'bg-slate-900', email: 'admin@verifyflow.ai' },
  { id: 'bd', name: 'BD Team', icon: TrendingUp, color: 'bg-amber-500', email: 'bd@verifyflow.ai' },
  { id: 'engineer', name: 'Engineer / Analyst', icon: Calculator, color: 'bg-blue-600', email: 'engineer@verifyflow.ai' },
  { id: 'chief', name: 'Chief Engineer', icon: ShieldCheck, color: 'bg-purple-600', email: 'chief@verifyflow.ai' },
  { id: 'director', name: 'Director', icon: UserCircle, color: 'bg-indigo-700', email: 'director@verifyflow.ai' },
  { id: 'accounts', name: 'Accounts Team', icon: CreditCard, color: 'bg-emerald-600', email: 'accounts@verifyflow.ai' },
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
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4 font-body">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500 rounded-2xl mb-4 text-slate-900 font-bold text-3xl shadow-2xl">V</div>
          <h1 className="text-4xl font-bold font-headline text-white mb-2 tracking-tight">VerifyFlow AI</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Professional Valuation Operating System</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <Card className="border-none shadow-2xl bg-white">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-headline text-slate-900">Enterprise Sign-In</CardTitle>
              <CardDescription>Enter your professional credentials to access the vault.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Work Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input id="email" type="email" placeholder="name@firm.com" className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Security Token / Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input id="password" type="password" placeholder="••••••••" className="pl-10" />
                </div>
              </div>
              <Button className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold h-11" disabled>
                Sign In to Workspace
              </Button>
              <div className="text-center">
                <button className="text-[10px] text-slate-500 hover:underline font-bold uppercase tracking-wider">Trouble Logging In?</button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-px bg-slate-800 flex-1"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Demo Access Personas</span>
              <div className="h-px bg-slate-800 flex-1"></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {roles.map((role) => (
                <button
                  key={role.id}
                  className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 hover:bg-slate-800 hover:border-amber-500/50 transition-all text-left group"
                  onClick={() => handleLogin(role)}
                >
                  <role.icon className="w-5 h-5 text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-[11px] font-bold text-white uppercase tracking-wider">{role.name}</p>
                  <p className="text-[9px] text-slate-500 truncate">{role.email}</p>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/10">
              <div className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
                <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                  This platform uses SHA-256 document hashing and immutable audit trails. All actions are cryptographically logged for regulatory compliance.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center mt-12 text-[10px] text-slate-600 uppercase font-bold tracking-[0.25em]">
          Regulatory Compliant (IVS, IBBI, RICS) • Professional Grade Infrastructure
        </p>
      </div>
    </div>
  )
}
