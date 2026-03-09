/**
 * VERIFYFLOW AI - CORE TYPE DEFINITIONS
 * This file serves as the technical contract for the workflow engine, 
 * audit service, and entity models.
 */

/**
 * USER ROLES
 * Defines the functional access boundaries in the system.
 */
export type UserRole = 
  | 'admin' 
  | 'bd' 
  | 'engineer' 
  | 'chief' 
  | 'director' 
  | 'accounts';

/**
 * WORKFLOW MACRO-STAGES
 * High-level buckets for lifecycle categorization.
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

/**
 * WORKFLOW SUB-STATUSES (NORMALIZED)
 * Developer-safe constants for granular lifecycle states.
 */
export enum SubStatus {
  // Pre-Engagement
  LEAD = 'LEAD',
  PROPOSAL_DRAFTING = 'PROPOSAL_DRAFTING',
  REVISION_REQUESTED = 'REVISION_REQUESTED',
  QUOTE_REJECTED = 'QUOTE_REJECTED',
  
  // Compliance & Onboarding
  AWAITING_ADVANCE = 'AWAITING_ADVANCE',
  KYC_PENDING = 'KYC_PENDING',
  KYC_REUPLOAD = 'KYC_REUPLOAD',
  DOCS_PENDING = 'DOCS_PENDING',
  
  // Execution
  INITIATED = 'INITIATED',
  SCOPE_VARIATION = 'SCOPE_VARIATION',
  SITE_VISIT = 'SITE_VISIT',
  DATA_CAPTURED = 'DATA_CAPTURED',
  
  // Report Lifecycle
  REPORT_PREP = 'REPORT_PREP',
  ANALYST_REVIEW = 'ANALYST_REVIEW',
  ENGINEER_REVIEW = 'ENGINEER_REVIEW',
  CHIEF_REVIEW = 'CHIEF_REVIEW',
  DIRECTOR_REVIEW = 'DIRECTOR_REVIEW',
  PRINT_OK_PENDING = 'PRINT_OK_PENDING',
  SIGNED = 'SIGNED',
  
  // Financial & Dispatch
  INVOICE_RAISED = 'INVOICE_RAISED',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  DISPATCH_READY = 'DISPATCH_READY',
  DISPATCHED = 'DISPATCHED',
  
  // Post-Delivery
  ADDENDUM_IN_PROGRESS = 'ADDENDUM_IN_PROGRESS',
  QUERY_RESOLUTION = 'QUERY_RESOLUTION',
  
  // Terminal
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED',
}

/**
 * SERVICE LINE DEFINITIONS
 */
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
 * GOVERNANCE & COMPLIANCE STATUSES
 */
export type KycStatus = 'PENDING' | 'VERIFIED' | 'REUPLOAD_REQUIRED';
export type PrintOkStatus = 'Pending' | 'Received' | 'Disputed';
export type DispatchStatus = 'Pending' | 'Ready' | 'Dispatched';
export type InvoiceStatus = 'Not Raised' | 'Raised' | 'Payment Pending' | 'Paid';
export type PaymentStatus = 'Pending' | 'Partial' | 'Full';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ReviewLevel = 'STANDARD' | 'COMPLEX';

/**
 * ASSIGNEE STRUCTURE
 * Explicit accountability mapping for each role in the workflow.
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
 * ASSIGNMENT CORE MODEL
 * The primary entity for workflow enforcement.
 */
export interface Assignment {
  // Identifiers
  id: string;
  jobNumber: string; 
  title: string;
  clientId: string;
  clientName: string;
  assetType: ServiceLine;
  tenantId: string;

  // Workflow State
  macroStage: MacroStage;
  subStatus: SubStatus;
  currentHolderId: string;
  assignees: AssigneeStructure;
  
  // Compliance & Quality Governance
  kycStatus: KycStatus;
  mandatoryDocsCompletion: number; // 0-100
  complianceFlagsOpen: number;
  activeQueryCount: number;
  reviewLevel: ReviewLevel;
  
  // Operational Control
  priority: Priority;
  dueDate: string;
  currentStageSlaDueAt?: string;
  isLocked: boolean; // True prevents standard edits
  financialHold: boolean; // Set by Accounts to block dispatch
  
  // Financial Status
  advancePaid: boolean;
  printOkStatus: PrintOkStatus;
  dispatchStatus: DispatchStatus;
  invoiceStatus: InvoiceStatus;
  paymentStatus: PaymentStatus;
  estimatedFee: number;
  
