import { z } from "zod";

export const donationSchema = z.object({
  id: z.string(),
  amount: z.number().positive(),
  createdAt: z.string(),
});

export const fundraiserSchema = z.object({
  goal: z.number().positive(),
  totalRaised: z.number().min(0),
  donations: z.array(donationSchema),
});

export const insertDonationSchema = z.object({
  amount: z.number().positive("Donation amount must be greater than 0"),
});

export const setGoalSchema = z.object({
  goal: z.number().positive("Goal must be greater than 0"),
});

export type Donation = z.infer<typeof donationSchema>;
export type Fundraiser = z.infer<typeof fundraiserSchema>;
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type SetGoal = z.infer<typeof setGoalSchema>;
