/**
 * VERIFYFLOW AI - WORKFLOW ENGINE
 * 
 * This module is responsible for governing all state transitions within the assignment lifecycle.
 * It enforces role-based access, hard locks, and stage-specific prerequisites.
 */

import { 
  Assignment, 
  SubStatus, 
  UserRole, 
  WorkflowTransitionConfig,
  ServiceLine
} from '@/app/lib/types';

/**
 * THE MASTER WORKFLOW MATRIX
 * Defines every legal transition path within the system.
 */
export const WorkflowMatrix: WorkflowTransitionConfig[] = [
  // --- PRE-ENGAGEMENT ---
  {
    fromStatus: SubStatus.LEAD,
    toStatus: SubStatus.PROPOSAL_DRAFTING,
    allowedRoles: ['bd', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.PROPOSAL_DRAFTING,
    toStatus: SubStatus.REVISION_REQUESTED,
    allowedRoles: ['bd', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.PROPOSAL_DRAFTING,
    toStatus: SubStatus.QUOTE_REJECTED,
    allowedRoles: ['bd', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },

  // --- COMPLIANCE & ONBOARDING ---
  {
    fromStatus: SubStatus.PROPOSAL_DRAFTING,
    toStatus: SubStatus.AWAITING_ADVANCE,
    allowedRoles: ['bd', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.AWAITING_ADVANCE,
    toStatus: SubStatus.KYC_PENDING,
    allowedRoles: ['accounts', 'admin'],
    prerequisites: [
      { field: 'advancePaid', expectedValue: true, errorMessage: 'Advance payment must be confirmed by Accounts.' }
    ],
    hardBlocks: [],
    overrideAllowed: true
  },
  {
    fromStatus: SubStatus.KYC_PENDING,
    toStatus: SubStatus.INITIATED,
    allowedRoles: ['bd', 'admin'],
    prerequisites: [
      { field: 'kycStatus', expectedValue: 'VERIFIED', errorMessage: 'Client KYC must be verified.' }
    ],
    hardBlocks: [],
    overrideAllowed: false
  },

  // --- EXECUTION ---
  {
    fromStatus: SubStatus.INITIATED,
    toStatus: SubStatus.SITE_VISIT,
    allowedRoles: ['engineer', 'admin'],
    prerequisites: [
      { field: 'mandatoryDocsCompletion', expectedValue: 100, errorMessage: 'All mandatory client documents must be uploaded.' }
    ],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.SITE_VISIT,
    toStatus: SubStatus.DATA_CAPTURED,
    allowedRoles: ['engineer', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.DATA_CAPTURED,
    toStatus: SubStatus.REPORT_PREP,
    allowedRoles: ['engineer', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },

  // --- REPORT LIFECYCLE (THE REVIEW PIPELINE) ---
  {
    fromStatus: SubStatus.REPORT_PREP,
    toStatus: SubStatus.ANALYST_REVIEW,
    allowedRoles: ['engineer', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.ANALYST_REVIEW,
    toStatus: SubStatus.ENGINEER_REVIEW,
    allowedRoles: ['engineer', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.ENGINEER_REVIEW,
    toStatus: SubStatus.CHIEF_REVIEW,
    allowedRoles: ['chief', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.CHIEF_REVIEW,
    toStatus: SubStatus.DIRECTOR_REVIEW,
    allowedRoles: ['chief', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.CHIEF_REVIEW,
    toStatus: SubStatus.PRINT_OK_PENDING,
    allowedRoles: ['chief', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.PRINT_OK_PENDING,
    toStatus: SubStatus.SIGNED,
    allowedRoles: ['engineer', 'chief', 'admin'], // Signing engineer or admin
    prerequisites: [
      { field: 'printOkStatus', expectedValue: 'Received', errorMessage: 'Client Print-OK is mandatory before signing.' }
    ],
    hardBlocks: [],
    overrideAllowed: false
  },

  // --- FINANCIAL & DISPATCH ---
  {
    fromStatus: SubStatus.SIGNED,
    toStatus: SubStatus.INVOICE_RAISED,
    allowedRoles: ['accounts', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.INVOICE_RAISED,
    toStatus: SubStatus.DISPATCH_READY,
    allowedRoles: ['accounts', 'admin'],
    prerequisites: [
      { field: 'paymentStatus', expectedValue: 'Full', errorMessage: 'Full payment is required for dispatch.' }
    ],
    hardBlocks: ['financialHold'],
    overrideAllowed: true
  },
  {
    fromStatus: SubStatus.DISPATCH_READY,
    toStatus: SubStatus.DISPATCHED,
    allowedRoles: ['admin', 'accounts'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },

  // --- POST-DELIVERY & CLOSURE ---
  {
    fromStatus: SubStatus.DISPATCHED,
    toStatus: SubStatus.QUERY_RESOLUTION,
    allowedRoles: ['engineer', 'chief', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.DISPATCHED,
    toStatus: SubStatus.CLOSED,
    allowedRoles: ['admin', 'director'],
    prerequisites: [
      { field: 'paymentStatus', expectedValue: 'Full', errorMessage: 'Cannot close job with outstanding payments.' }
    ],
    hardBlocks: [],
    overrideAllowed: false
  },
  {
    fromStatus: SubStatus.CLOSED,
    toStatus: SubStatus.ARCHIVED,
    allowedRoles: ['admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  }
];

export interface TransitionResult {
  success: boolean;
  error?: string;
  requiresOverride: boolean;
  config?: WorkflowTransitionConfig;
}

/**
 * Validates if an assignment can move to a target status.
 */
export function validateTransition(
  assignment: Assignment,
  targetStatus: SubStatus,
  userRole: UserRole
): TransitionResult {
  // 1. Find the transition configuration
  const config = WorkflowMatrix.find(
    (t) => t.fromStatus === assignment.subStatus && t.toStatus === targetStatus
  );

  if (!config) {
    return {
      success: false,
      error: `Transition from ${assignment.subStatus} to ${targetStatus} is not permitted.`,
      requiresOverride: false
    };
  }

  // 2. Check Service Line Scope (if defined)
  if (config.serviceLineScope && !config.serviceLineScope.includes(assignment.assetType)) {
    return {
      success: false,
      error: `This action is not applicable to the ${assignment.assetType} service line.`,
      requiresOverride: false
    };
  }

  // 3. Check Role Authorization
  if (!config.allowedRoles.includes(userRole)) {
    return {
      success: false,
      error: `Your role (${userRole}) is not authorized to trigger this transition.`,
      requiresOverride: false
    };
  }

  // 4. Check Hard Blocks (Flags that completely stop a transition)
  for (const blockKey of config.hardBlocks || []) {
    const value = (assignment as any)[blockKey];
    if (value === true) {
      return {
        success: false,
        error: `Action blocked by ${blockKey} status.`,
        requiresOverride: false
      };
    }
  }

  // 5. Check Prerequisites
  let requiresOverride = false;
  for (const pre of config.prerequisites || []) {
    const actualValue = (assignment as any)[pre.field];
    if (actualValue !== pre.expectedValue) {
      if (config.overrideAllowed) {
        requiresOverride = true;
      } else {
        return {
          success: false,
          error: pre.errorMessage,
          requiresOverride: false
        };
      }
    }
  }

  return {
    success: true,
    requiresOverride,
    config
  };
}

/**
 * HELPER: Returns all allowed next states for a given assignment and user.
 */
export function getAllowedTransitions(assignment: Assignment, userRole: UserRole): SubStatus[] {
  return WorkflowMatrix.filter((t) => t.fromStatus === assignment.subStatus)
    .filter((t) => t.allowedRoles.includes(userRole))
    .map((t) => t.toStatus);
}

/**
 * HELPER: Checks if an assignment can be edited (based on lock status).
 */
export function canEditAssignment(assignment: Assignment, userRole: UserRole): boolean {
  if (userRole === 'admin') return true;
  return !assignment.isLocked;
}

/**
 * HELPER: Logic for reopening a closed/signed assignment.
 * Returns the modified assignment properties.
 */
export function prepareReopen(assignment: Assignment): Partial<Assignment> {
  return {
    subStatus: SubStatus.ADDENDUM_IN_PROGRESS,
    reopenedFromVersion: assignment.versionNumber,
    versionNumber: assignment.versionNumber + 1,
    isLocked: false,
    updatedAt: new Date().toISOString()
  };
}
