import Link from "next/link";
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP_NUMBER } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="ft">
      <div className="wrap">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo" src="/logo-dark.svg" alt="Greha" />
          <p className="ft-tag">Property and loans from one trusted desk.</p>
        </div>
        <div>
          <h4>Property</h4>
          <Link href="/buy">Buy a property</Link>
          <Link href="/rent">Rent a property</Link>
        </div>
        <div>
          <h4>Loans</h4>
          <Link href="/loans#home-loan">Home loan</Link>
          <Link href="/loans#balance-transfer">Balance transfer</Link>
          <Link href="/loans#loan-against-property">Loan against property</Link>
        </div>
        <div>
          <h4>Visit or call</h4>
          <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener">
            WhatsApp us
          </a>
          <span className="ft-addr">
            Delhi
            <br />
            Mon to Sat, 10 am to 7 pm
          </span>
        </div>
        <small>
          Greha helps you find and apply for loans. Approval, interest rate and terms are decided by the lender.
          Property details are shared by owners and checked by us before listing; please visit and verify before you
          decide.
        </small>
      </div>
    </footer>
  );
}
