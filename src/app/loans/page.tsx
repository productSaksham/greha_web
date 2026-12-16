import type { Metadata } from "next";
import EmiCalculator from "@/components/EmiCalculator";
import LoanButton from "@/components/LoanButton";
import LenderPartners from "@/components/LenderPartners";
import { LOAN_TYPES } from "@/lib/loans";

export const metadata: Metadata = {
  title: "Home loans, balance transfer and loan against property | Greha",
  description: "Get a call back for a home loan, balance transfer or loan against property, and estimate your EMI. We help you choose a lender and apply.",
  alternates: { canonical: "/loans" },
  openGraph: { title: "Loans | Greha", url: "/loans", images: ["/hero.jpg"] },
  twitter: { images: ["/hero.jpg"] },
};

export default function LoansPage() {
  return (
    <div className="inner-page">
      <div className="wrap">
        <div className="ptitle">
          <h1>Loans</h1>
          <p>Home loan, balance transfer and loan against property. Tell us what you need and we call you back.</p>
        </div>
        <div className="loans3">
          {LOAN_TYPES.map((t) => (
            <div className="lc" id={t.id} key={t.id}>
              <h3>{t.title}</h3>
              <strong className="lc-s">{t.short}</strong>
              <p>{t.desc}</p>
              <LoanButton type={t.title} className="btn line block">Get a call back</LoanButton>
            </div>
          ))}
        </div>
        <div className="lsplit2">
          <div>
            <h2 className="emi-h">How much will it cost you each month?</h2>
            <p className="emi-p">Move the sliders to see a rough EMI. When you are ready, we call you back and find the lender that fits.</p>
          </div>
          <EmiCalculator />
        </div>
        <LenderPartners />
        <p className="disclaimer">Greha helps you choose a lender and apply. Approval, interest rate and terms are decided by the lender. The EMI shown is only an estimate.</p>
      </div>
    </div>
  );
}
