import Image from "next/image";
import Link from "next/link";
import { floorText, inr, priceText } from "@/lib/format";
import { titleOf, type Property } from "@/lib/properties";

export default function PropertyCard({ p }: { p: Property }) {
  const cover = p.photos[0];
  const perSqft = p.listing === "sale" && p.area && /sq\s*ft/i.test(p.areaUnit) ? Math.round(p.price / p.area) : 0;
  const where = [p.locality, p.society].filter(Boolean).join(", ");
  const facts = [p.area ? `${p.area} ${p.areaUnit}` : "", floorText(p.floor)].filter(Boolean).join(" · ");
  const alt = cover ? `${titleOf(p)} in ${p.locality}${cover.label ? ", " + cover.label : ""}` : "";

  return (
    <Link className="pc" href={`/p/${p.slug}`}>
      <div className="pcimg">
        {cover && (
          <Image
            src={cover.url}
            alt={alt}
            fill
            sizes="(max-width: 760px) 100vw, (max-width: 1000px) 50vw, 400px"
          />
        )}
        <span className="pctag">{p.listing === "sale" ? "For sale" : "For rent"}</span>
      </div>
      <div className="pcb">
        <div className="pcp">
          {priceText(p.price, p.listing)}
          {perSqft > 0 && <small>{inr(perSqft)} per sq ft</small>}
        </div>
        <div className="pct">{titleOf(p)}</div>
        <div className="pcl">{[where, facts].filter(Boolean).join(" · ")}</div>
      </div>
    </Link>
  );
}
