import React from "react";
import { getPortfolioData } from "@/lib/portfolio";
import { UnifiedPortfolio } from "@/components/UnifiedPortfolio";

export default function HomePage() {
  const data = getPortfolioData();

  return <UnifiedPortfolio data={data} />;
}
