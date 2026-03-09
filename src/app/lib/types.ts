
export type UserRole = 'admin' | 'bd' | 'engineer' | 'chief' | 'director' | 'accounts';

/**
 * NORMALIZED WORKFLOW STATUSES
 */
export enum MacroStage {
  PRE_ENGAGEMENT = 'PRE_ENGAGEMENT',
  COMPLIANCE = 'COMPLIANCE',
  EXECUTION = 'EXECUTION',
  REPORT_LIFECYCLE = 'REPORT_LIFECYCLE',
  FINANCIAL_DISPATCH = 'FINANCIAL_DISPATCH',
  POST_DELIVERY = 'POST_DELIVERY',
  TERMINAL = 'TERMINAL',
}

export enum SubStatus {
  LEAD = 'LEAD',
  PROPOSAL_DRAFTING = 'PROPOSAL_DRAFTING',
  REVISION_REQUESTED = 'REVISION_REQUESTED',
  QUOTE_REJECTED = 'QUOTE_REJECTED',
  AWAITING_ADVANCE = 'AWAITING_ADVANCE',
  KYC_PENDING = 'KYC_PENDING',
  KYC_REUPLOAD = 'KYC_REUPLOAD',
  DOCS_PENDING = 'DOCS_PENDING',
  INITIATED = 'INITIATED',
  SCOPE_VARIATION = 'SCOPE_VARIATION',
  SITE_VISIT = 'SITE_VISIT',
  DATA_CAPTURED = 'DATA_CAPTURED',
  REPORT_PREP = 'REPORT_PREP',
  ANALYST_REVIEW = 'ANALYST_REVIEW',
  ENGINEER_REVIEW = 'ENGINEER_REVIEW',
  CHIEF_REVIEW = 'CHIEF_REVIEW',
  DIRECTOR_REVIEW = 'DIRECTOR_REVIEW',
  PRINT_OK_PENDING = 'PRINT_OK_PENDING',
  SIGNED = 'SIGNED',
  INVOICE_RAISED = 'INVOICE_RAISED',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  DISPATCH_READY = 'DISPATCH_READY',
  DISPATCHED = 'DISPATCHED',
  ADDENDUM_IN_PROGRESS = 'ADDENDUM_IN_PROGRESS',
  QUERY_RESOLUTION = 'QUERY_RESOLUTION',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED',
}

export const StatusDisplayLabels: Record<SubStatus, string> = {
  [SubStatus.LEAD]: 'Lead',
  [SubStatus.PROPOSAL_DRAFTING]: 'Proposal Drafting',
  [SubStatus.REVISION_REQUESTED]: 'Revision Requested',
  [SubStatus.QUOTE_REJECTED]: 'Quote Rejected / Lost',
  [SubStatus.AWAITING_ADVANCE]: 'Awaiting Advance',
  [SubStatus.KYC_PENDING]: 'KYC Pending',
  [SubStatus.KYC_REUPLOAD]: 'KYC Reupload Required',
  [SubStatus.DOCS_PENDING]: 'Documents Pending',
  [SubStatus.INITIATED]: 'Assignment Initiated',
  [SubStatus.SCOPE_VARIATION]: 'Scope Variation Pending Approval',
  [SubStatus.SITE_VISIT]: 'Site Visit In-Progress',
  [SubStatus.DATA_CAPTURED]: 'Data Captured',
  [SubStatus.REPORT_PREP]: 'Report Prep',
  [SubStatus.ANALYST_REVIEW]: 'Analyst Review',
  [SubStatus.ENGINEER_REVIEW]: 'Engineer Review',
  [SubStatus.CHIEF_REVIEW]: 'Chief Engineer Review',
  [SubStatus.DIRECTOR_REVIEW]: 'Director Review',
  [SubStatus.PRINT_OK_PENDING]: 'Client Print-OK Pending',
  [SubStatus.SIGNED]: 'Signed',
  [SubStatus.INVOICE_RAISED]: 'Invoice Raised',
  [SubStatus.PAYMENT_PENDING]: 'Payment Pending',
  [SubStatus.PAYMENT_RECEIVED]: 'Payment Received',
  [SubStatus.DISPATCH_READY]: 'Dispatch Ready',
  [SubStatus.DISPATCHED]: 'Dispatched',
  [SubStatus.ADDENDUM_IN_PROGRESS]: 'Addendum In Progress',
  [SubStatus.QUERY_RESOLUTION]: 'Post-Dispatch Query Resolution',
  [SubStatus.CLOSED]: 'Closed',
  [SubStatus.ARCHIVED]: 'Archived',
};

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

