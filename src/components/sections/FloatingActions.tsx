/**
 * STUB (owner: sections-b). Floating WhatsApp + Call: mobile bottom bar, desktop pill,
 * appearing after the hero. Not a <section> (no heading).
 */
import { floatingActions } from "@/content/site";

export default function FloatingActions() {
  return (
    <div className="sr-only" aria-label="Quick contact" role="group">
      <a href={floatingActions.whatsapp.href} target="_blank" rel="noopener noreferrer">
        {floatingActions.whatsapp.label}
      </a>
      <a href={floatingActions.call.href}>{floatingActions.call.label}</a>
    </div>
  );
}
