import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LoanButton from "@/components/LoanButton";
import MobileBar from "@/components/MobileBar";
import PropertyGallery from "@/components/PropertyGallery";
import EnquiryCard from "@/components/EnquiryCard";
import { EnquiryProvider } from "@/components/EnquiryModal";
import { AreaIcon, BathIcon, BedIcon, CarIcon, LayersIcon, SofaIcon, TickIcon } from "@/components/Icons";
import { floorText, inr, priceText } from "@/lib/format";
import { getProperties, getProperty, localitiesOf, titleOf, type Property } from "@/lib/properties";
import { CITY } from "@/lib/site";

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

const whereOf = (p: Property) => [p.locality, p.society].filter(Boolean).join(", ");
const headingOf = (p: Property) => `${titleOf(p)} for ${p.listing === "sale" ? "sale" : "rent"}`;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProperty((await params).slug);
  if (!p) return { title: "This property is not available | Greha", robots: { index: false } };
  const title = `${headingOf(p)} in ${p.locality} | Greha`;
  const description = (p.about ?? "").replace(/\s+/g, " ").slice(0, 155) ||
    `${titleOf(p)} for ${p.listing === "sale" ? "sale" : "rent"} in ${whereOf(p)}, ${CITY}. ${priceText(p.price, p.listing)}${p.area ? `, ${p.area} ${p.areaUnit}` : ""}.`;
  const images = p.photos[0] ? [{ url: p.photos[0].url, alt: `${titleOf(p)} in ${p.locality}` }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: { title, description, url: `/p/${p.slug}`, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
  };
}

const Tile = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="tile">{icon}<span>{text}</span></div>
);
const Kv = ({ k, v }: { k: string; v: string | number | null }) =>
  v === null || v === "" ? null : (
    <div className="kv"><span className="k">{k}</span><span className="v">{v}</span></div>
  );

export default async function PropertyPage({ params }: Params) {
  const slug = (await params).slug;
  const p = await getProperty(slug);
  if (!p) notFound();
  // The localities the enquiry form offers: the ones we have homes in, and always this property's own
  const localities = [...new Set([p.locality, ...localitiesOf(await getProperties())].filter(Boolean))];

  const sale = p.listing === "sale";
  const title = titleOf(p);
  const price = priceText(p.price, p.listing);
  const perSqft = sale && p.area && /sq\s*ft/i.test(p.areaUnit) ? Math.round(p.price / p.area) : 0;
  const floor = floorText(p.floor);
  const available = p.availability ?? (p.availableFrom ? "Available from " + new Date(p.availableFrom).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null);
  const wa = `Hi, I am interested in the ${title} in ${p.locality} (${price}). Please share more details.`;

  const facts: [React.ReactNode, string][] = [];
  if (p.bhk && p.bhk > 0) facts.push([<BedIcon key="b" />, `${p.bhk} BHK`]);
  if (p.bathrooms) facts.push([<BathIcon key="t" />, `${p.bathrooms} ${p.bathrooms > 1 ? "bathrooms" : "bathroom"}`]);
  if (p.area) facts.push([<AreaIcon key="a" />, `${p.area} ${p.areaUnit}`]);
  if (floor) facts.push([<LayersIcon key="f" />, floor]);
  if (p.furnishing) facts.push([<SofaIcon key="s" />, p.furnishing]);
  if (p.parking !== null) facts.push([<CarIcon key="c" />, p.parking > 0 ? `${p.parking} ${p.parking > 1 ? "cars" : "car"}` : "No parking"]);

  const details = [
    ["Type", p.type], ["Facing", p.facing], ["Age of property", p.age], ["Floor", floor],
    ["Total floors", p.totalFloors], [sale ? "Possession" : "Availability", available],
  ] as [string, string | number | null][];
  const hasDetails = details.some(([, v]) => v !== null && v !== "");
  const hasLocation = p.locality || p.society || p.landmark;

  return (
    <EnquiryProvider property={p} localities={localities}>
    <div className="inner-page">
      <div className="wrap">
        <nav className="crumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>›<Link href={sale ? "/buy" : "/rent"}>{sale ? "Buy" : "Rent"}</Link>›<span>{title}, {p.locality}</span>
        </nav>
        <div className="pdv">
          <div className="gwrap">
            <div className="stick">
              {p.photos.length > 0 && <PropertyGallery photos={p.photos} title={title} subtitle={p.locality} />}
              <div id="vform" className="vform"><EnquiryCard whatsappText={wa} /></div>
            </div>
          </div>
          <div className="pdmain">
            <h1>{headingOf(p)}</h1>
            <p className="pdsub">{whereOf(p)}, {CITY}</p>
            <div className="pdprice">
              <b>{price}</b>
              {perSqft > 0 && <span>{inr(perSqft)} per sq ft</span>}
              {p.negotiable && <span className="tag">Negotiable</span>}
              {p.deposit ? <span>Deposit {inr(p.deposit)}</span> : null}
            </div>
            {facts.length > 0 && (
              <div className="blk first"><h2>At a glance</h2><div className="tiles">{facts.map(([i, t]) => <Tile key={t} icon={i} text={t} />)}</div></div>
            )}
            {p.about && <div className="blk"><h2>About this property</h2><p className="about">{p.about}</p></div>}
            {hasDetails && (
              <div className="blk"><h2>Details</h2><div className="tiles">{details.map(([k, v]) => <Kv key={k} k={k} v={v} />)}</div></div>
            )}
            {hasLocation && (
              <div className="blk"><h2>Location</h2><div className="tiles"><Kv k="Locality" v={p.locality} /><Kv k="Society, building or street" v={p.society} /><Kv k="Landmark" v={p.landmark} /></div></div>
            )}
            {p.amenities.length > 0 && (
              <div className="blk"><h2>Amenities</h2><div className="chips">{p.amenities.map((a) => <span className="chip" key={a}><TickIcon />{a}</span>)}</div></div>
            )}
            {sale && (
              <div className="blk">
                <h2>Need a loan for this?</h2>
                <div className="card loancard">
                  <div><h3>Home loan for this property</h3><p className="s">Tell us what you need and we call you back.</p></div>
                  <LoanButton type="Home loan" amount={Math.max(5, Math.round((p.price * 0.8) / 1e5 / 5) * 5)} className="btn pri">Get a call back</LoanButton>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <MobileBar price={price} label={sale ? "For sale" : "For rent"} whatsappText={wa} />
    </div>
    </EnquiryProvider>
  );
}
