import { z } from "zod";

export const submitMatchSchema = z.object({
  opponent_id: z.string().uuid("Select a valid opponent"),
  my_goals: z.coerce.number().int().min(0).max(30),
  opponent_goals: z.coerce.number().int().min(0).max(30),
  competition: z.string().trim().min(2).max(60).default("Club League"),
  tournament_id: z.string().uuid().optional().nullable(),
});

export const updateProfileSchema = z.object({
  player_name: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(/^[a-zA-Z0-9 ._-]+$/, "Invalid characters in name"),
  device_name: z.string().trim().min(2).max(60),
});

export const uidChangeRequestSchema = z.object({
  requested_uid: z
    .string()
    .trim()
    .min(4)
    .max(30)
    .regex(/^[a-zA-Z0-9-]+$/, "Use only letters, numbers, or hyphens"),
  reason: z.string().trim().max(200).optional().default(""),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3).max(100),
  body: z.string().trim().min(5).max(600),
  badge: z.string().trim().min(2).max(30).default("OFFICIAL NOTICE"),
});

export const tournamentSchema = z.object({
  name: z.string().trim().min(3).max(80),
  format: z.enum(["solo", "ucl", "knockout", "bid"]),
  max_players: z.coerce.number().int().min(2).max(128).default(16),
  budget_or_prize: z.string().trim().max(100).optional().default(""),
  rules_summary: z.string().trim().max(500).optional().default(""),
});
