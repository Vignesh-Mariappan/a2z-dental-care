/**
 * STUB (owner: sections-b). Root is <footer>. NAP exactly from `clinic`, white logo,
 * hours, services, socials (incl. Practo + Google when set), © current year, outlined wordmark.
 */
import { clinic, footer, hours } from "@/content/site";

export default function Footer() {
  return (
    <footer className="dark bg-background text-foreground">
      <div className="container-site section-y">
        <p className="font-display font-bold">{clinic.name}</p>
        <p>{clinic.tagline}</p>
        <address className="mt-4 not-italic">
          {clinic.address.full}
          <br />
          <a href={clinic.phone.tel}>{clinic.phone.display}</a>
          <br />
          <a href={clinic.email.mailto}>{clinic.email.address}</a>
        </address>
        <p className="mt-4">{hours.display}</p>
        <p className="mt-8 text-sm">
          © {new Date().getFullYear()} {footer.copyrightName}
        </p>
      </div>
    </footer>
  );
}
