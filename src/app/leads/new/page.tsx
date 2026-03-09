
"use client"

import { SidebarNav } from "@/components/layout/sidebar-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { ArrowLeft, Save, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function NewLeadPage() {
  const router = useRouter()

  const handleSave = () => {
    // In a real app, this would save to Firestore
    router.push('/leads')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarNav />
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8">
          <Link href="/leads" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Leads
          </Link>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h1 className="text-3xl font-bold font-headline text-primary">New Lead Intake</h1>
          </div>
          <p className="text-muted-foreground">Record a new valuation opportunity and define its scope.</p>
        </header>

        <div className="max-w-4xl mx-auto space-y-8 pb-20">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-headline">Client & Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="clientName">Entity / Client Name</Label>
                <Input id="clientName" placeholder="e.g. Global Tech Corp" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPerson">Primary Contact Person</Label>
                <Input id="contactPerson" placeholder="Full name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="contact@client.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" placeholder="+1..." />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-headline">Opportunity Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Asset Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select asset type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="re">Commercial Real Estate</SelectItem>
                      <SelectItem value="pm">Plant & Machinery</SelectItem>
                      <SelectItem value="biz">Business Equity</SelectItem>
                      <SelectItem value="res">Residential Project</SelectItem>
                      <SelectItem value="land">Land Assessment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Lead Source</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="How did they find us?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="web">Website Form</SelectItem>
                      <SelectItem value="ref">Referral</SelectItem>
                      <SelectItem value="outreach">BD Team Outreach</SelectItem>
                      <SelectItem value="direct">Direct Walk-in</SelectItem>
                      <SelectItem value="partner">Banking Partner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="requirements">Scope of Work & Requirements</Label>
                <Textarea 
                  id="requirements" 
                  className="min-h-[120px]" 
                  placeholder="Describe the client's needs, valuation purpose, and specific assets to be appraised..." 
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Link href="/leads">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button onClick={handleSave} className="gap-2 bg-accent hover:opacity-90">
              <Save className="w-4 h-4" /> Initialize Lead
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
