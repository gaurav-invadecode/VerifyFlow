
export type UserRole = 'admin' | 'bd' | 'engineer' | 'chief' | 'director' | 'accounts';

export type MacroStage = 
  | 'Pre-Engagement'
  | 'Compliance & Onboarding'
  | 'Execution'
  | 'Report Lifecycle'
  | 'Financial & Dispatch'
  | 'Post-Delivery'
  | 'Terminal';

export type SubStatus =
  | 'Lead'
  | 'Proposal Drafting'
  | 'Quote Revision Requested'
  | 'Quote Rejected / Lost'
  | 'Awaiting Advance'
  | 'KYC Pending'
  | 'KYC Reupload Required'
  | 'Documents Pending'
  | 'Assignment Initiated'
  | 'Scope Variation Pending Approval'
  | 'Site Visit In-Progress'
  | 'Data Captured'
  | 'Report Prep'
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
  | 'Post-Dispatch Query Resolution'
  | 'Closed'
  | 'Archived';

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
  jobNumber: string; // e.g., VF/2024/RE/001
  title: string;
  clientId: string;
  clientName: string;
  assetType: ServiceLine;
  macroStage: MacroStage;
  subStatus: SubStatus;
  
  // Workflow Control
  currentHolderId: string;
  assignees: {
    primaryEngineerId: string;
    reviewerId?: string;
    signatoryId?: string;
  };
  
  // Governance
  isLocked: boolean;
  versionNumber: number;
  lastAuditHash: string;
  
  // Statuses
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: string;
  printOkStatus: 'Pending' | 'Received' | 'Disputed';
  dispatchStatus: 'Pending' | 'Ready' | 'Dispatched';
  invoiceStatus: 'Not Raised' | 'Raised' | 'Payment Pending' | 'Paid';
  paymentStatus: 'Pending' | 'Partial' | 'Full';
  
  // Financials
  estimatedFee: number;
  advancePaid: boolean;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  tenantId: string;
  
  // Domain Specific
  siteVisit?: {
    visitDate?: string;
    checklist: { task: string; completed: boolean }[];
    notes?: string;
  };
  comments?: AssignmentComment[];
}

export interface AssignmentComment {
  id: string;
  userName: string;
  text: string;
  timestamp: string;
  isExternal: boolean;
  isResolved: boolean;
  category?: 'Technical' | 'Financial' | 'Regulatory' | 'General';
}

export interface AuditLogEntry {
  id: string;
  assignmentId: string;
  actor: {
    id: string;
    name: string;
    role: UserRole;
  };
  action: string;
  timestamp: string;
  details: string;
  previousState?: any;
  currentState?: any;
  diff?: {
    field: string;
    old: any;
    new: any;
  }[];
  integrityHash: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  tenantId: string;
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

export interface Lead {
  id: string;
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  source: string;
  status: 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
  assetType: ServiceLine;
  requirements: string;
  regulatoryBody?: string;
  createdAt: string;
  updatedAt: string;
  assignedToName?: string;
}
