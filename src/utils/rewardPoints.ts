/**
 * Reward Points System
 * Manages earning, spending, and tracking reward points via localStorage.
 * Points are stored per-user using their user ID as a key prefix.
 */

const POINTS_KEY = (userId: string) => `evo_points_${userId}`;
const CHECKIN_KEY = (userId: string) => `evo_checkin_${userId}`;
const STREAK_KEY = (userId: string) => `evo_streak_${userId}`;
const HISTORY_KEY = (userId: string) => `evo_points_history_${userId}`;

export interface PointsHistoryEntry {
  id: string;
  type: "earned" | "redeemed";
  reason: string;
  points: number;
  date: string;
}

// --- Point Values ---
export const POINT_VALUES = {
  DAILY_CHECKIN: 10,
  STREAK_BONUS_3: 20,
  STREAK_BONUS_7: 50,
  STREAK_BONUS_14: 100,
  STREAK_BONUS_30: 250,
  TRAINER_BOOKING: 25,
  SUBSCRIPTION_PURCHASE: 50,
  POINTS_PER_RUPEE_DISCOUNT: 10, // 10 points = ₹1 discount
  MAX_DISCOUNT_PERCENT: 20, // Max 20% discount
};

// --- Core Functions ---

export function getPoints(userId: string): number {
  return parseInt(localStorage.getItem(POINTS_KEY(userId)) || "0", 10);
}

export function setPoints(userId: string, points: number): void {
  localStorage.setItem(POINTS_KEY(userId), String(Math.max(0, points)));
}

export function addPoints(userId: string, points: number, reason: string): number {
  const current = getPoints(userId);
  const newTotal = current + points;
  setPoints(userId, newTotal);
  addHistory(userId, { type: "earned", reason, points });
  return newTotal;
}

export function redeemPoints(userId: string, points: number, reason: string): boolean {
  const current = getPoints(userId);
  if (current < points) return false;
  setPoints(userId, current - points);
  addHistory(userId, { type: "redeemed", reason, points });
  return true;
}

// --- Daily Check-in ---

export function getLastCheckin(userId: string): string | null {
  return localStorage.getItem(CHECKIN_KEY(userId));
}

export function getStreak(userId: string): number {
  return parseInt(localStorage.getItem(STREAK_KEY(userId)) || "0", 10);
}

export function canCheckinToday(userId: string): boolean {
  const last = getLastCheckin(userId);
  if (!last) return true;
  const today = new Date().toDateString();
  return last !== today;
}

export function performCheckin(userId: string): { pointsEarned: number; streak: number; bonusPoints: number } {
  if (!canCheckinToday(userId)) {
    return { pointsEarned: 0, streak: getStreak(userId), bonusPoints: 0 };
  }

  const today = new Date().toDateString();
  const lastCheckin = getLastCheckin(userId);
  let streak = getStreak(userId);

  // Check if yesterday was the last check-in (streak continuity)
  if (lastCheckin) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastCheckin === yesterday.toDateString()) {
      streak += 1;
    } else {
      streak = 1; // Reset streak
    }
  } else {
    streak = 1;
  }

  localStorage.setItem(CHECKIN_KEY(userId), today);
  localStorage.setItem(STREAK_KEY(userId), String(streak));

  let basePoints = POINT_VALUES.DAILY_CHECKIN;
  let bonusPoints = 0;

  // Streak bonuses
  if (streak >= 30) bonusPoints = POINT_VALUES.STREAK_BONUS_30;
  else if (streak >= 14) bonusPoints = POINT_VALUES.STREAK_BONUS_14;
  else if (streak >= 7) bonusPoints = POINT_VALUES.STREAK_BONUS_7;
  else if (streak >= 3) bonusPoints = POINT_VALUES.STREAK_BONUS_3;

  const totalEarned = basePoints + bonusPoints;
  addPoints(userId, totalEarned, `Daily check-in (Day ${streak})${bonusPoints > 0 ? ` + ${streak}-day streak bonus` : ""}`);

  return { pointsEarned: basePoints, streak, bonusPoints };
}

// --- Purchase Points ---

export function awardBookingPoints(userId: string): number {
  const pts = POINT_VALUES.TRAINER_BOOKING;
  addPoints(userId, pts, "Trainer session booking");
  return pts;
}

export function awardSubscriptionPoints(userId: string): number {
  const pts = POINT_VALUES.SUBSCRIPTION_PURCHASE;
  addPoints(userId, pts, "Subscription purchase");
  return pts;
}

// --- Discount Calculation ---

export function calculateDiscount(userId: string, amount: number): { discount: number; pointsUsed: number; finalAmount: number } {
  const available = getPoints(userId);
  const maxDiscountAmount = Math.floor(amount * (POINT_VALUES.MAX_DISCOUNT_PERCENT / 100));
  const maxPointsUsable = maxDiscountAmount * POINT_VALUES.POINTS_PER_RUPEE_DISCOUNT;
  const pointsToUse = Math.min(available, maxPointsUsable);
  const discount = Math.floor(pointsToUse / POINT_VALUES.POINTS_PER_RUPEE_DISCOUNT);
  const finalAmount = amount - discount;

  return { discount, pointsUsed: pointsToUse, finalAmount: Math.max(0, finalAmount) };
}

// --- History ---

function addHistory(userId: string, entry: Omit<PointsHistoryEntry, "id" | "date">): void {
  const history = getHistory(userId);
  history.unshift({
    ...entry,
    id: Math.random().toString(36).substring(2, 10),
    date: new Date().toISOString(),
  });
  // Keep only last 50 entries
  localStorage.setItem(HISTORY_KEY(userId), JSON.stringify(history.slice(0, 50)));
}

export function getHistory(userId: string): PointsHistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY(userId)) || "[]");
  } catch {
    return [];
  }
}
