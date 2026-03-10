"use client"

import { useState, useRef, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { 
  Camera, 
  ArrowLeft, 
  MapPin, 
  CheckCircle2, 
  CloudOff, 
  Wifi, 
  Info,
  ListTodo,
  FileSearch,
  Zap,
  Loader2,
  AlertTriangle,
  CreditCard,
  Check
} from "lucide-react"
import { mockAssignments, mockComparables } from "@/app/lib/mock-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function SiteVisitPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const assignment = mockAssignments.find(a => a.id === params.id) || mockAssignments[0]
  
  const [isOnline, setIsOnline] = useState(true)
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  
  const [photos, setPhotos] = useState<any[]>([])
  const [checklist, setChecklist] = useState([
    { task: 'Verify Physical Boundaries', completed: false },
    { task: 'Area Measurements / Carpet Area', completed: false },
    { task: 'Structure Condition Assessment', completed: false },
    { task: 'Neighborhood Influence Check', completed: false },
    { task: 'Infrastructure Availability (Road/Power)', completed: false },
    { task: 'Confirm Asset Occupancy Status', completed: false },
  ])

  const [onSitePaymentCollected, setOnSitePaymentCollected] = useState(false)

  // Simulate network status
  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', handleStatus)
    window.addEventListener('offline', handleStatus)
    return () => {
      window.removeEventListener('online', handleStatus)
      window.removeEventListener('offline', handleStatus)
    }
  }, [])

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({video: { facingMode: 'environment' }})
        setHasCameraPermission(true)
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        
        // Mock GPS capture
        setCoords({ lat: 28.6139 + (Math.random() - 0.5) * 0.01, lng: 77.2090 + (Math.random() - 0.5) * 0.01 })
      } catch (error) {
        console.error('Error accessing camera:', error)
        setHasCameraPermission(false)
      }
    }
    getCameraPermission()
  }, [])

  const capturePhoto = () => {
    setIsCapturing(true)
    setTimeout(() => {
      const newPhoto = {
        id: Date.now().toString(),
        url: `https://picsum.photos/seed/${Math.random()}/600/400`,
        timestamp: new Date().toISOString(),
        coordinates: coords
      }
      setPhotos([newPhoto, ...photos])
      setIsCapturing(false)
      toast({
        title: "Photo Captured",
        description: `Geo-tagged and time-stamped for audit trail.`,
      })
    }, 800)
  }

  const toggleTask = (index: number) => {
    const newChecklist = [...checklist]
    newChecklist[index].completed = !newChecklist[index].completed
    setChecklist(newChecklist)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Mobile Top Bar */}
      <header className="bg-primary text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-sm font-bold truncate max-w-[150px]">{assignment.title}</h1>
            <p className="text-[10px] text-primary-foreground/70 uppercase font-bold tracking-wider">Field SOP Active</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isOnline ? <Wifi className="w-4 h-4 text-green-400" /> : <CloudOff className="w-4 h-4 text-red-400" />}
          <span className="text-[10px] font-bold uppercase">{isOnline ? 'Live' : 'Cached'}</span>
        </div>
      </header>

      <main className="flex-1 p-4 pb-24 max-w-lg mx-auto w-full">
        {!assignment.advancePaid && !onSitePaymentCollected && (
          <Alert className="mb-4 bg-amber-50 border-amber-200">
            <CreditCard className="w-4 h-4 text-amber-600" />
            <AlertTitle className="text-xs font-bold uppercase text-amber-800 tracking-tight">Payment Instruction</AlertTitle>
            <AlertDescription className="text-[10px] flex justify-between items-center text-amber-700">
              Advance professional fee not yet received. Collect on-site if possible.
              <Button size="sm" variant="outline" className="h-7 text-[8px] bg-white border-amber-300" onClick={() => {
                setOnSitePaymentCollected(true)
                toast({ title: "Collection Logged", description: "Payment receipt will be synced with Accounts." })
              }}>Logged On-site</Button>
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="capture" className="space-y-4">
          <TabsList className="grid grid-cols-3 w-full h-12">
            <TabsTrigger value="capture" className="gap-2"><Camera className="w-4 h-4" /> Media</TabsTrigger>
            <TabsTrigger value="checklist" className="gap-2"><ListTodo className="w-4 h-4" /> Field SOP</TabsTrigger>
            <TabsTrigger value="info" className="gap-2"><Info className="w-4 h-4" /> Context</TabsTrigger>
          </TabsList>

          <TabsContent value="capture" className="space-y-4">
            <Card className="overflow-hidden border-2 border-primary/20">
              <div className="aspect-video bg-black relative flex items-center justify-center">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {!hasCameraPermission && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 text-white p-6 text-center">
                    <AlertTriangle className="w-8 h-8 text-yellow-500 mb-2" />
                    <p className="text-sm font-bold">Camera Required</p>
                    <p className="text-xs text-slate-400">Firm SOP mandates live site photos.</p>
                  </div>
                )}
                {coords && (
                  <div className="absolute top-2 left-2 bg-black/50 text-[10px] text-white px-2 py-1 rounded font-mono">
                    {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                  </div>
                )}
              </div>
              <CardContent className="p-4 flex justify-center">
                <Button 
                  size="lg" 
                  className="rounded-full w-16 h-16 bg-accent hover:bg-accent/90 shadow-xl"
                  onClick={capturePhoto}
                  disabled={isCapturing || !hasCameraPermission}
                >
                  {isCapturing ? <Loader2 className="w-8 h-8 animate-spin" /> : <Zap className="w-8 h-8 fill-white" />}
                </Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-3">
              {photos.map(p => (
                <div key={p.id} className="relative aspect-square rounded-lg overflow-hidden border shadow-sm">
                  <img src={p.url} className="w-full h-full object-cover" alt="Site Evidence" />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-[8px] text-white font-mono flex justify-between">
                    <span>{new Date(p.timestamp).toLocaleTimeString()}</span>
                    <span>GEO-OK</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="checklist" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider">Field Verification SOP</CardTitle>
                <CardDescription className="text-[10px]">Mandatory activities for technical integrity.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {checklist.map((item, idx) => (
                  <div 
                    key={idx} 
                    className={cn(
                      "flex items-center justify-between p-4 rounded-lg border-2 transition-all active:scale-[0.98]",
                      item.completed ? "bg-green-50 border-green-200" : "bg-white border-slate-100"
                    )}
                    onClick={() => toggleTask(idx)}
                  >
                    <span className={cn("text-sm font-medium", item.completed ? "text-green-800" : "text-slate-700")}>
                      {item.task}
                    </span>
                    <div className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                      item.completed ? "bg-green-500 border-green-500 text-white" : "border-slate-300"
                    )}>
                      {item.completed && <Check className="w-4 h-4" />}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="info" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Technical Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 flex gap-3">
                  <Info className="w-5 h-5 text-blue-600 shrink-0" />
                  <p className="text-[10px] text-blue-800 font-medium leading-relaxed">
                    <strong>Asset Purpose:</strong> {assignment.assetType} Valuation for Bank Finance. Ensure you collect details on property age and maintenance status.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Nearby Comparables</h4>
                  {mockComparables.map(comp => (
                    <div key={comp.id} className="p-3 bg-white border rounded text-[10px] flex justify-between">
                      <span>{comp.address}</span>
                      <span className="font-bold text-primary">{comp.price}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur border-t z-50 flex gap-3 max-w-lg mx-auto w-full shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <Button variant="outline" className="flex-1 font-bold uppercase text-[10px]" onClick={() => router.back()}>Cancel Visit</Button>
        <Button className="flex-1 bg-green-600 hover:bg-green-700 font-bold uppercase text-[10px]" onClick={() => {
          toast({ title: "Site Data Saved", description: "All observations and media synced with job card." })
          router.push(`/assignments/${assignment.id}`)
        }}>
          Finalize & Sync Data
        </Button>
      </div>
    </div>
  )
}
