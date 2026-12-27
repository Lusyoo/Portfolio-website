import React from "react";
import { redirect } from "next/navigation";
import { isValidSlimeId } from "@/lib/slimes";
import { VisitorPicker } from "@/components/VisitorPicker";

interface HomePageProps {
  searchParams: Promise<{ mode?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;

  if (isValidSlimeId(params.mode)) {
    redirect(`/portfolio?mode=${params.mode}`);
  }

  return <VisitorPicker />;
}
