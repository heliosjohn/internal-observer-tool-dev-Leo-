export const REQUEST_PENDING = 0;
export const REQUEST_APPROVED = 1;
export const REQUEST_REJECTED = -1;

export function statusLabel(
  status: number,
): "pending" | "approved" | "rejected" {
  if (status === REQUEST_APPROVED) return "approved";
  if (status === REQUEST_REJECTED) return "rejected";
  return "pending";
}
