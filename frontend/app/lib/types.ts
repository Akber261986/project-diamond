export interface Task {
  task: string;
  description: string;
  date: string;
  completed: boolean;
}

export interface DailyScore {
  date: string;
  deepWork: boolean;
  fiverr: boolean;
  linkedIn: boolean;
  portfolio: boolean;
  learning: boolean;
}

export interface JournalEntry {
  date: string;
  built: string;
  distracted: string;
  willBuild: string;
}

export interface ParkingLotItem {
  idea: string;
  dateAdded: string;
}

export interface WeeklyReview {
  week: number;
  impressions: number;
  clicks: number;
  messages: number;
  orders: number;
  biggestWin: string;
  biggestMistake: string;
  nextWeekGoal: string;
  date: string;
}

export const START_DATE = "2026-07-08";
export const TOTAL_DAYS = 90;
export const SCORE_CATEGORIES = [
  { key: "deepWork", label: "Deep Work" },
  { key: "fiverr", label: "Fiverr" },
  { key: "linkedIn", label: "LinkedIn" },
  { key: "portfolio", label: "Portfolio" },
  { key: "learning", label: "Learning" },
] as const;

export function getDayNumber(): number {
  const start = new Date(START_DATE);
  const now = new Date();
  const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(diff, TOTAL_DAYS));
}

export function getRemainingDays(): number {
  return TOTAL_DAYS - getDayNumber();
}

export function getEndDate(): string {
  const start = new Date(START_DATE);
  start.setDate(start.getDate() + TOTAL_DAYS);
  return start.toISOString().split("T")[0];
}

export function isGreenDay(score: DailyScore): boolean {
  return score.deepWork && score.fiverr && score.linkedIn && score.portfolio && score.learning;
}

export function getStreak(scores: DailyScore[]): number {
  const sorted = [...scores].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  for (const s of sorted) {
    if (isGreenDay(s)) streak++;
    else break;
  }
  return streak;
}
