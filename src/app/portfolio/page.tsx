import { redirect } from "next/navigation";
import { isValidSlimeId } from "@/lib/slimes";

const MODE_ANCHOR = {
  recruiter: "#pip",
  engineer: "#hex",
  client: "#sol",
  curious: "#moss",
} as const;

interface PortfolioPageProps {
  searchParams: Promise<{ mode?: string }>;
}

export default async function PortfolioPage({
  searchParams,
}: PortfolioPageProps) {
  const params = await searchParams;
  if (isValidSlimeId(params.mode)) {
    redirect(`/${MODE_ANCHOR[params.mode]}`);
  }
  redirect("/");
}
