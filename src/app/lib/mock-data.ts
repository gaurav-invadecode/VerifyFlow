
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
    status: 'Review & Sign',
    team: [
      { userId: 'u1', name: 'Rajesh Kumar', role: 'Lead Engineer', workloadCount: 4 },
      { userId: 'u3', name: 'Dr. Mehta', role: 'Reviewer', workloadCount: 12 }
    ],
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-15T14:30:00Z',
    estimatedFee: 15000,
    advancePaid: true,
    priorAssetRef: 'a-old-992',
    isLocked: false,
    clientPrintOk: false,
    reviews: [
      { role: 'Analyst', status: 'Approved', user: 'Anil P.', timestamp: '2024-03-14T10:00:00Z' },
      { role: 'Engineer', status: 'Approved', user: 'Rajesh K.', timestamp: '2024-03-15T09:00:00Z' },
      { role: 'Chief Engineer', status: 'Pending', slaDeadline: '2024-03-16T17:00:00Z' },
      { role: 'Director', status: 'Pending' }
    ],
    comments: [
      { id: 'com1', userId: 'u3', userName: 'Dr. Mehta', text: 'Please double check the capitalization rate used in DCF.', timestamp: '2024-03-15T10:00:00Z', isExternal: false, isResolved: false },
      { id: 'com2', userId: 'c1', userName: 'Client Admin', text: 'Can we include the latest property tax receipt in the annexure?', timestamp: '2024-03-15T11:00:00Z', isExternal: true, isResolved: true }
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
  },
  {
    id: 'd2',
    assignmentId: 'a1',
    name: 'Tax Receipt 2023',
    type: 'Financial',
    status: 'Uploaded',
    uploadedAt: '2024-03-05T14:00:00Z',
    version: 1
  }
];

export const mockComparables: Comparable[] = [
  { id: 'comp1', address: 'Plot 12, Sector 45', assetType: 'Building', saleDate: '2024-01-15', price: '$12.5M', distance: '0.4km' },
  { id: 'comp2', address: 'Tower B, Galaxy Hub', assetType: 'Building', saleDate: '2023-11-20', price: '$18.2M', distance: '1.2km' },
  { id: 'comp3', address: 'IT Park Phase 2', assetType: 'Building', saleDate: '2024-02-01', price: '$45.0M', distance: '2.5km' }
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
