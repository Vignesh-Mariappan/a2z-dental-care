/**
 * Pluggable submit adapter for the booking form (PROMPT.md › Booking).
 *
 *   NEXT_PUBLIC_FORM_PROVIDER = "whatsapp" (default) | "formspree" | "web3forms"
 *   NEXT_PUBLIC_FORM_ENDPOINT = Formspree form URL, or https://api.web3forms.com/submit
 *   NEXT_PUBLIC_FORM_ACCESS_KEY = Web3Forms public access key (web3forms only)
 *
 * Static export: NEXT_PUBLIC_* vars are inlined at build time, so they must be read as
 * literal `process.env.NEXT_PUBLIC_X` expressions (no dynamic lookups).
 * If a remote provider fails or is misconfigured, the adapter falls back to WhatsApp.
 */
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  composeBookingMessage,
  type BookingRequest,
} from "@/lib/whatsapp";

export type FormProvider = "whatsapp" | "formspree" | "web3forms";

export interface SubmitResult {
  /** "whatsapp": wa.me was opened (or the visible link must be used); "remote": delivered to the provider. */
  channel: "whatsapp" | "remote";
  whatsappUrl: string;
  mailtoUrl: string;
  /** true when a remote provider was configured but failed, so we fell back to WhatsApp. */
  fellBack: boolean;
}

export type BookingSubmitAdapter = (req: BookingRequest) => Promise<SubmitResult>;

const provider = (process.env.NEXT_PUBLIC_FORM_PROVIDER ?? "whatsapp") as FormProvider;
const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "";
const accessKey = process.env.NEXT_PUBLIC_FORM_ACCESS_KEY ?? "";

function urls(req: BookingRequest) {
  return {
    whatsappUrl: buildWhatsAppUrl(composeBookingMessage(req)),
    mailtoUrl: buildMailtoUrl(req),
  };
}

/** Default: open wa.me with the composed message. */
export const whatsappAdapter: BookingSubmitAdapter = async (req) => {
  const u = urls(req);
  // Popup blockers may refuse this; the success state always shows a visible link as well.
  window.open(u.whatsappUrl, "_blank", "noopener,noreferrer");
  return { channel: "whatsapp", fellBack: false, ...u };
};

function remoteAdapter(kind: "formspree" | "web3forms"): BookingSubmitAdapter {
  return async (req) => {
    const u = urls(req);
    if (!endpoint || (kind === "web3forms" && !accessKey)) return whatsappFallback(req);
    try {
      const payload: Record<string, string> = {
        name: req.name,
        phone: req.phone,
        email: req.email ?? "",
        treatment: req.treatment,
        date: req.date,
        time: req.slot,
        message: req.message ?? "",
        summary: composeBookingMessage(req),
      };
      if (kind === "web3forms") {
        payload.access_key = accessKey;
        payload.subject = `Appointment request: ${req.treatment}`;
      }
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return whatsappFallback(req);
      return { channel: "remote", fellBack: false, ...u };
    } catch {
      return whatsappFallback(req);
    }
  };
}

async function whatsappFallback(req: BookingRequest): Promise<SubmitResult> {
  const result = await whatsappAdapter(req);
  return { ...result, fellBack: true };
}

export function getBookingAdapter(): BookingSubmitAdapter {
  if (provider === "formspree" || provider === "web3forms") return remoteAdapter(provider);
  return whatsappAdapter;
}
