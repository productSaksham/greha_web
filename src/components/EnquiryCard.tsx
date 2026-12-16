import { PhoneIcon, WhatsAppIcon } from "./Icons";
import { EnquireButton } from "./EnquiryModal";
import { PHONE_TEL, WHATSAPP_NUMBER } from "@/lib/site";

export default function EnquiryCard({ whatsappText }: { whatsappText: string }) {
  return (
    <div className="card" id="enq">
      <h3>Interested in this home?</h3>
      <p className="s">Send us an enquiry and we will call you to arrange a visit.</p>
      <EnquireButton className="btn pri lg block">Send an enquiry</EnquireButton>
      <div className="contactrow">
        <a className="btn line block wa" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener"><WhatsAppIcon />WhatsApp</a>
        <a className="btn line block" href={`tel:${PHONE_TEL}`}><PhoneIcon />Call</a>
      </div>
    </div>
  );
}
