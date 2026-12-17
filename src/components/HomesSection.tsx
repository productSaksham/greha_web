import Link from "next/link";
import { ArrowIcon } from "./Icons";
import PropertyCard from "./PropertyCard";
import type { Property } from "@/lib/properties";

function Row({ id, title, text, href, list }: { id: string; title: string; text: string; href: string; list: Property[] }) {
  if (!list.length) return null;
  return (
    <section className="sec" id={id}>
      <div className="wrap">
        <div className="sh">
          <h2>{title}</h2>
          <p className="sh-p">{text}</p>
          <Link className="link" href={href}>
            See all <ArrowIcon />
          </Link>
        </div>
        <div className="grid">
          {list.slice(0, 3).map((p) => (
            <PropertyCard key={p.slug} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomesSection({ sale, rent }: { sale: Property[]; rent: Property[] }) {
  return (
    <>
      <Row id="homes" title="Homes for sale, made to be yours" text="Each one visited and checked by us before it is listed." href="/buy" list={sale} />
      <Row id="rentals" title="Homes for rent, made for living" text="Rentals we have seen ourselves, with the details checked." href="/rent" list={rent} />
    </>
  );
}
