import Link from "next/link";
import FilterBar from "./FilterBar";
import PropertyCard from "./PropertyCard";
import { BHK_OPTIONS, BUDGETS, applyFilters, parseFilters, type Listing } from "@/lib/filters";
import { getProperties, localitiesOf } from "@/lib/properties";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function ListingPage({ listing, searchParams }: { listing: Listing; searchParams: SP }) {
  const sp = await searchParams;
  const basePath = listing === "sale" ? "/buy" : "/rent";
  const all = (await getProperties()).filter((p) => p.listing === listing);
  const f = parseFilters(sp, listing);
  const list = applyFilters(all, f);
  const localities = localitiesOf(all).sort((a, b) => a.localeCompare(b));
  if (f.loc && !localities.includes(f.loc)) localities.push(f.loc);
  const key = JSON.stringify(f);

  return (
    <div className="inner-page">
      <div className="wrap">
        <div className="ptitle">
          <h1>Properties for {listing === "sale" ? "sale" : "rent"}</h1>
          <p>Homes, floors, houses and shops we have chosen for you to {listing === "sale" ? "buy" : "rent"}.</p>
        </div>
        <FilterBar key={key} basePath={basePath} filters={f} localities={localities} budgets={BUDGETS[listing]} bhkOptions={BHK_OPTIONS} />
        <div className="count">{list.length} {list.length === 1 ? "property" : "properties"}</div>
        {list.length ? (
          <div className="grid">{list.map((p) => <PropertyCard key={p.slug} p={p} />)}</div>
        ) : (
          <div className="empty">
            <h2>Nothing matches yet</h2>
            <p>Try a different locality or budget, or call us and we will look for you.</p>
            <Link className="btn dark" href={`${basePath}?cat=${f.cat}`}>Clear filters</Link>
          </div>
        )}
      </div>
    </div>
  );
}
