import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* Participant status                                                         */
/* -------------------------------------------------------------------------- */

export const resultRoomStatusSchema = z.enum([
  "pending",
  "active",
  "locked",
  "evicted",
]);

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */

export const resultRoomProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  gender: z.string().nullable(),
  avatar_url: z.string().nullable(),
});

/* -------------------------------------------------------------------------- */
/* Participant                                                               */
/* -------------------------------------------------------------------------- */

export const resultRoomParticipantSchema = z.object({
  id: z.string().uuid(),
  roomStatus: resultRoomStatusSchema,
  isAdmin: z.boolean(),
  name: z.string().nullable(),
  email: z.string().email(),
  goal: z.string().nullable(),
  phone: z.string().nullable(),
  adminRole: z.string().nullable(),
  statusReason: z.string().nullable(),
  statusChangedAt: z.string().nullable(),
  graceSlotsUsed: z.number().int().nonnegative(),
  eviction_stage: z.string().nullable(),

  // Permanently earned streak badge milestones.
  streakBadges: z.array(z.number().int()).default([]),
});

/* -------------------------------------------------------------------------- */
/* Room                                                                       */
/* -------------------------------------------------------------------------- */

export const resultRoomSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  status: z.string(),
  startDate: z.string(),
  endDate: z.string(),
});

/* -------------------------------------------------------------------------- */
/* Today's activity                                                           */
/* -------------------------------------------------------------------------- */

export const resultRoomTodaySchema = z.object({
  date: z.string(),
  timezone: z.string(),
  submissionCompleted: z.boolean(),
  partnerReviewSubmitted: z.boolean(),
  partnerSubmissionSubmitted: z.boolean(),
  reviewerReportSubmitted: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/* Partner information                                                        */
/* -------------------------------------------------------------------------- */

export const resultRoomPartnerSchema = z.object({
  id: z.string().uuid(),
  submissionSubmitted: z.boolean(),
});

export const resultRoomPartnerToReviewSchema = z.object({
  id: z.string().uuid(),
  submissionSubmitted: z.boolean(),
  reportSubmitted: z.boolean(),
});

export const resultRoomReviewerSchema = z.object({
  id: z.string().uuid(),
  reportSubmitted: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/* Historical activity                                                        */
/* -------------------------------------------------------------------------- */

export const resultRoomSubmissionActivitySchema = z.object({
  // Dates on which the participant submitted their own daily tasks.
  dates: z.array(z.string()),

  // Dates on which the participant submitted their partner reviews.
  partnerReviewDates: z.array(z.string()),
});

/* -------------------------------------------------------------------------- */
/* Fines                                                                       */
/* -------------------------------------------------------------------------- */

export const resultRoomFineSchema = z.object({
  id: z.string(),
  status: z.string(),

  // Original database value. Can be null.
  dueAt: z.string().nullable(),

  // Enforced deadline: due_at, or created_at + 48 hours.
  effectiveDueAt: z.string(),

  isOverdue: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/* Accountability                                                             */
/* -------------------------------------------------------------------------- */

export const resultRoomAccountabilitySchema = z.object({
  hasViolation: z.boolean(),
  hasPendingFine: z.boolean(),
  hasOverdueFine: z.boolean(),
  totalFineCount: z.number().int().nonnegative(),
  fines: z.array(resultRoomFineSchema).default([]),
});

/* -------------------------------------------------------------------------- */
/* Dashboard response                                                         */
/* -------------------------------------------------------------------------- */

export const resultRoomDashboardSchema = z.object({
  success: z.literal(true),

  profile: resultRoomProfileSchema.nullable(),

  participant: resultRoomParticipantSchema.nullable(),

  room: resultRoomSchema.nullable(),

  today: resultRoomTodaySchema,

  // Retained for existing frontend consumers.
  partner: resultRoomPartnerSchema.nullable(),

  // Explicit partner roles.
  partnerToReview: resultRoomPartnerToReviewSchema.nullable(),

  reviewer: resultRoomReviewerSchema.nullable(),

  // Both histories are needed for streak calculations.
  submissionActivity: resultRoomSubmissionActivitySchema,

  accountability: resultRoomAccountabilitySchema,
});

/* -------------------------------------------------------------------------- */
/* Inferred types                                                             */
/* -------------------------------------------------------------------------- */

export type ResultRoomStatus = z.infer<typeof resultRoomStatusSchema>;

export type ResultRoomProfile = z.infer<typeof resultRoomProfileSchema>;

export type ResultRoomParticipant = z.infer<typeof resultRoomParticipantSchema>;

export type ResultRoom = z.infer<typeof resultRoomSchema>;

export type ResultRoomToday = z.infer<typeof resultRoomTodaySchema>;

export type ResultRoomPartner = z.infer<typeof resultRoomPartnerSchema>;

export type ResultRoomPartnerToReview = z.infer<
  typeof resultRoomPartnerToReviewSchema
>;

export type ResultRoomReviewer = z.infer<typeof resultRoomReviewerSchema>;

export type ResultRoomSubmissionActivity = z.infer<
  typeof resultRoomSubmissionActivitySchema
>;

export type ResultRoomAccountability = z.infer<
  typeof resultRoomAccountabilitySchema
>;

export type ResultRoomDashboard = z.infer<typeof resultRoomDashboardSchema>;
