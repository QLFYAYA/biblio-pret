import { DAY_MS } from '../common/date.util';

export const PENALTY_PER_LATE_DAY = 0.5;    // RM8 : 0,50 € par jour de retard
export const PENALTY_CAP = 10;              // RM8 : plafond de 10 €
export const SUSPENSION_THRESHOLD_DAYS = 7; // RM9 : plus de 7 jours de retard

export function computeLateDays(dueDate: Date, returnedAt: Date): number {
  return Math.max(0, Math.floor((returnedAt.getTime() - dueDate.getTime()) / DAY_MS));
}

export function computePenalty(lateDays: number): number {
  return Math.min(lateDays * PENALTY_PER_LATE_DAY, PENALTY_CAP);
}
