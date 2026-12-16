import Link from "next/link";
import HeroHeading from "@/components/HeroHeading";
import { ArrowIcon } from "@/components/Icons";
import HomesSection from "@/components/HomesSection";
import LenderPartners from "@/components/LenderPartners";
import LoanButton from "@/components/LoanButton";
import EmiCalculator from "@/components/EmiCalculator";
import { LOAN_TYPES } from "@/lib/loans";
import { getProperties, localitiesOf } from "@/lib/properties";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Greha: Property and home loans, under one roof" },
  description: "Buy, rent and finance your home. Curated properties for sale and rent, and home loans, from one trusted desk.",
  alternates: { canonical: "/" },
  openGraph: { title: "Greha: Property and home loans, under one roof", description: "Buy, rent and finance your home.", images: ["/hero.jpg"], url: "/" },
  twitter: { images: ["/hero.jpg"] },
};

// Refresh the data from the database at most once a minute.
export const revalidate = 60;

export default async function Home() {
  const all = await getProperties();
  const sale = all.filter((p) => p.listing === "sale");
  const rent = all.filter((p) => p.listing === "rent");

  return (
    <div className="home-page">
      <section className="hero">
        <div className="heroin">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="bg" src="/hero.jpg" alt="" aria-hidden="true" />
          <div className="hcopy">
            <HeroHeading>Property and home loans, under one roof.</HeroHeading>
            <p>Buy, rent and finance your home</p>
          </div>
          <div className="entry">
            <Link className="ecard" href="/buy">
              <div>
                <h3>Property</h3>
                <p>Buy or rent a home we have chosen.</p>
              </div>
              <span className="earr"><ArrowIcon /></span>
            </Link>
            <Link className="ecard" href="/loans">
              <div>
                <h3>Loans</h3>
                <p>Home loan, balance transfer or loan against property.</p>
              </div>
              <span className="earr"><ArrowIcon /></span>
            </Link>
          </div>
        </div>
      </section>

      <HomesSection sale={sale} rent={rent} localities={localitiesOf(all)} />

      <section className="sec" id="loans">
        <div className="wrap">
          <div className="lsplit2">
            <div>
              <h2 className="loans-h">Home loans, made simple.</h2>
              <p className="loans-p">Tell us what you need and we call you back. We help you pick the right lender and apply, step by step.</p>
              <div className="lrows">
                {LOAN_TYPES.map((t) => (
                  <LoanButton key={t.id} type={t.title} className="lrow">
                    <div>
                      <h3>{t.title}</h3>
                      <p>{t.short}</p>
                    </div>
                    <span className="earr"><ArrowIcon /></span>
                  </LoanButton>
                ))}
              </div>
            </div>
            <EmiCalculator />
          </div>
        </div>
      </section>

      <LenderPartners />

      <section className="sec">
        <div className="wrap">
          <div className="sh"><h2>FAQs</h2></div>
          <div className="faq">
            <details><summary>What can I do on Greha?</summary><p>Buy or rent a property from our selection, and apply for a home loan, balance transfer or loan against property.</p></details>
            <details><summary>Do you list every property?</summary><p>No. We choose and list each property ourselves, after visiting it, checking the details and taking the photos.</p></details>
            <details><summary>Are the listings checked?</summary><p>We check details with the owner before listing. Please still visit and verify the property and its papers before you decide.</p></details>
            <details><summary>How do I see a property?</summary><p>Open the property and tap Enquire. Tell us what you are looking for and we call you within one working day to arrange a visit.</p></details>
            <details><summary>Do I pay anything to enquire or to apply?</summary><p>No. Sending an enquiry or asking for a loan call back is free.</p></details>
            <details><summary>Who decides my loan?</summary><p>The lender decides approval, interest rate and terms. We help you choose the right lender and apply.</p></details>
            <details><summary>Which banks and lenders can you help with?</summary><p>Through our loan partner network we can help you apply to many banks and housing finance companies. We suggest the one that suits your profile.</p></details>
            <details><summary>What is a balance transfer?</summary><p>It means moving your existing home loan to another lender, usually to get a lower interest rate or better terms.</p></details>
            <details><summary>What is a loan against property?</summary><p>It is a loan where you keep your property as security to raise money, for example for business, education or a wedding.</p></details>
            <details><summary>What documents will I need for a loan?</summary><p>Usually ID and address proof, income proof such as salary slips or returns, bank statements and the property papers. We tell you the exact list when we call.</p></details>
            <details><summary>Is the EMI on the calculator exact?</summary><p>No. It is only an estimate. Your actual rate, EMI and approval depend on the lender.</p></details>
            <details><summary>Will you share my number with the owner?</summary><p>No. We keep your details with us and use them only to call you about your enquiry.</p></details>
          </div>
        </div>
      </section>
    </div>
  );
}
