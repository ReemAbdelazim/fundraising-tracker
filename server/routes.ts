import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDonationSchema, setGoalSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/fundraiser", async (_req, res) => {
    const fundraiser = await storage.getFundraiser();
    res.json(fundraiser);
  });

  app.post("/api/fundraiser/goal", async (req, res) => {
    const result = setGoalSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const fundraiser = await storage.setGoal(result.data.goal);
    res.json(fundraiser);
  });

  app.post("/api/fundraiser/donate", async (req, res) => {
    const result = insertDonationSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const fundraiser = await storage.addDonation(result.data.amount);
    res.json(fundraiser);
  });

  app.post("/api/fundraiser/reset", async (_req, res) => {
    const fundraiser = await storage.resetFundraiser();
    res.json(fundraiser);
  });

  return httpServer;
}
