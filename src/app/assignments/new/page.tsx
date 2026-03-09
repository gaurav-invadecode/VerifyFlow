
"use client"

import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { ArrowLeft, Save, Briefcase, Info } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

const serviceLines = [
  'Land', 'Building', 'Plant & Machinery', 'Business', 'Securities', 'TEVS', 'DPR', 'LIER', 'Chartered Engineering'
]

export default function NewAssignmentPage() {
  const router = useRouter()

  const handleCreate = () => {
    // Logic for initializing job card
    router.push('/assignments')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <Link href="/assignments" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Pipeline
          </Link>
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-5 h-5 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-primary">Initialize Job Card</h1>
          </div>
          <p className="text-muted-foreground">Convert a won lead or create a standalone assignment.</p>
        </header>

        <div className="max-w-4xl mx-auto space-y-8 pb-20">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-headline">Assignment Core Details</CardTitle>
              <CardDescription>Define the scope and primary service line for this job.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Assignment Title</Label>
                <Input id="title" placeholder="e.g. Valuation of Blue Star Factory" />
              </div>
              <div className="space-y-2">
                <Label>Service Line</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select service line" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceLines.map(line => (
                      <SelectItem key={line} value={line.toLowerCase().replace(/ /g, '-')}>
                        {line}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="description">Detailed Scope & Asset Description</Label>
                <Textarea id="description" placeholder="Specify asset location, capacity, and valuation purpose..." className="min-h-[100px]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-bold uppercase tracking-wider">Compliance Configuration</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">
                Initializing this job card will trigger the creation of a dedicated **Document Vault** and an **Immutable Audit Trail**. 
                Service-line specific compliance checklists (RICS/IBBI) will be auto-generated.
              </p>
              <div className="flex gap-4">
                <Button onClick={handleCreate} className="gap-2 bg-primary">
                  <Save className="w-4 h-4" /> Initialize & Start Audit
                </Button>
                <Link href="/assignments">
                  <Button variant="outline">Cancel</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
