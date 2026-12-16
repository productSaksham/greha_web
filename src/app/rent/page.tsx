import type { Metadata } from "next";
import ListingPage from "@/components/ListingPage";

export const metadata: Metadata = {
  title: "Rent a property | Greha",
  description: "Flats, builder floors, houses and shops for rent, chosen and checked by Greha. Filter by BHK, locality and budget.",
  alternates: { canonical: "/rent" },
  openGraph: { title: "Rent a property | Greha", url: "/rent" },
};

export default function RentPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListingPage listing="rent" searchParams={searchParams} />;
}
