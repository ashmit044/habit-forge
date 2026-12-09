import { DailyActivityLog } from './types';
import { toLocalDateKey } from './date-utils';

export interface WeeklyDaySummary {
  date: string;
  count: number;
  xpGained: number;
}

export interface WeeklySummary {
  currentWeek: WeeklyDaySummary[];
  currentCompletions: number;
  currentActiveDays: number;
  currentXP: number;
  previousCompletions: number;
  previousActiveDays: number;
  previousXP: number;
  change: number | null;
  bestDay: WeeklyDaySummary | null;
}

function sumDays(days: WeeklyDaySummary[]) {
  return {
    completions: days.reduce((total, day) => total + day.count, 0),
    activeDays: days.filter((day) => day.count > 0).length,
    xp: days.reduce((total, day) => total + day.xpGained, 0),
  };
}

function weekDays(today: Date, offset: number, logsByDate: Map<string, DailyActivityLog>) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    day.setDate(day.getDate() - offset - (6 - index));
    const date = toLocalDateKey(day);
    const log = logsByDate.get(date);
    return {
      date,
      count: log && Number.isFinite(log.count) ? Math.max(0, log.count) : 0,
      xpGained: log && Number.isFinite(log.xpGained) ? Math.max(0, log.xpGained) : 0,
    };
  });
}

export function buildWeeklySummary(
  logs: DailyActivityLog[],
  today: Date = new Date(),
): WeeklySummary {
  const logsByDate = new Map<string, DailyActivityLog>();
  for (const log of logs) {
    if (!log || typeof log.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(log.date)) {
      continue;
    }
    const existing = logsByDate.get(log.date);
    logsByDate.set(log.date, {
      date: log.date,
      count: (existing?.count ?? 0) + (Number.isFinite(log.count) ? log.count : 0),
      xpGained: (existing?.xpGained ?? 0) + (Number.isFinite(log.xpGained) ? log.xpGained : 0),
      level: Math.max(existing?.level ?? 0, Number.isFinite(log.level) ? log.level : 0),
    });
  }

  const currentWeek = weekDays(today, 0, logsByDate);
  const previousWeek = weekDays(today, 7, logsByDate);
  const current = sumDays(currentWeek);
  const previous = sumDays(previousWeek);
  const bestDay = currentWeek.reduce<WeeklyDaySummary | null>(
    (best, day) => (day.count > (best?.count ?? 0) ? day : best),
    null,
  );

  return {
    currentWeek,
    currentCompletions: current.completions,
    currentActiveDays: current.activeDays,
    currentXP: current.xp,
    previousCompletions: previous.completions,
    previousActiveDays: previous.activeDays,
    previousXP: previous.xp,
    change: previous.completions > 0
      ? Math.round(((current.completions - previous.completions) / previous.completions) * 100)
      : null,
    bestDay: bestDay?.count ? bestDay : null,
  };
}
