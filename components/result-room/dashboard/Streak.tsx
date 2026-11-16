"use client";

import {
  buildHeatmapData,
  type HeatmapCell,
} from "@/lib/result-room/build-heatmap";

import DayDisc from "./DayDisc";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** One calendar week, Monday first. Days outside the room are null. */
export type HeatmapWeek = (HeatmapCell | null)[];

export type { HeatmapCell };

export type DayState = "submitted" | "today" | "missed" | "upcoming" | "empty";

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

export const GLASS =
  "border border-white/60 bg-white/40 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_8px_32px_-8px_rgba(60,70,160,0.25)]";

export const GLASS_INNER =
  "border border-white/70 bg-white/30 backdrop-blur-md";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : "s"}`;

export const parseDay = (date: string) => new Date(`${date}T00:00:00`);

export const dayOfMonth = (date: string) => Number(date.slice(8, 10));

export const formatFullDate = (date: string) =>
  parseDay(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export const STATE_LABEL: Record<DayState, string> = {
  submitted: "Both activities completed",
  today: "Today, activities incomplete",
  missed: "No qualifying streak activity",
  upcoming: "Upcoming",
  empty: "Outside the room dates",
};

export function dayState(cell: HeatmapCell | null): DayState {
  if (!cell) return "empty";

  // Both activities completed, including when completed today.
  if (cell.submitted) return "submitted";

  if (cell.isToday) return "today";
  if (cell.future) return "upcoming";

  return "missed";
}

/** Flatten the weeks into one ordered list of real days. */
export function flattenDays(weeks: HeatmapWeek[]): HeatmapCell[] {
  return weeks
    .flat()
    .filter((cell): cell is HeatmapCell => cell !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * The week to show on the dashboard:
 * this week, or the latest one that has started.
 */
export function pickWeek(weeks: HeatmapWeek[]): number {
  const thisWeek = weeks.findIndex((week) =>
    week.some((cell) => cell?.isToday),
  );

  if (thisWeek >= 0) return thisWeek;

  let latest = -1;

  weeks.forEach((week, index) => {
    if (week.some((cell) => cell && !cell.future)) {
      latest = index;
    }
  });

  return latest >= 0 ? latest : 0;
}

/* -------------------------------------------------------------------------- */
/* Streak statistics                                                         */
/* -------------------------------------------------------------------------- */

export function computeStats(days: HeatmapCell[]) {
  let best = 0;
  let run = 0;
  let submitted = 0;
  let missed = 0;
  let elapsed = 0;

  for (const day of days) {
    if (!day.future) elapsed++;

    // submitted now means BOTH activities were completed.
    if (day.submitted) {
      submitted++;
      run++;

      if (run > best) best = run;
    } else {
      run = 0;

      // Today is not counted as missed until the day has passed.
      if (!day.future && !day.isToday) {
        missed++;
      }
    }
  }

  /* Current streak: count back from today or the latest elapsed day. */
  let start = days.findIndex((day) => day.isToday);

  if (start === -1) {
    for (let i = days.length - 1; i >= 0; i--) {
      if (!days[i].future) {
        start = i;
        break;
      }
    }
  }

  /*
   * Today is not over yet.
   * If both activities are not complete, preserve the streak from yesterday.
   */
  if (start >= 0 && days[start].isToday && !days[start].submitted) {
    start -= 1;
  }

  let current = 0;

  for (let i = start; i >= 0 && days[i].submitted; i--) {
    current++;
  }

  return {
    current,
    best,
    submitted,
    missed,
    elapsed,
    total: days.length,
    todaySubmitted: days.some((day) => day.isToday && day.submitted),
    hasStarted: elapsed > 0,
  };
}

export type StreakStats = ReturnType<typeof computeStats>;

/* -------------------------------------------------------------------------- */
/* Month grouping                                                             */
/* -------------------------------------------------------------------------- */

export interface MonthGroup {
  key: string;
  label: string;

  /** Empty cells before day 1 so weekdays line up (Monday first). */
  offset: number;

  days: HeatmapCell[];
  hasToday: boolean;
}

export function groupByMonth(days: HeatmapCell[]): MonthGroup[] {
  const groups = new Map<string, MonthGroup>();

  for (const day of days) {
    const key = day.date.slice(0, 7);
    let group = groups.get(key);

    if (!group) {
      const date = parseDay(day.date);

      group = {
        key,
        label: date.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
        offset: (date.getDay() + 6) % 7,
        days: [],
        hasToday: false,
      };

      groups.set(key, group);
    }

    group.days.push(day);

    if (day.isToday) {
      group.hasToday = true;
    }
  }

  return [...groups.values()];
}

/* -------------------------------------------------------------------------- */
/* Heatmap component                                                          */
/* -------------------------------------------------------------------------- */

interface ResultRoomHeatmapProps {
  startDate: string;
  endDate: string;

  /** Dates on which the participant submitted their own task. */
  submissionDates: string[];

  /** Dates on which the participant submitted their partner review. */
  partnerReviewDates: string[];
}

export function ResultRoomHeatmap({
  startDate,
  endDate,
  submissionDates,
  partnerReviewDates,
}: ResultRoomHeatmapProps) {
  const weeks = buildHeatmapData({
    startDate,
    endDate,
    submissionDates,
    partnerReviewDates,
  });

  const days = flattenDays(weeks);

  // Count only days where both activities were completed.
  const qualifiedDays = days.filter((day) => day.submitted).length;

  return (
    <section className={`${GLASS} my-4 rounded-2xl p-4`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Your progress</h2>

        <span className="text-xs text-muted-foreground">
          {qualifiedDays} streak {qualifiedDays === 1 ? "day" : "days"}
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {weeks.map((week, weekIndex) => (
          <div className="flex shrink-0 flex-col gap-2" key={weekIndex}>
            {week.map((cell, dayIndex) => (
              <DayDisc
                cell={cell}
                key={cell?.date ?? `empty-${weekIndex}-${dayIndex}`}
                size="sm"
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
