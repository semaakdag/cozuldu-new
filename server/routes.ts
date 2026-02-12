import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import axios from "axios";
import * as cheerio from "cheerio";
import { type GoldPrice, type CurrencyPrice } from "@shared/schema";

const GOLD_URL = "https://canlialtinfiyatlari.com/";
const CURRENCY_URL = "https://canlialtinfiyatlari.com/doviz";

const goldTypeMap: Record<string, { color: string }> = {
  "ALTIN ONS": { color: "bg-yellow-700" },
  "HAS ALTIN": { color: "bg-orange-600" },
  "GRAM ALTIN": { color: "bg-orange-500" },
  "ATA ALTIN": { color: "bg-amber-500" },
  "CEYREK ESKI": { color: "bg-gray-500" },
  "TAM ESKI": { color: "bg-gray-700" },
  "ÇEYREK ALTIN": { color: "bg-gray-500" },
  "YARIM ALTIN": { color: "bg-gray-600" },
  "TAM ALTIN": { color: "bg-gray-700" },
  "CUMHURİYET": { color: "bg-yellow-800" },
  "22 AYAR ALTIN": { color: "bg-amber-600" },
  "18 AYAR ALTIN": { color: "bg-amber-700" },
  "14 AYAR ALTIN": { color: "bg-amber-800" },
  "GÜMÜŞ": { color: "bg-slate-400" },
};

const fallbackGoldColor = "bg-amber-500";
const selectedGoldIds = ["altin-ons", "gram-altin", "ata-altin", "ceyrek-eski", "tam-eski"] as const;

