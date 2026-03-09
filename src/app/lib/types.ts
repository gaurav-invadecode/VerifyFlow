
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
  priorAssetRef?: string; // ID of a previous valuation of the same asset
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
  status: 'Pending' | 'Uploaded' | 'Verified';
  uploadedAt?: string;
  version: number;
  hash?: string; // SHA-256 for integrity
}

export interface ChecklistItem {
  id: string;
  task: string;
  completed: boolean;
  requiredForStage: AssignmentStatus;
}
