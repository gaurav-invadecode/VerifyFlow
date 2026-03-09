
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

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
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