function normalizeLabel(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[()$\u20BA]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function normalizeChange(value?: string) {
  if (!value) return "0.00%";
  const cleaned = value.replace(/[()]/g, "").trim();
  if (!cleaned) return "0.00%";
  if (cleaned.startsWith("%")) return `${cleaned.slice(1)}%`;
  return cleaned.endsWith("%") ? cleaned : `${cleaned}%`;
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function mapGoldLabel(rawName: string) {
  const normalized = normalizeLabel(rawName);

  if (normalized === "ALTIN ONS") return "ALTIN ONS";
  if (normalized === "GRAM ALTIN") return "GRAM ALTIN";
  if (normalized === "ATA ALTIN" || normalized.startsWith("ATA ALTIN")) return "Ata Altın";
  if (normalized === "CEYREK ESKI") return "Çeyrek (Eski)";
  if (normalized === "TAM ESKI") return "Tam (Eski)";

  return null;
}

function normalizeGoldName(name: string) {
  return normalizeLabel(name);
}

function parsePriceValue(value: string) {
  const cleaned = value.replace(/[^0-9,.-]/g, "").replace(/,/g, ".");
  const numberValue = Number.parseFloat(cleaned);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function isZeroPrice(value: string) {
  return parsePriceValue(value) === 0;
}

function createGoldPrice(name: string, buyPrice: string, sellPrice: string, change = "0.00%") {
  const normalized = normalizeGoldName(name);
  return {
    id: normalized.toLowerCase().replace(/\s+/g, "-"),
    name,
    buyPrice,
    sellPrice,
    change,
    icon: "",
    color: normalizedGoldColors.get(normalized) ?? fallbackGoldColor,
  } satisfies GoldPrice;
}

const currencyTypeMap: Record<string, { color: string }> = {
  Dolar: { color: "bg-green-500" },
  Euro: { color: "bg-blue-500" },
  Pound: { color: "bg-indigo-500" },
  "İsviçre Frangı": { color: "bg-red-600" },
  Riyal: { color: "bg-green-600" },
  "Bulgar Levası": { color: "bg-green-700" },
  Manat: { color: "bg-blue-600" },
  "Dirhem (BAE)": { color: "bg-yellow-800" },
  "Avustralya Doları": { color: "bg-orange-700" },
  "Japon Yeni": { color: "bg-red-700" },
  "Kanada Doları": { color: "bg-red-800" },
  "Norveç Kronu": { color: "bg-blue-700" },
  "İsveç Kronu": { color: "bg-blue-800" },
  "Hong Kong Doları": { color: "bg-pink-600" },
  "Danimarka Kronu": { color: "bg-pink-700" },
  Ruble: { color: "bg-purple-600" },
  "Çin Yuanı": { color: "bg-red-900" },
  "Hindistan Rupisi": { color: "bg-orange-800" },
};

const normalizedGoldColors = new Map<string, string>(
  Object.entries(goldTypeMap).map(([name, { color }]) => [normalizeLabel(name), color]),
);

const normalizedCurrencyMap = new Map<string, { name: string; color: string }>(
  Object.entries(currencyTypeMap).map(([name, { color }]) => [normalizeLabel(name), { name, color }]),
);

async function scrapeGoldPrices(): Promise<GoldPrice[]> {
  try {
    return await fetchCanliAltinGoldPrices();
  } catch (error) {
    console.error("Error scraping gold prices:", error);
    return [];
  }
}

async function fetchCanliAltinGoldPrices(): Promise<GoldPrice[]> {
  try {
    const response = await axios.get(GOLD_URL, {
      params: { _ts: Date.now() },
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });

    const $ = cheerio.load(response.data);
    const targetTable = $("table.kc")
      .filter((_, table) => /ALTINLAR/i.test($(table).text()) && /GRAM ALTIN/i.test($(table).text()))
      .first();

    if (!targetTable.length) return [];

    const prices: GoldPrice[] = [];
    const seen = new Set<string>();

    targetTable.find("tr").each((_, row) => {
      const nameRaw = cleanText($(row).find(".cesit").text());
      if (!nameRaw) return;
      const mappedName = mapGoldLabel(nameRaw);
      if (!mappedName) return;

      const cells = $(row).find("td");
      const buyPrice = cleanText($(cells[1]).find(".fiyat").first().text());
      const sellPrice = cleanText($(cells[2]).find(".fiyat").first().text());
      const changeRaw = cleanText($(cells[2]).find("b").first().text());
      const price = createGoldPrice(mappedName, buyPrice, sellPrice, normalizeChange(changeRaw));

      if (isZeroPrice(price.buyPrice) || isZeroPrice(price.sellPrice)) return;
      if (seen.has(price.id)) return;
      seen.add(price.id);
      prices.push(price);
    });

    const order = new Map<string, number>(selectedGoldIds.map((id, index) => [id, index]));
    return prices
      .filter((price) => order.has(price.id))
      .sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
  } catch (error) {
    console.error("Canli altin cekilirken hata:", error);
    return [];
  }
}

async function scrapeCurrencyPrices(): Promise<CurrencyPrice[]> {
  try {
    return await fetchCanliAltinCurrencyPrices();
  } catch (error) {
    console.error("Doviz kurlari cekilirken hata:", error);
    return [];
  }
}

async function fetchCanliAltinCurrencyPrices(): Promise<CurrencyPrice[]> {
  try {
    const response = await axios.get(CURRENCY_URL, {
      params: { _ts: Date.now() },
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });

    const $ = cheerio.load(response.data);
    const table = $("table.altin-3").first();
    if (!table.length) return [];

    const currencyPrices: CurrencyPrice[] = [];
    const seen = new Set<string>();

    table.find("tr").each((_, row) => {
      const cells = $(row).find("td");
      if (cells.length < 4) return;

      const rawName = cleanText($(cells[0]).text());
      if (!rawName) return;

      const normalized = normalizeLabel(rawName);
      const entry = normalizedCurrencyMap.get(normalized);
      if (!entry) return;

      const buyPrice = cleanText($(cells[1]).text());
      const sellPrice = cleanText($(cells[2]).text());
      const changeRaw = cleanText($(cells[3]).find("b").first().text());

      const id = entry.name.toLowerCase().replace(/\s+/g, "-");
      if (seen.has(id)) return;

      const price: CurrencyPrice = {
        id,
        name: entry.name,
        buyPrice,
        sellPrice,
        change: normalizeChange(changeRaw),
        icon: "",
        color: entry.color,
      };

      if (isZeroPrice(price.buyPrice) || isZeroPrice(price.sellPrice)) return;
      seen.add(id);
      currencyPrices.push(price);
    });

    return currencyPrices;
  } catch (error) {
    console.error("Canli doviz kurlari cekilirken hata:", error);
    return [];
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/prices", async (_req, res) => {
    try {
      let prices = await storage.getLatestPrices();
      const lastFetchedAt = await storage.getLastFetchedAt();
      const isStale = !lastFetchedAt || Date.now() - lastFetchedAt > 10 * 1000;
      const shouldRefresh = process.env.NODE_ENV !== "production" || isStale;

      if (!prices || prices.goldPrices.length === 0 || shouldRefresh) {
        const [goldPrices, currencyPrices] = await Promise.all([scrapeGoldPrices(), scrapeCurrencyPrices()]);
        prices = {
          goldPrices,
          currencyPrices,
          lastUpdate: new Date().toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
        };
        await storage.updatePrices(prices);
      }

      res.set({
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
      });
      res.json(prices);
    } catch (error) {
      console.error("Error fetching prices:", error);
      res.status(500).json({ error: "Fiyat verilerini alırken bir hata oluştu." });
    }
  });

  // ✅ GET refresh
  app.get("/api/prices/refresh", async (_req, res) => {
    try {
      const [goldPrices, currencyPrices] = await Promise.all([scrapeGoldPrices(), scrapeCurrencyPrices()]);
      const prices = {
        goldPrices,
        currencyPrices,
        lastUpdate: new Date().toLocaleTimeString("tr-TR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
      await storage.updatePrices(prices);
      res.set({
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
      });
      res.json(prices);
    } catch (error) {
      console.error("Refresh failed:", error);
      res.status(500).json({ error: "Refresh failed", details: error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
