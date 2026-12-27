import fs from "node:fs";
import path from "node:path";
import type { PortfolioData } from "@/types/portfolio";

let cachedPortfolio: PortfolioData | null = null;

export function getPortfolioData(): PortfolioData {
  if (process.env.NODE_ENV === "production" && cachedPortfolio) {
    return cachedPortfolio;
  }
  const filePath = path.join(process.cwd(), "content", "portfolio.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  cachedPortfolio = JSON.parse(raw) as PortfolioData;
  return cachedPortfolio;
}
