import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  composeBookingMessage,
  formatDateLabel,
  formatIndianPhone,
  normalizeIndianPhone,
  parsePhone,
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

test("normalizeIndianPhone accepts common Indian mobile formats", () => {
  for (const ok of [
    "9876543210",
    "98765 43210",
    " 98765 43210 ",
    "+91 98765 43210",
    "+91-98765-43210",
    "+919876543210",
    "919876543210",
    "91 98765 43210",
    "09876543210",
    "091 98765 43210",
    "0091 98765 43210",
    "+91 (0) 98765 43210",
    "98765-43210",
    "98765.43210",
    "(98765) 43210",
    "987 654 3210",
  ]) {
    assert.equal(normalizeIndianPhone(ok), "9876543210", ok);
  }
});

test("normalizeIndianPhone accepts landlines and any 10-digit number starting 2–9", () => {
  assert.equal(normalizeIndianPhone("044 2345 6789"), "4423456789");
  assert.equal(normalizeIndianPhone("044-23456789"), "4423456789");
  assert.equal(normalizeIndianPhone("(044) 2345 6789"), "4423456789");
  assert.equal(normalizeIndianPhone("+91 44 2345 6789"), "4423456789");
  assert.equal(normalizeIndianPhone("+91 (0)44 2345 6789"), "4423456789");
  assert.equal(normalizeIndianPhone("4423456789"), "4423456789");
  for (const first of ["2", "3", "4", "5", "6", "7", "8", "9"]) {
    const n = `${first}123456789`;
    assert.equal(normalizeIndianPhone(n), n, n);
  }
});

test("normalizeIndianPhone strips Unicode separators and digits", () => {
  const cases: Record<string, string> = {
    "98765\u00a043210": "NBSP",
    "98765\u202f43210": "narrow NBSP",
    "98765\u200943210": "thin space",
    "98765\u300043210": "ideographic space",
    "98765\t43210": "tab",
    "98765\u201043210": "hyphen",
    "98765\u201143210": "non-breaking hyphen",
    "98765\u201243210": "figure dash",
    "98765\u201343210": "en dash",
    "98765\u201443210": "em dash",
    "98765\u221243210": "minus sign",
    "98765\uff0d43210": "full-width hyphen",
    "\uff19\uff18\uff17\uff16\uff15\uff14\uff13\uff12\uff11\uff10": "full-width digits",
    "\uff0b\uff19\uff11 98765 43210": "full-width plus",
    "\u096f\u096e\u096d\u096c\u096b\u096a\u0969\u0968\u0967\u0966": "Devanagari digits",
    "\u0bef\u0bee\u0bed\u0bec\u0beb\u0bea\u0be9\u0be8\u0be7\u0be6": "Tamil digits",
  };
  for (const [input, label] of Object.entries(cases)) {
    assert.equal(normalizeIndianPhone(input), "9876543210", label);
  }
});

test("normalizeIndianPhone rejects invalid numbers", () => {
  for (const bad of [
    "",
    "   ",
    "12345",
    "1234567890",
    "0123456789",
    "+91 1234567890",
    "987654321",
    "98765432101",
    "9876543210 1",
    "abcdefghij",
    "98765abcde",
    "98765 4321O",
    "+1 9876543210",
    "+44 20 7946 0958",
    "98765+43210",
    "++919876543210",
    "+",
    "0",
    "00000000000",
    "+91",
    "91",
    "919876543",
  ]) {
    assert.equal(normalizeIndianPhone(bad), null, bad);
  }
});

test("formatIndianPhone", () => {
  assert.equal(formatIndianPhone("9876543210"), "+91 98765 43210");
  assert.equal(formatIndianPhone("4423456789"), "+91 44234 56789");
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

test("parsePhone: Indian numbers are formatted as +91 XXXXX XXXXX", () => {
  for (const [input, display] of [
    ["98765 43210", "+91 98765 43210"],
    ["098765 43210", "+91 98765 43210"],
    ["+91 98765 43210", "+91 98765 43210"],
    ["919876543210", "+91 98765 43210"],
    ["0091 98765 43210", "+91 98765 43210"],
    ["044 2345 6789", "+91 44234 56789"],
  ]) {
    assert.deepEqual(parsePhone(input), { display, international: false }, input);
  }
});

test("parsePhone: international numbers with + or 00 keep the visitor's grouping", () => {
  for (const [input, display] of [
    ["+971 50 123 4567", "+971 50 123 4567"],
    ["00971 50 123 4567", "+971 50 123 4567"],
    ["00 971 50 123 4567", "+971 50 123 4567"],
    ["+966 55 123 4567", "+966 55 123 4567"],
    ["+44 7700 900123", "+44 7700 900123"],
    ["+44 (0)7700 900123", "+44 7700 900123"],
    ["+1 415 555 2671", "+1 415 555 2671"],
    ["+1 (415) 555-2671", "+1 415 555 2671"],
    ["+65 9123 4567", "+65 9123 4567"],
    ["+61 412 345 678", "+61 412 345 678"],
    ["+971\u00a050\u2013123\u20134567", "+971 50 123 4567"],
    ["＋９７１５０１２３４５６７", "+971501234567"],
  ]) {
    assert.deepEqual(parsePhone(input), { display, international: true }, input);
  }
});

test("parsePhone: foreign local numbers without a country code", () => {
  // Indistinguishable from Indian numbers: accepted as +91 and read back so the visitor can fix it.
  assert.equal(parsePhone("415 555 2671")?.display, "+91 41555 52671");
  assert.equal(parsePhone("07700 900123")?.display, "+91 77009 00123");
  // 10 digits starting with 0 can't be Indian: rejected (the error tells them to add the code).
  assert.equal(parsePhone("050 123 4567"), null);
  assert.equal(parsePhone("0412 345 678"), null);
});

test("parsePhone rejects invalid numbers", () => {
  for (const input of [
    "",
    "12345 67890",
    "+91 12345 67890",
    "+91 98765",
    "+971 5",
    "+1 234 567 8901 23456",
    "+0 1234 5678",
    "+971 50 abc 4567",
    "++971 50 123 4567",
    "971+50 123 4567",
    "000971 50 123 4567",
  ]) {
    assert.equal(parsePhone(input), null, input);
  }
});
