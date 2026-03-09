
import { Assignment, Lead, Client, AssignmentDocument, Quotation, AuditLogEntry } from './types';

export const mockAssignments: Assignment[] = [
  {
    id: 'a1',
    title: 'Commercial Complex Valuation - Sector 45',
    clientId: 'c1',
    clientName: 'Global Tech Corp',
    assetType: 'Building',
    status: 'Dispatch & Invoice',
    version: '1.0',
    watermarkStatus: 'FINAL CLEAN',
    team: [
      { userId: 'u1', name: 'Rajesh Kumar', role: 'Lead Engineer', workloadCount: 4 },
      { userId: 'u3', name: 'Dr. Mehta', role: 'Reviewer', workloadCount: 12 }
    ],
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-15T14:30:00Z',
    estimatedFee: 15000,
    advancePaid: true,
    siteVisit: {
      checklist: [
        { task: 'External boundary verification', completed: true },
        { task: 'Structural visual check', completed: true },
        { task: 'Neighborhood influence study', completed: true }
      ]
    },
    comments: [
      {
        id: 'com1',
        userName: 'Client Rep',
        text: 'Please clarify the depreciation rate used for the HVAC system.',
        timestamp: '2024-03-16T10:00:00Z',
        isExternal: true,
        isResolved: false,
        category: 'Technical'
      }
    ]
  },
  {
    id: 'a2',
    title: 'Industrial Plant Machinery Assessment',
    clientId: 'c2',
    clientName: 'Greenfield Real Estate',
    assetType: 'Plant & Machinery',
    status: 'Site & Data',
    version: '0.4',
    watermarkStatus: 'DRAFT WATERMARKED',
    team: [
      { userId: 'u2', name: 'Sarah Smith', role: 'Lead Engineer', workloadCount: 2 }
    ],
    createdAt: '2024-03-05T09:00:00Z',
    updatedAt: '2024-03-11T11:00:00Z',
    estimatedFee: 25000,
    advancePaid: false,
    siteVisit: {
      checklist: [
        { task: 'Machine serial number verification', completed: false },
        { task: 'Operational capacity check', completed: false }
      ]
    }
  },
  {
    id: 'a3',
    title: 'Securities Valuation - Metro Bank Portfolio',
    clientId: 'c4',
    clientName: 'Metro Finance Group',
    assetType: 'Securities',
    status: 'Lead',
    version: '0.1',
    watermarkStatus: 'DRAFT WATERMARKED',
    team: [],
    createdAt: '2024-03-18T10:00:00Z',
    updatedAt: '2024-03-18T10:00:00Z',
    estimatedFee: 5000,
    advancePaid: false,
  }
];

export const mockLeads: Lead[] = [
  {
    id: 'l1',
    clientName: 'Skyline Infrastructure',
    contactPerson: 'Amit Sharma',
    email: 'amit@skyline.in',
    phone: '+91 98765 43210',
    source: 'Website',
    status: 'Quoted',
    companyType: 'Company',
    assetType: 'Building',
    purpose: 'Bank Finance',
    regulatoryBody: 'IBBI',
    deliverableFormat: 'Detailed Narrative Report',
    requirements: 'Full valuation of 50-acre IT park for bank financing.',
    createdAt: '2024-03-10T09:00:00Z',
    updatedAt: '2024-03-12T11:00:00Z',
    assignedToName: 'Sarah Smith'
  }
];

export const mockClients: Client[] = [
  { id: 'c1', name: 'Global Tech Corp', email: 'contact@globaltech.com', phone: '+1234567890', company: 'Global Tech Corp' },
  { id: 'c2', name: 'Greenfield Real Estate', email: 'info@greenfield.re', phone: '+1987654321', company: 'Greenfield Real Estate' },
  { id: 'c4', name: 'Metro Finance Group', email: 'deals@metrofinance.com', phone: '+1122334455', company: 'Metro Finance Group' },
];

export const mockQuotations: Quotation[] = [
  {
    id: 'q1',
    leadId: 'l1',
    version: 1,
    totalAmount: '$12,500',
    status: 'Sent',
    createdAt: '2024-03-11T10:00:00Z',
    feeBreakdown: [
      { service: 'Site Inspection', amount: '$1,500' },
      { service: 'Market Analysis', amount: '$4,000' },
      { service: 'Valuation Report', amount: '$7,000' }
    ]
  },
  {
    id: 'q2',
    leadId: 'l1',
    version: 2,
    totalAmount: '$11,800',
    status: 'Draft',
    createdAt: '2024-03-12T14:00:00Z',
    feeBreakdown: [
      { service: 'Site Inspection', amount: '$1,500' },
      { service: 'Market Analysis', amount: '$3,500' },
      { service: 'Valuation Report', amount: '$6,800' }
    ]
  }
];

export const mockAuditLogs: AuditLogEntry[] = [
  {
    id: 'log1',
    assignmentId: 'a1',
    userName: 'Rajesh Kumar',
    action: 'Status Change',
    timestamp: '2024-03-15T14:30:00Z',
    details: 'Moved from Report Preparation to Dispatch & Invoice',
    beforeValue: 'Report Preparation',
    afterValue: 'Dispatch & Invoice'
  },
  {
    id: 'log2',
    assignmentId: 'a1',
    userName: 'Dr. Mehta',
    action: 'Report Approved',
    timestamp: '2024-03-15T12:00:00Z',
    details: 'Technical review completed with no non-conformities.'
  },
  {
    id: 'log3',
    assignmentId: 'a2',
    userName: 'Sarah Smith',
    action: 'Document Upload',
    timestamp: '2024-03-11T11:00:00Z',
    details: 'Uploaded Title Deed for Industrial Plant.'
  }
];

export const mockComparables = [
  {
    id: 'comp1',
    address: 'Sector 44, Commercial Plot 12',
    saleDate: 'Jan 2024',
    distance: '0.8 km',
    price: '$4,200/sqft',
    assetType: 'Commercial'
  },
  {
    id: 'comp2',
    address: 'Industrial Area Phase II, Plot 89',
    saleDate: 'Nov 2023',
    distance: '1.2 km',
    price: '$2,800/sqft',
    assetType: 'Industrial'
  }
];
