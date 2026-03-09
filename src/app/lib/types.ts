
export type AssignmentStatus = 
  | 'Lead'
  | 'Proposal & Quote'
  | 'Advance & KYC'
  | 'Assignment'
  | 'Site & Data'
  | 'Report Preparation'
  | 'Review & Sign'
  | 'Dispatch & Invoice'
  | 'Closed';

export type LeadStatus = 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected';

export type ReviewStatus = 'Pending' | 'Approved' | 'Query Raised' | 'Skipped';

export interface ReviewLevel {
  role: 'Analyst' | 'Engineer' | 'Chief Engineer' | 'Director';
  status: ReviewStatus;
  user?: string;
  timestamp?: string;
  slaDeadline?: string;
}

export type QueryCategory = 'General' | 'Technical' | 'Regulatory' | 'Financial' | 'Clarification';

export interface AssignmentComment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: string;
  isExternal: boolean; // True if visible to client
  isResolved: boolean;
  category?: QueryCategory;
  slaDeadline?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  aiSuggestedResponse?: string;
}

export type ServiceLine = 
  | 'Land'
  | 'Building'
  | 'Plant & Machinery'
  | 'Business'
  | 'Securities'
  | 'TEVS'
  | 'DPR'
  | 'LIER'
  | 'Chartered Engineering';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
}

export interface Lead {
  id: string;
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  source: string;
  status: LeadStatus;
  assetType: ServiceLine;
  requirements: string;
  createdAt: string;
  updatedAt: string;
  assignedToId?: string;
  assignedToName?: string;
}

export interface Quotation {
  id: string;
  leadId: string;
  version: number;
  items: { serviceName: string; description: string; estimatedCharge: string }[];
  totalAmount: string;
  status: QuotationStatus;
  createdAt: string;
}

export interface TeamMember {
  userId: string;
  name: string;
  role: 'Lead Engineer' | 'Reviewer' | 'Operator' | 'Director';
  workloadCount: number;
}

export interface SitePhoto {
  id: string;
  url: string;
  timestamp: string;
  coordinates: { lat: number; lng: number };
  category: 'Exterior' | 'Interior' | 'Boundary' | 'Hazard' | 'General';
  description?: string;
}

export interface ReportSection {
  title: string;
  content: string;
  status: 'Draft' | 'AI Suggested' | 'Finalized';
  lastEditedBy?: string;
}

export interface ValuationApproach {
  method: 'Market' | 'Cost' | 'Income' | 'DCF' | 'NAV';
  value: number;
  weightage: number;
  notes: string;
}

export interface Assignment {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  assetType: ServiceLine;
  status: AssignmentStatus;
  team: TeamMember[];
  createdAt: string;
  updatedAt: string;
  estimatedFee: number;
  advancePaid: boolean;
  priorAssetRef?: string;
  isLocked?: boolean;
  clientPrintOk?: boolean;
  reviews?: ReviewLevel[];
  comments?: AssignmentComment[];
  siteVisit?: {
    visitDate?: string;
    completedAt?: string;
    photos: SitePhoto[];
    coordinates?: { lat: number; lng: number };
    notes: string;
    checklist: { task: string; completed: boolean }[];
  };
  report?: {
    narratives: ReportSection[];
    valuationApproaches: ValuationApproach[];
    complianceChecks: { rule: string; passed: boolean; note?: string }[];
    finalValue?: number;
    draftVersion: number;
  };
}

export interface AuditLogEntry {
  id: string;
  assignmentId: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  details: string;
  beforeValue?: string;
  afterValue?: string;
}

export interface AssignmentDocument {
  id: string;
  assignmentId: string;
  name: string;
  type: string;
  status: 'Pending' | 'Uploaded' | 'Verified' | 'Follow-up';
  uploadedAt?: string;
  version: number;
  hash?: string;
}

export interface Comparable {
  id: string;
  address: string;
  assetType: string;
  saleDate: string;
  price: string;
  distance: string;
}
