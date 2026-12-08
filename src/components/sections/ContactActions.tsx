"use client";
/** Copy-address button with visible + announced confirmation. */
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { clinic, contact } from "@/content/site";
import { Button } from "@/components/ui/button";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for non-secure contexts / older browsers.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export default function CopyAddressButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <Button
        type="button"
        variant="glass"
        onClick={async () => {
          if (await copyText(clinic.address.full)) {
            setCopied(true);
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setCopied(false), 2500);
          }
        }}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? contact.actions.copied : contact.actions.copyAddress}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? contact.actions.copied : ""}
      </span>
    </>
  );
}
