
import { Assignment, Lead, Client, Quotation, AuditLogEntry, MacroStage, SubStatus, User } from './types';

export const mockAssignments: Assignment[] = [
  {
    id: 'a1',
    jobNumber: 'VF/2024/RE/001',
    title: 'Commercial Complex Valuation - Sector 45',
    clientId: 'c1',
    clientName: 'Global Tech Corp',
    assetType: 'Building',
    branch: 'Pune',
    macroStage: MacroStage.FINANCIAL_DISPATCH,
    subStatus: SubStatus.DISPATCH_READY,
    isLocked: true,
    versionNumber: 1,
    lastAuditHash: '0xabc123',
    kycStatus: 'VERIFIED',
    mandatoryDocsCompletion: 100,
    complianceFlagsOpen: 0,
    activeQueryCount: 1,
    reviewLevel: 'STANDARD',
    currentHolderId: 'u6',
    assignees: {
      bdId: 'u8',
      engineerId: 'u1',
      chiefId: 'u3',
      accountsId: 'u6'
    },
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-15T14:30:00Z',
    priority: 'High',
    dueDate: '2024-03-20T17:00:00Z',
    printOkStatus: 'Received',
    dispatchStatus: 'Ready',
    invoiceStatus: 'Raised',
    paymentStatus: 'Partial',
    financialHold: false,
    estimatedFee: 15000,
    advancePaid: true,
    tenantId: 't1',
    serviceLineMetadata: {
      buildingDetails: {
        builtUpArea: 45000,
        occupancyType: 'Commercial',
        numberOfFloors: 12
      }
    },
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
    jobNumber: 'VF/2024/PM/002',
    title: 'Industrial Plant Machinery Assessment',
    clientId: 'c2',
    clientName: 'Greenfield Real Estate',
    assetType: 'Plant & Machinery',
    branch: 'Mumbai',
    macroStage: MacroStage.EXECUTION,
    subStatus: SubStatus.SITE_VISIT,
    isLocked: false,
    versionNumber: 0,
    lastAuditHash: '0xdef456',
    kycStatus: 'PENDING',
    mandatoryDocsCompletion: 60,
    complianceFlagsOpen: 0,
    activeQueryCount: 0,
    reviewLevel: 'COMPLEX',
    currentHolderId: 'u2',
    assignees: {
      bdId: 'u8',
      engineerId: 'u2',
    },
    createdAt: '2024-03-05T09:00:00Z',
    updatedAt: '2024-03-11T11:00:00Z',
    priority: 'Medium',
    dueDate: '2024-03-25T17:00:00Z',
    printOkStatus: 'Pending',
    dispatchStatus: 'Pending',
    invoiceStatus: 'Not Raised',
    paymentStatus: 'Pending',
    financialHold: false,
    estimatedFee: 25000,
    advancePaid: false,
    tenantId: 't1',
    serviceLineMetadata: {
      plantMachineryDetails: {
        assetCount: 142,
        installationLocation: 'Main Production Bay'
      }
    },
    siteVisit: {
      checklist: [
        { task: 'Machine serial number verification', completed: false },
        { task: 'Operational capacity check', completed: false }
      ]
    }
  },
  {
    id: 'a3',
    jobNumber: 'VF/2024/LD/003',
    title: 'Infrastructure Hub - High Value Land Valuation',
    clientId: 'c4',
    clientName: 'Metro Finance Group',
    assetType: 'Land',
    branch: 'Delhi',
    macroStage: MacroStage.TECHNICAL_REVIEW,
    subStatus: SubStatus.DIRECTOR_REVIEW,
    isLocked: false,
    versionNumber: 1,
    lastAuditHash: '0xghi789',
    kycStatus: 'VERIFIED',
    mandatoryDocsCompletion: 100,
    complianceFlagsOpen: 0,
    activeQueryCount: 0,
    reviewLevel: 'COMPLEX',
    currentHolderId: 'u5',
    assignees: {
      bdId: 'u8',
      engineerId: 'u1',
      chiefId: 'u3',
      directorId: 'u5',
      accountsId: 'u6'
    },
    createdAt: '2024-03-10T14:00:00Z',
    updatedAt: '2024-03-18T09:00:00Z',
    priority: 'Critical',
    dueDate: '2024-03-22T17:00:00Z',
    printOkStatus: 'Pending',
    dispatchStatus: 'Pending',
    invoiceStatus: 'Not Raised',
    paymentStatus: 'Pending',
    financialHold: false,
    estimatedFee: 45000,
    advancePaid: true,
    tenantId: 't1',
    serviceLineMetadata: {
      landDetails: {
        surveyNumber: '77/A',
        village: 'Okhla',
        taluka: 'South Delhi',
        district: 'Delhi',
        areaSqft: 125000
      }
    },
    siteVisit: {
      checklist: [
        { task: 'External boundary verification', completed: true },
        { task: 'Land use pattern study', completed: true }
      ]
    }
  },
  {
    id: 'a4',
    jobNumber: 'VF/2024/RE/004',
    title: 'Retail Mall Portfolio Analysis',
    clientId: 'c1',
    clientName: 'Global Tech Corp',
    assetType: 'Building',
    branch: 'Pune',
    macroStage: MacroStage.POST_DELIVERY,
    subStatus: SubStatus.PRINT_OK_PENDING,
    isLocked: false,
    versionNumber: 1,
    lastAuditHash: '0xjk101',
    kycStatus: 'VERIFIED',
    mandatoryDocsCompletion: 100,
    complianceFlagsOpen: 0,
    activeQueryCount: 0,
    reviewLevel: 'STANDARD',
    currentHolderId: 'u8',
    assignees: {
      bdId: 'u8',
      engineerId: 'u1',
      chiefId: 'u3',
    },
    createdAt: '2024-03-12T10:00:00Z',
    updatedAt: '2024-03-19T14:30:00Z',
    priority: 'High',
    dueDate: '2024-03-25T17:00:00Z',
    printOkStatus: 'Pending',
    dispatchStatus: 'Pending',
    invoiceStatus: 'Not Raised',
    paymentStatus: 'Pending',
    financialHold: false,
    estimatedFee: 18000,
    advancePaid: true,
    tenantId: 't1',
    comments: []
  }
];

