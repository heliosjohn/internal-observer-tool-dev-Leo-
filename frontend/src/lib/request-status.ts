/** Mirrors backend `screenshot_backend/src/common/constants/request-status.ts`. */
export const REQUEST_PENDING = 0;
export const REQUEST_APPROVED = 1;
export const REQUEST_REJECTED = -1;

export type RequestStatusBadge = 'pending' | 'approved' | 'rejected';

export function requestStatusToBadge(status: number): RequestStatusBadge {
  if (status === REQUEST_APPROVED) return 'approved';
  if (status === REQUEST_REJECTED) return 'rejected';
  return 'pending';
}
