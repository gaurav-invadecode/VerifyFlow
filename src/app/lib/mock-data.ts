
import { Assignment, Client, AuditLogEntry } from './types';

export const mockClients: Client[] = [
  { id: 'c1', name: 'Global Tech Corp', email: 'contact@globaltech.com', phone: '+1234567890', company: 'Global Tech Corp' },
  { id: 'c2', name: 'Greenfield Real Estate', email: 'info@greenfield.in', phone: '+9876543210', company: 'Greenfield Real Estate' },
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
  {
    id: 'a3',
    title: 'New Lead: Residential Project',
    clientId: 'c1',
    clientName: 'Global Tech Corp',
    assetType: 'Land',
    status: 'Lead',
    createdAt: '2024-03-12T16:00:00Z',
    updatedAt: '2024-03-12T16:00:00Z',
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
  },
  {
    id: 'l2',
    assignmentId: 'a1',
    userId: 'admin',
    userName: 'System Administrator',
    action: 'Document Upload',
    timestamp: '2024-03-08T10:15:00Z',
    details: 'Uploaded property deed',
  },
];
