
export type AssignmentStatus = 
  | 'Lead'
  | 'Proposal & Quote'
  | 'Advance & KYC'
  | 'Assignment Initiation'
  | 'Site & Data'
  | 'Report Preparation'
  | 'Review & Sign'
  | 'Dispatch & Invoice'
  | 'Closed';

export type LeadStatus = 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
export type CompanyType = 'Individual' | 'Company' | 'Bank';
export type ValuationPurpose = 'Bank Finance' | 'IBC' | 'Tax' | 'ESOP' | 'Insurance' | 'Custom';
export type RegulatoryBody = 'IBBI' | 'RICS' | 'ICAI' | 'IVSC';
export type LeadSource = 'BD Team' | 'Direct' | 'Phone' | 'Email' | 'Website' | 'Referral' | 'Tender';

export interface Lead {
  id: string;
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  companyType: CompanyType;
  gstNumber?: string;
  assetType: ServiceLine;
  purpose: ValuationPurpose;
  regulatoryBody: RegulatoryBody;
  deliverableFormat: string;
  requirements: string;
  createdAt: string;
  updatedAt: string;
  assignedToName?: string;
  lossReason?: string;
  lossReasonCode?: string;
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
  hsnCode?: string;
  watermarkStatus: 'DRAFT WATERMARKED' | 'FINAL CLEAN';
  version: string;
  comments?: AssignmentComment[];
  siteVisit?: {
    visitDate?: string;
    checklist: { task: string; completed: boolean }[];
  };
}

export interface TeamMember {
  userId: string;
  name: string;
  role: string;
  workloadCount: number;
}

export interface AssignmentComment {
  id: string;
  userName: string;
  text: string;
  timestamp: string;
  isExternal: boolean;
  isResolved: boolean;
  category?: string;
  slaDeadline?: string;
  aiSuggestedResponse?: string;
}

export interface AuditLogEntry {
  id: string;
  assignmentId: string;
  userName: string;
  action: string;
  timestamp: string;
  details: string;
  beforeValue?: string;
  afterValue?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
}

export interface AssignmentDocument {
  id: string;
  assignmentId: string;
  name: string;
  type: string;
  status: 'Pending' | 'Uploaded' | 'Verified' | 'Follow-up';
  ocrStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Failed';
  version: number;
}

export interface Quotation {
  id: string;
  leadId: string;
  version: number;
  totalAmount: string;
  status: 'Draft' | 'Sent' | 'Negotiating' | 'Accepted' | 'Rejected';
  createdAt: string;
  feeBreakdown?: {
    service: string;
    amount: string;
  }[];
}
