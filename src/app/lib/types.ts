
export type AssignmentStatus = 
  | 'Lead'
  | 'Proposal & Quote'
  | 'Advance & KYC'
  | 'Assignment Initiation'
  | 'Site & Data'
  | 'Report Preparation'
  | 'Review & Sign'
  | 'Dispatch & Invoice'
  | 'Post-Delivery'
  | 'Closed'
  | 'Archived';

export type AssignmentSubStatus =
  | 'Intake'
  | 'Quote Revision Requested'
  | 'Quote Rejected'
  | 'Quote Lost'
  | 'Awaiting Advance'
  | 'KYC Pending'
  | 'KYC Reupload Required'
  | 'Documents Pending'
  | 'Assignment Initiated'
  | 'Scope Variation Pending'
  | 'Site Visit Planned'
  | 'Data Captured'
  | 'Drafting'
  | 'Analyst Review'
  | 'Engineer Review'
  | 'Chief Engineer Review'
  | 'Director Review'
  | 'Client Print-OK Pending'
  | 'Signed'
  | 'Invoice Raised'
  | 'Payment Pending'
  | 'Payment Received'
  | 'Dispatch Ready'
  | 'Dispatched'
  | 'Addendum In Progress'
  | 'Archived';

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
  jobNumber: string; // Professional format: VF/2024/RE/001
  title: string;
  clientId: string;
  clientName: string;
  assetType: ServiceLine;
  status: AssignmentStatus;
  subStatus: AssignmentSubStatus;
  team: TeamMember[];
  primaryAssigneeId: string;
  reviewerId?: string;
  signatoryId?: string;
  createdAt: string;
  updatedAt: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  estimatedFee: number;
  advancePaid: boolean;
  hsnCode?: string;
  watermarkStatus: 'DRAFT WATERMARKED' | 'FINAL CLEAN';
  version: number;
  isLocked: boolean;
  printOkStatus: 'Pending' | 'Received' | 'Disputed';
  dispatchStatus: 'Pending' | 'Ready' | 'Dispatched';
  invoiceStatus: 'Not Raised' | 'Raised' | 'Payment Pending' | 'Paid';
  paymentStatus: 'Pending' | 'Partial' | 'Full';
  lastAuditHash: string;
  tenantId: string;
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
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  timestamp: string;
  details: string;
  previousState?: any;
  currentState?: any;
  diff?: any;
  integrityHash: string;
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
  type: 'KYC' | 'Title' | 'SOP' | 'Financial' | 'Historical' | 'Report';
  status: 'Pending' | 'Uploaded' | 'Verified' | 'Flagged' | 'Follow-up';
  ocrStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Failed';
  version: number;
  fileHash: string;
  url: string;
  uploadedBy: string;
  timestamp: string;
}

export interface ReportVersion {
  id: string;
  assignmentId: string;
  versionNumber: number;
  type: 'Draft' | 'Final' | 'Addendum';
  status: 'Pending' | 'Approved' | 'Signed';
  fileHash: string;
  url: string;
  createdBy: string;
  timestamp: string;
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
