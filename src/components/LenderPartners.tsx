// A strip of lenders we can help you apply to, through our loan partner network.
const LENDERS = [
  { name: "State Bank of India", logo: "sbi" },
  { name: "HDFC Bank", logo: "hdfc" },
  { name: "ICICI Bank", logo: "icici" },
  { name: "Axis Bank", logo: "axis" },
  { name: "Punjab National Bank", logo: "pnb" },
  { name: "Bajaj Finserv", logo: "bajaj" },
  { name: "IDFC First Bank", logo: "idfc" },
  { name: "IndusInd Bank", logo: "indusind" },
];

export default function LenderPartners() {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="lp">
          <h2>Banks and lenders we work with</h2>
          <ul className="lp-strip">
            {LENDERS.map((l) => (
              <li key={l.logo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/lenders/${l.logo}.svg`} alt={l.name} loading="lazy" />
              </li>
            ))}
          </ul>
          <p className="lp-more">and 70+ more banks and NBFCs</p>
        </div>
      </div>
    </section>
  );
}
