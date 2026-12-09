'use client';

import React from 'react';
import { ArrowDownRight, ArrowUpRight, BarChart3 } from 'lucide-react';
import { DailyActivityLog } from '@/lib/types';
import { buildWeeklySummary } from '@/lib/weekly-insights';

interface WeeklyReportProps {
  logs: DailyActivityLog[];
}

export const WeeklyReport: React.FC<WeeklyReportProps> = ({ logs }) => {
  const summary = buildWeeklySummary(logs);
  const peak = Math.max(1, ...summary.currentWeek.map((day) => day.count));

  return (
    <section className="studio-panel space-y-4 rounded-md p-4 sm:p-5" aria-labelledby="weekly-report-heading">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="journal-kicker">Seven-day field report</p>
          <h2 id="weekly-report-heading" className="journal-heading flex items-center gap-2 text-lg">
            <BarChart3 className="h-4 w-4 text-[#9db28c]" aria-hidden="true" />
            Weekly momentum
          </h2>
        </div>
        {summary.change !== null && (
          <span className="inline-flex items-center gap-1 rounded-sm border border-[#354033] px-2 py-1 text-xs text-[#d7bd83]">
            {summary.change >= 0 ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {Math.abs(summary.change)}% vs prior week
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-sm border border-[#354033] bg-[#19221b] p-3">
          <p className="text-[10px] uppercase tracking-wider text-[#929783]">Completions</p>
          <p className="mt-1 text-xl font-semibold text-[#eee9d9]">{summary.currentCompletions}</p>
          <p className="text-[10px] text-[#929783]">vs {summary.previousCompletions} last week</p>
        </div>
        <div className="rounded-sm border border-[#354033] bg-[#19221b] p-3">
          <p className="text-[10px] uppercase tracking-wider text-[#929783]">Active days</p>
          <p className="mt-1 text-xl font-semibold text-[#eee9d9]">{summary.currentActiveDays}/7</p>
          <p className="text-[10px] text-[#929783]">vs {summary.previousActiveDays}/7 last week</p>
        </div>
        <div className="rounded-sm border border-[#354033] bg-[#19221b] p-3">
          <p className="text-[10px] uppercase tracking-wider text-[#929783]">XP earned</p>
          <p className="mt-1 text-xl font-semibold text-[#eee9d9]">{summary.currentXP}</p>
          <p className="text-[10px] text-[#929783]">vs {summary.previousXP} last week</p>
        </div>
      </div>

      <div className="grid grid-cols-7 items-end gap-2" role="list" aria-label="Daily habit completions over the last seven days">
        {summary.currentWeek.map((day) => {
          const height = day.count ? Math.max(12, Math.round((day.count / peak) * 56)) : 4;
          const weekday = new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
          return (
            <div
              key={day.date}
              role="listitem"
              aria-label={`${weekday}, ${day.date}: ${day.count} habit completions`}
              className="flex flex-col items-center gap-1.5"
            >
              <span className="text-[10px] text-[#b9bba5]">{day.count || ''}</span>
              <div
                className="w-full rounded-sm bg-[#789269] transition-[height]"
                style={{ height: `${height}px`, opacity: day.count ? 1 : 0.35 }}
                title={`${day.date}: ${day.count} habit completions`}
              />
              <span className="text-[10px] text-[#929783]">{weekday}</span>
            </div>
          );
        })}
      </div>

      <p className="border-t border-[#354033] pt-3 text-xs text-[#b9bba5]">
        {summary.bestDay
          ? `Strongest day: ${summary.bestDay.date} with ${summary.bestDay.count} completion${summary.bestDay.count === 1 ? '' : 's'}.`
          : 'Your weekly report starts after your first habit completion.'}
      </p>
    </section>
  );
};
