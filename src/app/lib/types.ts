
/**
 * VERIFYFLOW AI - CORE TYPE DEFINITIONS
 */

export type UserRole = 
  | 'admin' 
  | 'bd' 
  | 'engineer' 
  | 'chief' 
  | 'director' 
  | 'accounts';

/**
 * BRANCH DEFINITIONS
 */
export type Branch = 'Pune' | 'Mumbai' | 'Bangalore' | 'Delhi';

export enum MacroStage {
  PRE_ENGAGEMENT = 'PRE_ENGAGEMENT',
  COMPLIANCE = 'COMPLIANCE',
  EXECUTION = 'EXECUTION',
  REPORT_LIFECYCLE = 'REPORT_LIFECYCLE',
  TECHNICAL_REVIEW = 'TECHNICAL_REVIEW',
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
  ESIGN_READY = 'ESIGN_READY',
  ESIGN_IN_PROGRESS = 'ESIGN_IN_PROGRESS',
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

export type KycStatus = 'PENDING' | 'VERIFIED' | 'REUPLOAD_REQUIRED';
export type PrintOkStatus = 'Pending' | 'Received' | 'Disputed';
export type DispatchStatus = 'Pending' | 'Ready' | 'Dispatched';
export type InvoiceStatus = 'Not Raised' | 'Raised' | 'Payment Pending' | 'Paid';
export type PaymentStatus = 'Pending' | 'Received' | 'Held' | 'Bad Debt';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ReviewLevel = 'STANDARD' | 'COMPLEX';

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
 * Service Line Metadata for Intake
 */
export interface ServiceLineMetadata {
  landDetails?: {
    surveyNumber?: string;
    village?: string;
    taluka?: string;
    district?: string;
    areaSqft?: number;
  };
  buildingDetails?: {
    builtUpArea?: number;
    occupancyType?: string;
    numberOfFloors?: number;
  };
  businessDetails?: {
    incorporationDate?: string;
    valuationMethodology?: string;
    financialYearEnding?: string;
  };
  plantMachineryDetails?: {
    assetCount?: number;
    installationLocation?: string;
  };
}

export interface Assignment {
  id: string;
  jobNumber: string; 
  title: string;
  clientId: string;
  clientName: string;
  assetType: ServiceLine;
  tenantId: string;
  branch: Branch;

  macroStage: MacroStage;
  subStatus: SubStatus;
  currentHolderId: string;
  assignees: AssigneeStructure;
  
  kycStatus: KycStatus;
  mandatoryDocsCompletion: number;
  complianceFlagsOpen: number;
  activeQueryCount: number;
  reviewLevel: ReviewLevel;
  
  priority: Priority;
  dueDate: string;
  currentStageSlaDueAt?: string;
  isLocked: boolean;
  financialHold: boolean;
  
  advanceRequired: boolean;
  advancePaid: boolean;
  printOkStatus: PrintOkStatus;
  dispatchStatus: DispatchStatus;
  invoiceStatus: InvoiceStatus;
  paymentStatus: PaymentStatus;
  estimatedFee: number;
  
  versionNumber: number;
  reopenedFromVersion?: number;
  lastAuditHash: string;
  
  serviceLineMetadata?: ServiceLineMetadata;
  vaultItems?: VaultItem[];
  
  siteVisit?: {
    visitDate?: string;
    checklist: { task: string; completed: boolean }[];
    notes?: string;
  };
  comments?: AssignmentComment[];
  
  createdAt: string;
  updatedAt: string;
}

export interface VaultItem {
  id: string;
  name: string;
  category: 'Compliance' | 'Site Data' | 'Financial' | 'Ownership' | 'Technical';
  status: 'PENDING' | 'UPLOADED' | 'VERIFIED' | 'REJECTED';
  isMandatory: boolean;
  fileUrl?: string;
  uploadedAt?: string;
}

export interface AssignmentComment {
  id: string;
  userName: string;
  text: string;
  timestamp: string;
  isExternal: boolean;
  isResolved: boolean;
  category?: 'Technical' | 'Financial' | 'Regulatory' | 'General' | 'NCLT' | 'Bank';
  slaDueAt?: string;
}

export interface AuditLogEntry {
  id: string;
  assignmentId: string;
  entityType: 'ASSIGNMENT' | 'LEAD' | 'CLIENT' | 'DOCUMENT' | 'FINANCIAL';
  entityVersion: number;
  actor: {
    id: string;
    name: string;
    role: UserRole;
  };
  action: string;
  eventType: 'STATUS_CHANGE' | 'APPROVAL' | 'REJECTION' | 'COMMENT' | 'SIGNATURE' | 'DISPATCH' | 'FINANCIAL' | 'OVERRIDE' | 'SYSTEM';
  timestamp: string;
  details: string;
  previousHash: string;
  integrityHash: string;
  overrideFlag: boolean;
  systemGenerated: boolean;
  sourceModule: string;
}

export interface Lead {
  id: string;
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  branch: Branch;
  source: string;
  sourceAttribution: string;
  status: 'New' | 'Contacted' | 'Quoted' | 'Won' | 'Lost';
  assetType: ServiceLine;
  requirements: string;
  regulatoryBody?: string;
  engagementReady: boolean;
  assignedToName?: string;
  createdAt: string;
  updatedAt: string;
  advanceRequired?: boolean;
  advancePaid?: boolean;
  complianceCleared?: boolean;
}

export interface Quotation {
  id: string;
  leadId: string;
  version: number;
  totalAmount: string;
  status: 'Draft' | 'Sent' | 'Negotiating' | 'Accepted' | 'Rejected';
  feeBreakdown?: { service: string; amount: string }[];
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  tenantId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  homeBranch: Branch;
  accessibleBranches: Branch[];
  status: 'Active' | 'Inactive';
  workload: number;
  expertise: ServiceLine[];
  lastLogin: string;
}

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
  [SubStatus.ESIGN_READY]: 'Ready for e-Sign',
  [SubStatus.ESIGN_IN_PROGRESS]: 'e-Sign in Progress',
  [SubStatus.SIGNED]: 'Digitally Signed',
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

export interface WorkflowTransitionConfig {
  fromStatus: SubStatus;
  toStatus: SubStatus;
  allowedRoles: UserRole[];
  prerequisites?: { field: string; expectedValue: any; errorMessage: string }[];
  hardBlocks?: string[];
  overrideAllowed?: boolean;
  serviceLineScope?: ServiceLine[];
}
