
import { Assignment, Client, AuditLogEntry, Lead, Quotation, TeamMember, AssignmentDocument, Comparable } from './types';

export const mockClients: Client[] = [
  { id: 'c1', name: 'Global Tech Corp', email: 'contact@globaltech.com', phone: '+1234567890', company: 'Global Tech Corp' },
  { id: 'c2', name: 'Greenfield Real Estate', email: 'info@greenfield.in', phone: '+9876543210', company: 'Greenfield Real Estate' },
];

export const mockLeads: Lead[] = [
  {
    id: 'l1',
    clientName: 'Skyline Infrastructure',
    contactPerson: 'Amit Sharma',
    email: 'amit@skyline.in',
    phone: '+91 98765 43210',
    source: 'Website Form',
    status: 'Quoted',
    assetType: 'Commercial Real Estate' as any,
    requirements: 'Full valuation of 50-acre IT park for bank financing.',
    createdAt: '2024-03-10T09:00:00Z',
    updatedAt: '2024-03-12T11:00:00Z',
    assignedToName: 'Sarah Smith'
  }
];

export const mockQuotations: Quotation[] = [
  {
    id: 'q1',
    leadId: 'l1',
    version: 1,
    items: [
      { serviceName: 'Site Inspection', description: 'Complete physical inspection of IT park', estimatedCharge: '$2,000' },
      { serviceName: 'Market Analysis', description: 'Local real estate market trend assessment', estimatedCharge: '$3,500' },
      { serviceName: 'Final Report Drafting', description: 'Technical valuation report preparation', estimatedCharge: '$4,500' }
    ],
    totalAmount: '$10,000',
    status: 'Sent',
    createdAt: '2024-03-12T10:00:00Z'
  }
];

export const mockAssignments: Assignment[] = [
  {
    id: 'a1',
    title: 'Commercial Complex Valuation - Sector 45',
    clientId: 'c1',
    clientName: 'Global Tech Corp',
    assetType: 'Building',
    status: 'Dispatch & Invoice',
    team: [
      { userId: 'u1', name: 'Rajesh Kumar', role: 'Lead Engineer', workloadCount: 4 },
      { userId: 'u3', name: 'Dr. Mehta', role: 'Reviewer', workloadCount: 12 }
    ],
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-15T14:30:00Z',
    estimatedFee: 15000,
    advancePaid: true,
    priorAssetRef: 'a-old-992',
    isLocked: true,
    clientPrintOk: true,
    reviews: [
      { role: 'Analyst', status: 'Approved', user: 'Anil P.', timestamp: '2024-03-14T10:00:00Z' },
      { role: 'Engineer', status: 'Approved', user: 'Rajesh K.', timestamp: '2024-03-15T09:00:00Z' },
      { role: 'Chief Engineer', status: 'Approved', user: 'Dr. Mehta', timestamp: '2024-03-15T11:00:00Z' },
      { role: 'Director', status: 'Approved', user: 'Mr. Singh', timestamp: '2024-03-15T13:00:00Z' }
    ],
    comments: [
      { 
        id: 'tk-1', 
        userId: 'c1', 
        userName: 'Client Finance Head', 
        text: 'The terminal value calculation seems conservative compared to recent IT park acquisitions. Can you clarify the exit cap rate?', 
        timestamp: '2024-03-16T10:00:00Z', 
        isExternal: true, 
        isResolved: false,
        category: 'Technical',
        severity: 'HIGH',
        slaDeadline: '2024-03-18T10:00:00Z'
      },
      { 
        id: 'tk-2', 
        userId: 'tax-1', 
        userName: 'Regulatory Auditor', 
        text: 'Please confirm that the cost approach accounts for the new sustainability incentives under the 2024 Urban Policy.', 
        timestamp: '2024-03-17T09:00:00Z', 
        isExternal: true, 
        isResolved: false,
        category: 'Regulatory',
        severity: 'CRITICAL',
        slaDeadline: '2024-03-19T09:00:00Z'
      }
    ],
    siteVisit: {
      visitDate: '2024-03-08',
      photos: [],
      notes: 'Site visit completed. All structures accessible.',
      checklist: [
        { task: 'Boundary verification', completed: true },
        { task: 'Internal measurements', completed: true },
        { task: 'Structural assessment', completed: true }
      ]
    }
  },
  {
    id: 'a2',
    title: 'Industrial Plant Machinery Assessment',
    clientId: 'c2',
    clientName: 'Greenfield Real Estate',
    assetType: 'Plant & Machinery',
    status: 'Site & Data',
    team: [
      { userId: 'u2', name: 'Sarah Smith', role: 'Lead Engineer', workloadCount: 2 }
    ],
    createdAt: '2024-03-05T09:00:00Z',
    updatedAt: '2024-03-11T11:00:00Z',
    estimatedFee: 25000,
    advancePaid: false,
    siteVisit: {
      photos: [],
      notes: '',
      checklist: [
        { task: 'Machine Serial ID Verification', completed: false },
        { task: 'Maintenance Log Review', completed: false },
        { task: 'Operational Status Check', completed: false }
      ]
    }
  },
];

export const mockDocuments: AssignmentDocument[] = [
  {
    id: 'd1',
    assignmentId: 'a1',
    name: 'Property Deed - Final',
    type: 'Deed',
    status: 'Verified',
    uploadedAt: '2024-03-01T11:00:00Z',
    version: 2,
    hash: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'
  }
];

export const mockComparables: Comparable[] = [
  { id: 'comp1', address: 'Plot 12, Sector 45', assetType: 'Building', saleDate: '2024-01-15', price: '$12.5M', distance: '0.4km' }
];

export const mockAuditLogs: AuditLogEntry[] = [
  {
    id: 'l1',
    assignmentId: 'a1',
    userId: 'u1',
    userName: 'Rajesh Kumar',
    action: 'Status Change',
    timestamp: '2024-03-10T14:30:00Z',
    details: 'Moved from Site & Data to Report Preparation',
    beforeValue: 'Site & Data',
    afterValue: 'Report Preparation',
  }
];
