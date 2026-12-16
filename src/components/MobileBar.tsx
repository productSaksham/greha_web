"use client";

import { WhatsAppIcon } from "./Icons";
import { EnquireButton } from "./EnquiryModal";
import { WHATSAPP_NUMBER } from "@/lib/site";

export default function MobileBar({ price, label, whatsappText }: { price: string; label: string; whatsappText: string }) {
  return (
    <div className="mbar">
      <div><b>{price}</b><span>{label}</span></div>
      <div style={{ display: "flex", gap: 8 }}>
        <a className="btn line wa" style={{ width: 46, padding: 0 }} href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener" aria-label="WhatsApp"><WhatsAppIcon /></a>
        <EnquireButton className="btn pri">Enquire</EnquireButton>
      </div>
    </div>
  );
}
