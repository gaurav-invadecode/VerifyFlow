
/**
 * WORKFLOW ENGINE TECHNICAL CONTRACT
 * This file defines the logic interfaces for status transitions.
 */
import { Assignment, SubStatus, WorkflowTransitionConfig, UserRole } from './types';

export const WorkflowMatrix: WorkflowTransitionConfig[] = [
  {
    fromStatus: SubStatus.LEAD,
    toStatus: SubStatus.PROPOSAL_DRAFTING,
    allowedRoles: ['bd', 'admin'],
    prerequisites: [],
    hardBlocks: [],
    overrideAllowed: false
  },
  // Additional matrix entries will be implemented in the next phase
];

export interface TransitionResult {
  success: boolean;
  newStatus?: SubStatus;
  error?: string;
  requiresJustification: boolean;
}

/**
 * Validates if a transition is legal based on role, state, and prerequisites.
 */
export function validateTransition(
  assignment: Assignment,
  targetStatus: SubStatus,
  userRole: UserRole
): TransitionResult {
  // Logic implementation placeholder
  return { success: true, newStatus: targetStatus, requiresJustification: false };
}
