
import { Assignment, Lead, Client, AssignmentDocument } from './types';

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
];
