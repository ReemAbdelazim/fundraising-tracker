import { type Donation, type Fundraiser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getFundraiser(): Promise<Fundraiser>;
  setGoal(goal: number): Promise<Fundraiser>;
  addDonation(amount: number): Promise<Fundraiser>;
  resetFundraiser(): Promise<Fundraiser>;
}

export class MemStorage implements IStorage {
  private fundraiser: Fundraiser;

  constructor() {
    this.fundraiser = {
      goal: 10000,
      totalRaised: 0,
      donations: [],
    };
  }

  async getFundraiser(): Promise<Fundraiser> {
    return { ...this.fundraiser, donations: [...this.fundraiser.donations] };
  }

  async setGoal(goal: number): Promise<Fundraiser> {
    this.fundraiser.goal = goal;
    return this.getFundraiser();
  }

  async addDonation(amount: number): Promise<Fundraiser> {
    const donation: Donation = {
      id: randomUUID(),
      amount,
      createdAt: new Date().toISOString(),
    };
    this.fundraiser.donations.push(donation);
    this.fundraiser.totalRaised += amount;
    return this.getFundraiser();
  }

  async resetFundraiser(): Promise<Fundraiser> {
    this.fundraiser = {
      goal: 10000,
      totalRaised: 0,
      donations: [],
    };
    return this.getFundraiser();
  }
}

export const storage = new MemStorage();
