import { type GoldPrice, type CurrencyPrice, type ScrapingResponse } from "@shared/schema";

export interface IStorage {
  getLatestPrices(): Promise<ScrapingResponse | undefined>;
  updatePrices(data: ScrapingResponse): Promise<void>;
  getLastFetchedAt(): Promise<number | undefined>;
}

export class MemStorage implements IStorage {
  private latestPrices: ScrapingResponse | undefined;
  private lastFetchedAt: number | undefined;

  constructor() {
    this.latestPrices = undefined;
    this.lastFetchedAt = undefined;
  }

  async getLatestPrices(): Promise<ScrapingResponse | undefined> {
    return this.latestPrices;
  }

  async updatePrices(data: ScrapingResponse): Promise<void> {
    this.latestPrices = data;
    this.lastFetchedAt = Date.now();
  }

  async getLastFetchedAt(): Promise<number | undefined> {
    return this.lastFetchedAt;
  }
}

export const storage = new MemStorage();
