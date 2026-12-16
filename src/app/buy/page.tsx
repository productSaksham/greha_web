import type { Metadata } from "next";
import ListingPage from "@/components/ListingPage";

export const metadata: Metadata = {
  title: "Buy a property | Greha",
  description: "Flats, builder floors, houses and shops for sale, chosen and checked by Greha. Filter by BHK, locality and budget.",
  alternates: { canonical: "/buy" },
  openGraph: { title: "Buy a property | Greha", url: "/buy" },
};

export default function BuyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListingPage listing="sale" searchParams={searchParams} />;
}
