import silver from "@/app/assets/svg/silver.svg";
import gold from "@/app/assets/svg/gold.svg";
import sapphire from "@/app/assets/svg/sapphire.svg";
import emerald from "@/app/assets/svg/emerald.svg";
import diamond from "@/app/assets/svg/diamond.svg";

export const STREAK_BADGES = [
  {
    milestone: 15,
    type: "ROOKIE",
    name: "Rookie",
    image: silver,
    description: "Completed 15 consecutive qualifying days.",
  },
  {
    milestone: 30,
    type: "MASTER",
    name: "Master",
    image: gold,
    description: "Completed 30 consecutive qualifying days.",
  },
  {
    milestone: 50,
    type: "WARRIOR",
    name: "Warrior",
    image: sapphire,
    description: "Completed 50 consecutive qualifying days.",
  },
  {
    milestone: 70,
    type: "CHAMPION",
    name: "Champion",
    image: emerald,
    description: "Completed 70 consecutive qualifying days.",
  },
  {
    milestone: 90,
    type: "LEGEND",
    name: "Legend",
    image: diamond,
    description: "Completed 90 consecutive qualifying days.",
  },
] as const;

export type StreakBadge = (typeof STREAK_BADGES)[number];

export type StreakBadgeMilestone = StreakBadge["milestone"];

export function getNextStreakBadge(earnedBadges: number[]): StreakBadge | null {
  return (
    STREAK_BADGES.find((badge) => !earnedBadges.includes(badge.milestone)) ??
    null
  );
}

export function getEarnedStreakBadges(earnedBadges: number[]): StreakBadge[] {
  return STREAK_BADGES.filter((badge) =>
    earnedBadges.includes(badge.milestone),
  );
}

export function getStreakBadgeProgress(
  currentStreak: number,
  earnedBadges: number[],
) {
  const nextBadge = getNextStreakBadge(earnedBadges);

  if (!nextBadge) {
    return {
      nextBadge: null,
      remainingDays: 0,
      progress: 100,
    };
  }

  const progress = Math.min(
    100,
    Math.round((currentStreak / nextBadge.milestone) * 100),
  );

  return {
    nextBadge,
    remainingDays: Math.max(0, nextBadge.milestone - currentStreak),
    progress,
  };
}
