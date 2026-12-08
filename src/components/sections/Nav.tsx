/**
 * STUB (owner: sections-a). Root is <header> with a <nav aria-label="Main">.
 * Sticky, transparent → frosted on scroll, hide on scroll-down, layoutId active pill,
 * full-screen mobile Sheet, persistent Book Appointment CTA.
 */
import { clinic, nav } from "@/content/site";
import { Logo } from "@/components/brand/Logo";

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Main"
        className="container-site flex h-[4.5rem] items-center justify-between gap-4"
      >
        <a href="#home" aria-label={`${clinic.name}, back to top`}>
          <Logo variant="horizontal" title="" />
        </a>
        <ul className="hidden gap-6 md:flex">
          {nav.links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
        <a href={nav.cta.href}>{nav.cta.label}</a>
      </nav>
    </header>
  );
}
