
import { Assignment, Client, AuditLogEntry, Lead, Quotation } from './types';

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
    assetType: 'Commercial Real Estate',
    requirements: 'Full valuation of 50-acre IT park for bank financing.',
    createdAt: '2024-03-10T09:00:00Z',
    updatedAt: '2024-03-12T11:00:00Z',
    assignedToName: 'Sarah Smith'
  },
  {
    id: 'l2',
    clientName: 'Blue Chip Logistics',
    contactPerson: 'David Miller',
    email: 'david@bluechip.com',
    phone: '+1 555 123 4567',
    source: 'Referral',
    status: 'New',
    assetType: 'Plant & Machinery',
    requirements: 'Assessment of 200 electric trucks for insurance purposes.',
    createdAt: '2024-03-14T14:30:00Z',
    updatedAt: '2024-03-14T14:30:00Z',
    assignedToName: 'Rajesh Kumar'
  },
  {
    id: 'l3',
    clientName: 'Legacy Estates',
    contactPerson: 'Maria Garcia',
    email: 'm.garcia@legacy.com',
    phone: '+44 20 7946 0123',
    source: 'BD Team Outreach',
    status: 'Lost',
    assetType: 'Residential Project',
    requirements: 'Valuation of luxury villa project in Goa.',
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-05T16:00:00Z',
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
    assetType: 'Commercial Real Estate',
    status: 'Report Preparation',
    engineerId: 'u1',
    engineerName: 'Rajesh Kumar',
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-10T14:30:00Z',
    estimatedFee: 15000,
  },
  {
    id: 'a2',
    title: 'Industrial Plant Machinery Assessment',
    clientId: 'c2',
    clientName: 'Greenfield Real Estate',
    assetType: 'Plant & Machinery',
    status: 'Site & Data',
    engineerId: 'u2',
    engineerName: 'Sarah Smith',
    createdAt: '2024-03-05T09:00:00Z',
    updatedAt: '2024-03-11T11:00:00Z',
    estimatedFee: 25000,
  },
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