/**
 * ASSIGNEES STRUCTURE
 */
export interface AssigneeStructure {
  bdId: string;
  analystId?: string;
  engineerId: string;
  assistantId?: string;
  chiefId?: string;
  signatoryId?: string;
  directorId?: string;
  accountsId?: string;
}

/**
 * REFINED ASSIGNMENT MODEL
 */
export interface Assignment {
  id: string;
  jobNumber: string; 
  title: string;
  clientId: string;
  clientName: string;
  assetType: ServiceLine;
  macroStage: MacroStage;
  subStatus: SubStatus;
  
  // Workflow Control
  currentHolderId: string;
  assignees: AssigneeStructure;
  
  // Governance & Integrity
  isLocked: boolean;
  versionNumber: number;
  lastAuditHash: string;
  reopenedFromVersion?: number;
  
  // Compliance & Quality
  kycStatus: 'PENDING' | 'VERIFIED' | 'REUPLOAD_REQUIRED';
  mandatoryDocsCompletion: number; // 0-100
  complianceFlagsOpen: number;
  activeQueryCount: number;
  reviewLevel: 'STANDARD' | 'COMPLEX';
  
  // Operational Statuses
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: string;
  currentStageSlaDueAt?: string;
  printOkStatus: 'Pending' | 'Received' | 'Disputed';
  dispatchStatus: 'Pending' | 'Ready' | 'Dispatched';
  invoiceStatus: 'Not Raised' | 'Raised' | 'Payment Pending' | 'Paid';
  paymentStatus: 'Pending' | 'Partial' | 'Full';
  financialHold: boolean;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  archivedAt?: string;
  
  // Tenant Isolation
  tenantId: string;
  
  // Workflow Metadata
  overrideReason?: string;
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

/**
 * REFINED AUDIT LOG ENTRY
 */
export interface AuditLogEntry {
  id: string;
  assignmentId: string;
  entityType: 'ASSIGNMENT' | 'LEAD' | 'CLIENT' | 'DOCUMENT';
  entityVersion: number;
  actor: {
    id: string;
    name: string;
    role: UserRole;
  };
  action: string;
  eventType: 'STATUS_CHANGE' | 'APPROVAL' | 'REJECTION' | 'COMMENT' | 'SIGNATURE' | 'DISPATCH' | 'FINANCIAL' | 'SYSTEM';
  timestamp: string;
  details: string;
  previousState?: any;
  currentState?: any;
  diff?: {
    field: string;
    old: any;
    new: any;
  }[];
  previousHash: string;
  integrityHash: string;
  overrideFlag: boolean;
  justificationText?: string;
  systemGenerated: boolean;
  sourceModule: string;
}

/**
 * WORKFLOW TRANSITION CONFIG
 */
export interface WorkflowTransitionConfig {
  fromStatus: SubStatus;
  toStatus: SubStatus;
  allowedRoles: UserRole[];
  prerequisites: {
    field: keyof Assignment;
    expectedValue: any;
    errorMessage: string;
  }[];
  hardBlocks: string[]; // Logic strings or codes
  overrideAllowed: boolean;
  serviceLineScope?: ServiceLine[];
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  tenantId: string;
}

/**
 * REFINED QUOTATION & LEAD
 */
export interface Quotation {
  id: string;
  leadId: string;
  version: number;
  revisionCount: number;
  totalAmount: string;
  status: 'Draft' | 'Sent' | 'Negotiating' | 'Accepted' | 'Rejected';
  createdAt: string;
  rejectionReason?: string;
  revisionNotes?: string;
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
  sourceAttribution: string;
  status: 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
  assetType: ServiceLine;
  requirements: string;
  regulatoryBody?: string;
  conflictCheckResult?: 'CLEAR' | 'FLAGGED' | 'WAIVED';
  engagementReady: boolean;
  createdAt: string;
  updatedAt: string;
  assignedToName?: string;
}
