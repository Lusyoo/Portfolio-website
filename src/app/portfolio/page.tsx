import React from "react";
import { redirect } from "next/navigation";
import { getPortfolioData } from "@/lib/portfolio";
import { isValidSlimeId } from "@/lib/slimes";
import { PortfolioShell } from "@/components/PortfolioShell";

interface PortfolioPageProps {
  searchParams: Promise<{ mode?: string }>;
}

export default async function PortfolioPage({
  searchParams,
}: PortfolioPageProps) {
  const params = await searchParams;

  if (!isValidSlimeId(params.mode)) {
    redirect("/");
  }

  const data = getPortfolioData();

  return <PortfolioShell data={data} initialMode={params.mode} />;
}
