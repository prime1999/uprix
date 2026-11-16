import { memo } from "react";
import Image from "next/image";
import female from "@/app/assets/images/profile/female.png";
import male from "@/app/assets/images/profile/male.png";
// Adjust this path to wherever you keep STREAK_BADGES and its helpers.
import {
  STREAK_BADGES,
  getStreakBadgeProgress,
} from "@/lib/result-room/badges";

interface ProgressHeroCardProps {
  /** Which day of the room the participant is on. */
  currentDay: number;
  totalDays: number;

  /** The participant's primary goal. */
  goal: string | null | undefined;

  /** Current streak, in days. */
  streak: number;

  /** Total days with a submission. */
  daysSubmitted: number;

  /** Earned streak badge milestones, e.g. [15, 30]. */
  earnedBadges?: number[];

  gender?: string | null;
}

/** A raised, key-cap style stat tile. */
function StatKey({ value, label }: { value: number; label: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/80 bg-gradient-to-b from-white to-blue-100 px-2.5 py-2 text-blue-950 shadow-[inset_0_2px_0_rgba(255,255,255,1),inset_0_-3px_0_rgba(59,130,246,0.2),0_5px_0_0_rgba(23,37,84,0.5)] sm:px-3">
      <p className="text-lg font-bold leading-none tabular-nums">{value}</p>
      <p className="mt-1 text-[10px] font-medium text-blue-900/70">{label}</p>
    </div>
  );
}

/** Row of earned streak badges (unearned ones are hidden) with
 * a progress bar toward the next one. */
function BadgeStrip({
  streak,
  earnedBadges,
}: {
  streak: number;
  earnedBadges: number[];
}) {
  const { nextBadge, remainingDays, progress } = getStreakBadgeProgress(
    streak,
    earnedBadges,
  );

  const earned = STREAK_BADGES.filter((badge) =>
    earnedBadges.includes(badge.milestone),
  );

  console.log({ streak });

  return (
    <div className="mt-3 max-w-full sm:mt-4">
      {earned.length > 0 && (
        <ul
          aria-label="Earned streak badges"
          className="flex items-center gap-1 sm:gap-1 mb-2"
        >
          {earned.map((badge) => (
            <li
              key={badge.type}
              title={`${badge.name} – ${badge.description}`}
              className="relative h-8 w-8 shrink-0 sm:h-9 sm:w-9"
            >
              <Image
                src={badge.image}
                alt={`${badge.name} badge`}
                width={72}
                height={72}
                sizes="36px"
                className="h-full w-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
              />
              <p className="text-center text-[10px] -mt-1">{badge.name}</p>
            </li>
          ))}
        </ul>
      )}

      {nextBadge ? (
        <div className={earned.length > 0 ? "mt-4" : "mt-2"}>
          <div className="mb-2 flex max-w-[220px] items-center justify-between">
            <span className="text-[10px] font-medium text-white/80">
              {nextBadge.milestone}-day {nextBadge.name} progress
            </span>

            {/* 3D blue percentage pill */}
            <span className="rounded-full border border-blue-400/80 bg-gradient-to-b from-blue-400 to-blue-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_-1px_rgba(59,130,246,0.5)]">
              {Math.round(progress)}%
            </span>
          </div>

          {/* 3D inset track with a glossy fill */}
          <div
            role="progressbar"
            aria-label={`Progress to ${nextBadge.name} badge`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2.5 w-full max-w-[220px] overflow-hidden rounded-full border border-white/20 bg-blue-950/40 p-[2px] shadow-[inset_0_2px_3px_rgba(0,0,0,0.4)]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-b from-yellow-200 to-yellow-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_1px_3px_rgba(250,204,21,0.5)] transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-white/80 sm:text-xs">
            {remainingDays === 0
              ? `${nextBadge.name} badge unlocked!`
              : `${remainingDays} day${remainingDays === 1 ? "" : "s"} to ${nextBadge.name}`}
          </p>
        </div>
      ) : (
        <p className="mt-2 text-[10px] font-medium text-yellow-300 sm:text-xs">
          All badges earned 🎉
        </p>
      )}
    </div>
  );
}

/**
 * Progress hero card showing the participant's progress, goal,
 * streak statistics, streak badges and gender-based profile illustration.
 *
 * The card has a minimum height and grows if the content needs it,
 * while the image scales responsively.
 */
function ProgressHeroCard({
  currentDay,
  totalDays,
  goal,
  streak,
  daysSubmitted,
  earnedBadges = [],
  gender,
}: ProgressHeroCardProps) {
  const goalText = goal?.trim();

  const profileImage = gender?.toLowerCase() === "male" ? male : female;

  return (
    <section
      aria-label="Your Result Room progress"
      className="
        relative flex min-h-60 w-full items-center
        overflow-hidden rounded-3xl
        bg-gradient-to-br from-secondary-blue via-secondary-blue to-primary-blue
        text-white/90
        sm:min-h-64
        md:min-h-72
      "
    >
      {/* Text, statistics and badges */}
      <div
        className="
          relative z-10 flex min-w-0
          w-[68%] flex-col justify-center
          py-4 pl-4 pr-1
          sm:w-[62%] sm:pl-5 sm:pr-2
          md:w-[60%] md:pl-6
        "
      >
        <h1
          className=" font-heading
            mb-3 inline-block w-fit
            text-yellow-300
            text-3xl font-semibold tracking-tight
            md:mb-4 md:text-4xl
          "
        >
          Day {currentDay}/{totalDays}
        </h1>

        <h2 className="mb-1 text-sm font-semibold sm:text-base md:text-lg">
          Your Primary Goal
        </h2>

        <p
          className="
            line-clamp-2 max-w-full break-words
            [overflow-wrap:anywhere]
            text-xs leading-relaxed text-white
            sm:text-sm
          "
          title={goalText || "No primary goal added yet."}
        >
          {goalText || "No primary goal added yet."}
        </p>

        <div className="mt-3 flex max-w-full flex-wrap gap-2 pb-1 sm:mt-4 sm:gap-3">
          <StatKey value={streak} label="Streak days" />
          <StatKey value={daysSubmitted} label="Days submitted" />
        </div>

        <BadgeStrip streak={streak} earnedBadges={earnedBadges} />
      </div>

      {/* Responsive profile illustration */}
      <div
        className="
          pointer-events-none absolute inset-y-0 right-0
          flex w-[43%] items-end justify-center
          overflow-hidden
          sm:w-[42%]
          md:w-[40%]
        "
      >
        <Image
          src={profileImage}
          alt="Your profile illustration"
          width={400}
          height={400}
          priority
          sizes="(max-width: 639px) 43vw, (max-width: 767px) 42vw, 40vw"
          className="
            block h-auto w-full max-w-[240px]
            max-h-full object-contain object-bottom
            drop-shadow-[0_10px_12px_rgba(0,0,0,0.3)]
            sm:max-w-[270px]
            md:max-w-[300px]
          "
        />
      </div>
    </section>
  );
}

export default memo(ProgressHeroCard);
