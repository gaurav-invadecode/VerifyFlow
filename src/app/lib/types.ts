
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
  assetType: string;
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

export interface Assignment {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  assetType: string;
  status: AssignmentStatus;
  engineerId?: string;
  engineerName?: string;
  createdAt: string;
  updatedAt: string;
  estimatedFee?: number;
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

export interface Document {
  id: string;
  assignmentId: string;
  name: string;
  type: string;
  status: 'Pending' | 'Uploaded' | 'Verified';
  uploadedAt?: string;
}
