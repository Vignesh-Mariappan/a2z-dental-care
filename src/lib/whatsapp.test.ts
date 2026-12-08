import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  composeBookingMessage,
  formatDateLabel,
  formatIndianPhone,
  normalizeIndianPhone,
  type BookingRequest,
} from "./whatsapp";
import { clinic, floatingActions, hero } from "@/content/site";

const req: BookingRequest = {
  name: " Asha ",
  phone: "+91 98765 43210",
  email: "asha@example.com",
  treatment: "Dental Implants",
  date: "2026-12-09",
  slot: "Morning (10:00 AM – 1:30 PM)",
  message: "Pain in lower left tooth & swelling",
};

test("formatDateLabel is timezone-safe", () => {
  assert.equal(formatDateLabel("2026-12-09"), "Wed, 9 Dec 2026");
  assert.equal(formatDateLabel("nope"), "nope");
});

test("composeBookingMessage includes every field", () => {
  const text = composeBookingMessage(req);
  assert.match(text, /^Hello A2Z Dental Care/);
  assert.match(text, /Name: Asha\n/);
  assert.match(text, /Phone: \+91 98765 43210/);
  assert.match(text, /Email: asha@example.com/);
  assert.match(text, /Treatment: Dental Implants/);
  assert.match(text, /Preferred date: Wed, 9 Dec 2026/);
  assert.match(text, /Preferred time: Morning/);
  assert.match(text, /Message: Pain in lower left tooth & swelling/);
});

test("optional fields are omitted when empty", () => {
  const text = composeBookingMessage({ ...req, email: "", message: "  " });
  assert.doesNotMatch(text, /Email:/);
  assert.doesNotMatch(text, /Message:/);
});

test("buildWhatsAppUrl targets the clinic number and encodes text", () => {
  const url = buildWhatsAppUrl("a b\n&c");
  assert.equal(url, "https://wa.me/918939596662?text=a%20b%0A%26c");
});

test("buildMailtoUrl targets the clinic email with encoded body", () => {
  const url = buildMailtoUrl(req);
  assert.ok(url.startsWith("mailto:a2zdentalcaree@gmail.com?subject="));
  const body = decodeURIComponent(url.split("&body=")[1]);
  assert.equal(body, composeBookingMessage(req));
});

test("normalizeIndianPhone accepts common Indian formats", () => {
  for (const ok of [
    "9876543210",
    "98765 43210",
    "+91 98765 43210",
    "+919876543210",
    "919876543210",
    "09876543210",
    "98765-43210",
    "(98765) 43210",
  ]) {
    assert.equal(normalizeIndianPhone(ok), "9876543210", ok);
  }
});

test("normalizeIndianPhone rejects invalid numbers", () => {
  for (const bad of [
    "",
    "12345",
    "5876543210",
    "987654321",
    "98765432101",
    "abcdefghij",
    "+1 9876543210",
  ]) {
    assert.equal(normalizeIndianPhone(bad), null, bad);
  }
});

test("formatIndianPhone", () => {
  assert.equal(formatIndianPhone("9876543210"), "+91 98765 43210");
});

test("every generic WhatsApp CTA opens the chat with the prefilled greeting", () => {
  const expected = buildWhatsAppUrl(clinic.whatsapp.prefill);
  assert.equal(
    clinic.whatsapp.prefill,
    "Thanks for choosing A2Z Dental Care, how we can assist you?",
  );
  for (const href of [clinic.whatsapp.url, hero.secondaryCta.href, floatingActions.whatsapp.href]) {
    assert.equal(href, expected);
    assert.equal(new URL(href).searchParams.get("text"), clinic.whatsapp.prefill);
  }
});
