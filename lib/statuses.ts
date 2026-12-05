export const STATUSES = ["open", "escalated", "solved"] as const;
export type Status = (typeof STATUSES)[number];
