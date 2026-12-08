/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 */
import { contact } from "@/content/site";
import { clinic } from "@/content/site";

export default function Contact() {
  return (
    <section
      id={contact.id}
      aria-labelledby={`${contact.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${contact.id}-heading`} className="text-h2 font-bold">
        {contact.heading}
      </h2>
      <address className="mt-4 not-italic">
        {clinic.address.full}
        <br />
        <a href={clinic.phone.tel}>{clinic.phone.display}</a>
      </address>
    </section>
  );
}