  // Integrity & Versioning
  versionNumber: number;
  reopenedFromVersion?: number;
  lastAuditHash: string; // The SHA-256 integrity anchor
  
  // Lifecycle Metadata
  overrideReason?: string;
  siteVisit?: {
    visitDate?: string;
    checklist: { task: string; completed: boolean }[];
    notes?: string;
  };
  comments?: AssignmentComment[];
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  archivedAt?: string;
}

/**
 * ASSIGNMENT COMMENT
 */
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
 * AUDIT LOG ENTRY
 * Cryptographically linked record of a mutation event.
 */
export interface AuditLogEntry {
  id: string;
  assignmentId: string;
  entityType: 'ASSIGNMENT' | 'LEAD' | 'CLIENT' | 'DOCUMENT' | 'FINANCIAL';
  entityVersion: number;
  
  // Actor Context
  actor: {
    id: string;
    name: string;
    role: UserRole;
  };
  
  // Action Context
  action: string;
  eventType: 
    | 'STATUS_CHANGE' 
    | 'APPROVAL' 
    | 'REJECTION' 
    | 'COMMENT' 
    | 'SIGNATURE' 
    | 'DISPATCH' 
    | 'FINANCIAL' 
    | 'OVERRIDE'
    | 'SYSTEM';
  
  timestamp: string;
  details: string;
  
  // Mutation Data
  previousState?: any;
  currentState?: any;
  diff?: {
    field: string;
    old: any;
    new: any;
  }[];
  
  // Integrity Data
  previousHash: string;
  integrityHash: string; // SHA-256(previousHash + eventData)
  
  // Exception Handling
  overrideFlag: boolean;
  justificationText?: string;
  
  // System Context
  systemGenerated: boolean;
  sourceModule: string; // e.g. 'WorkflowEngine', 'InvoiceService'
}

/**
 * WORKFLOW TRANSITION CONFIG
 * Rules governing legal movement between stages.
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
  hardBlocks: string[]; // Logic-based restriction IDs
  overrideAllowed: boolean;
  serviceLineScope?: ServiceLine[];
}

/**
 * LEAD MODEL
 * CRM-focused entity for pre-engagement.
 */
export interface Lead {
  id: string;
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  
  // Attribution
  source: string;
  sourceAttribution: string; // e.g. "Google Ads Q1"
  
  // Status
  status: 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
  assetType: ServiceLine;
  requirements: string;
  regulatoryBody?: string;
  
  // Strategic CRM Fields
  conflictCheckResult?: 'CLEAR' | 'FLAGGED' | 'WAIVED';
  engagementReady: boolean;
  assignedToName?: string;
  lossReason?: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * QUOTATION MODEL
 * Version-aware pricing and scope engine.
 */
export interface Quotation {
  id: string;
  leadId: string;
  version: number;
  revisionCount: number;
  totalAmount: string; // e.g. "₹15,000"
  status: 'Draft' | 'Sent' | 'Negotiating' | 'Accepted' | 'Rejected';
  
  feeBreakdown?: {
    service: string;
    amount: string;
  }[];
  
  revisionNotes?: string;
  rejectionReason?: string;
  createdAt: string;
}

/**
 * CLIENT MASTER MODEL
 */
export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  tenantId: string;
}

/**
 * DISPLAY LABEL MAPPINGS
 * Helper for UI presentation while keeping logic code-safe.
 */
export const StatusDisplayLabels: Record<SubStatus, string> = {
  [SubStatus.LEAD]: 'Lead',
  [SubStatus.PROPOSAL_DRAFTING]: 'Proposal Drafting',
  [SubStatus.REVISION_REQUESTED]: 'Revision Requested',
  [SubStatus.QUOTE_REJECTED]: 'Quote Rejected',
  [SubStatus.AWAITING_ADVANCE]: 'Awaiting Advance',
  [SubStatus.KYC_PENDING]: 'KYC Pending',
  [SubStatus.KYC_REUPLOAD]: 'KYC Reupload Required',
  [SubStatus.DOCS_PENDING]: 'Documents Pending',
  [SubStatus.INITIATED]: 'Assignment Initiated',
  [SubStatus.SCOPE_VARIATION]: 'Scope Variation Approval',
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
  [SubStatus.QUERY_RESOLUTION]: 'Query Resolution',
  [SubStatus.CLOSED]: 'Closed',
  [SubStatus.ARCHIVED]: 'Archived',
};