export const mockLeads: Lead[] = [
  {
    id: 'l1',
    clientName: 'Skyline Infrastructure',
    contactPerson: 'Amit Sharma',
    email: 'amit@skyline.in',
    phone: '+91 98765 43210',
    branch: 'Pune',
    source: 'Website',
    sourceAttribution: 'Google Ads March Campaign',
    status: 'Quoted',
    assetType: 'Building',
    requirements: 'Full valuation of 50-acre IT park for bank financing.',
    regulatoryBody: 'IBBI',
    engagementReady: false,
    createdAt: '2024-03-10T09:00:00Z',
    updatedAt: '2024-03-12T11:00:00Z',
    assignedToName: 'Sarah Smith'
  }
];

export const mockClients: Client[] = [
  { id: 'c1', name: 'Global Tech Corp', email: 'contact@globaltech.com', phone: '+1234567890', company: 'Global Tech Corp', tenantId: 't1' },
  { id: 'c2', name: 'Greenfield Real Estate', email: 'info@greenfield.re', phone: '+1987654321', company: 'Greenfield Real Estate', tenantId: 't1' },
  { id: 'c4', name: 'Metro Finance Group', email: 'deals@metrofinance.com', phone: '+1122334455', company: 'Metro Finance Group', tenantId: 't1' },
];

export const mockUsers: User[] = [
  { id: 'u0', name: 'Admin / Operations', email: 'ops@verifyflow.ai', role: 'admin', status: 'Active', workload: 0, homeBranch: 'Pune', accessibleBranches: ['Pune', 'Mumbai', 'Bangalore', 'Delhi'], expertise: [], lastLogin: '2024-03-18T12:00:00Z' },
  { id: 'u1', name: 'Rajesh Kumar', email: 'rajesh.k@verifyflow.ai', role: 'engineer', status: 'Active', workload: 4, homeBranch: 'Pune', accessibleBranches: ['Pune'], expertise: ['Building', 'Land'], lastLogin: '2024-03-18T10:30:00Z' },
  { id: 'u2', name: 'Sarah Smith', email: 'sarah.s@verifyflow.ai', role: 'engineer', status: 'Active', workload: 2, homeBranch: 'Mumbai', accessibleBranches: ['Mumbai'], expertise: ['Plant & Machinery', 'Building'], lastLogin: '2024-03-18T09:15:00Z' },
  { id: 'u3', name: 'Dr. Mehta', email: 'mehta.d@verifyflow.ai', role: 'chief', status: 'Active', workload: 12, homeBranch: 'Pune', accessibleBranches: ['Pune', 'Mumbai'], expertise: ['Business', 'Securities'], lastLogin: '2024-03-17T16:45:00Z' },
  { id: 'u5', name: 'Mr. Singh', email: 'singh.m@verifyflow.ai', role: 'director', status: 'Active', workload: 1, homeBranch: 'Pune', accessibleBranches: ['Pune', 'Mumbai', 'Bangalore', 'Delhi'], expertise: [], lastLogin: '2024-03-15T14:20:00Z' },
  { id: 'u6', name: 'Priya Verma', email: 'priya.v@verifyflow.ai', role: 'accounts', status: 'Active', workload: 0, homeBranch: 'Pune', accessibleBranches: ['Pune'], expertise: [], lastLogin: '2024-03-18T08:00:00Z' },
  { id: 'u8', name: 'Amit Gupta', email: 'amit.g@verifyflow.ai', role: 'bd', status: 'Active', workload: 0, homeBranch: 'Pune', accessibleBranches: ['Pune', 'Mumbai'], expertise: [], lastLogin: '2024-02-28T11:30:00Z' },
];

export const mockQuotations: Quotation[] = [
  {
    id: 'q1',
    leadId: 'l1',
    version: 1,
    totalAmount: '₹12,500',
    status: 'Sent',
    createdAt: '2024-03-11T10:00:00Z',
    feeBreakdown: [
      { service: 'Site Inspection', amount: '₹1,500' },
      { service: 'Market Analysis', amount: '₹4,000' },
      { service: 'Valuation Report', amount: '₹7,000' }
    ]
  }
];

export const mockAuditLogs: AuditLogEntry[] = [
  {
    id: 'log1',
    assignmentId: 'a1',
    entityType: 'ASSIGNMENT',
    entityVersion: 1,
    actor: { id: 'u1', name: 'Rajesh Kumar', role: 'engineer' },
    action: 'Status Change',
    eventType: 'STATUS_CHANGE',
    timestamp: '2024-03-15T14:30:00Z',
    details: 'Moved from Report Preparation to Dispatch & Invoice',
    previousHash: '0x000',
    integrityHash: '0xabc123',
    overrideFlag: false,
    systemGenerated: false,
    sourceModule: 'WorkflowEngine'
  }
];

export const mockComparables = [
  {
    id: 'comp1',
    address: 'Sector 44, Commercial Plot 12',
    saleDate: 'Jan 2024',
    distance: '0.8 km',
    price: '₹4,200/sqft',
    assetType: 'Commercial'
  }
];
