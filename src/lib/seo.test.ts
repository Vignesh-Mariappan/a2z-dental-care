/**
 * Tests for the JSON-LD + metadata builders. `npm test` runs node:test with native TS type
 * stripping and scripts/test-resolve.mjs (maps the "@/" alias).
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as site from "@/content/site";
import * as seo from "@/lib/seo";

type Node = Record<string, unknown>;

const [doc] = seo.buildJsonLd();
const serialized = seo.serializeJsonLd(doc);
const graph = (doc["@graph"] as Node[]) ?? [];

function nodesOfType(type: string): Node[] {
  return graph.filter((node) => {
    const t = node["@type"];
    return Array.isArray(t) ? t.includes(type) : t === type;
  });
}

/** Walks every value in the JSON-LD tree. */
function walk(value: unknown, visit: (node: Node) => void): void {
  if (Array.isArray(value)) value.forEach((v) => walk(v, visit));
  else if (value && typeof value === "object") {
    visit(value as Node);
    Object.values(value).forEach((v) => walk(v, visit));
  }
}

test("JSON-LD is one valid JSON @graph document", () => {
  assert.equal(seo.buildJsonLd().length, 1);
  const parsed = JSON.parse(serialized);
  assert.equal(parsed["@context"], "https://schema.org");
  assert.ok(Array.isArray(parsed["@graph"]) && parsed["@graph"].length > 0);
  assert.ok(!serialized.includes("<"), "`<` must be escaped as \\u003c");
});

test("no AggregateRating / Review markup anywhere", () => {
  assert.ok(!/AggregateRating|"Review"|aggregateRating|"review"|ratingValue/.test(serialized));
  walk(doc, (node) => {
    const t = node["@type"];
    const types = Array.isArray(t) ? t : [t];
    assert.ok(!types.includes("AggregateRating") && !types.includes("Review"));
  });
});

test("no null / undefined values leak into the JSON-LD", () => {
  walk(doc, (node) => {
    for (const [key, value] of Object.entries(node)) {
      assert.ok(value !== null && value !== undefined, `property ${key} is ${value}`);
    }
  });
});

test("Dentist NAP matches site.ts exactly", () => {
  const [dentist] = nodesOfType("Dentist");
  assert.ok(dentist, "Dentist node exists");
  assert.equal(dentist.name, site.clinic.name);
  assert.equal(dentist.telephone, site.clinic.phone.display);
  assert.equal(dentist.email, site.clinic.email.address);
  const address = dentist.address as Node;
  assert.deepEqual(address, {
    "@type": "PostalAddress",
    streetAddress: "#199, Velachery Main Road, Opp. Reliance Trends",
    addressLocality: "Pallikaranai",
    addressRegion: "Tamil Nadu",
    postalCode: "600100",
    addressCountry: "IN",
  });
  assert.equal(address.streetAddress, site.clinic.address.streetAddress);
  // Every address part appears in the canonical full NAP string.
  for (const part of ["#199, Velachery Main Road", "Opp. Reliance Trends", "Pallikaranai"]) {
    assert.ok(site.clinic.address.full.includes(part));
  }
  assert.ok(site.clinic.address.full.includes(site.clinic.address.postalCode));
});

test("Dentist has the PROMPT.md fields and omits unknown facts", () => {
  const [dentist] = nodesOfType("Dentist");
  assert.equal(dentist.priceRange, "₹");
  assert.equal(dentist.currenciesAccepted, "INR");
  assert.equal(dentist.paymentAccepted, "Cash, Credit Card, Debit Card");
  assert.equal(dentist.slogan, site.clinic.tagline);
  assert.equal(dentist.url, `${site.clinic.url}/`);
  assert.equal((dentist.availableService as Node[]).length, site.services.length);
  for (const s of dentist.availableService as Node[]) assert.equal(s["@type"], "MedicalProcedure");
  assert.deepEqual(
    (dentist.areaServed as Node[]).map((a) => a.name),
    [...site.clinic.areaServed],
  );
  // sameAs skips null links (Google profile is unknown).
  const sameAs = dentist.sameAs as string[];
  assert.ok(sameAs.includes(site.socials.practo.href));
  assert.equal(sameAs.length, site.socials.google.href ? 5 : 4);
  // geo only when site.ts has coordinates.
  assert.equal("geo" in dentist, site.clinic.geo !== null || site.seo.geo.position !== null);
});

test("opening hours: both slots, confirmed days only, no Sunday while unknown", () => {
  const [dentist] = nodesOfType("Dentist");
  const specs = dentist.openingHoursSpecification as Node[];
  const weekdaySpecs = specs.filter((s) => !(s.dayOfWeek as string[]).includes("Sunday"));
  assert.deepEqual(
    weekdaySpecs.map((s) => [s.opens, s.closes]),
    [
      ["10:00", "13:30"],
      ["17:30", "21:00"],
    ],
  );
  for (const s of weekdaySpecs) {
    assert.deepEqual(s.dayOfWeek, [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]);
  }
  const sundaySpecs = specs.length - weekdaySpecs.length;
  assert.equal(sundaySpecs, site.hours.sunday?.length ?? 0);
});

test("one Person per doctor; hasCredential only where a qualification is confirmed", () => {
  const people = nodesOfType("Person");
  assert.equal(people.length, site.doctors.length);
  const [dentist] = nodesOfType("Dentist");
  for (const person of people) {
    assert.deepEqual(person.worksFor, { "@id": dentist["@id"] });
    assert.equal(typeof person.jobTitle, "string");
  }
  const credentialed = people.filter((p) => "hasCredential" in p);
  assert.deepEqual(
    credentialed.map((p) => p.name),
    ["Dr. Mareeswari"],
  );
  assert.equal((credentialed[0].hasCredential as Node).name, "BDS");
});

test("FAQPage mirrors site.ts faq exactly", () => {
  const [faqPage] = nodesOfType("FAQPage");
  const questions = faqPage.mainEntity as Node[];
  assert.equal(questions.length, site.faq.length);
  questions.forEach((q, i) => {
    assert.equal(q.name, site.faq[i].question);
    assert.equal((q.acceptedAnswer as Node).text, site.faq[i].answer);
  });
});

test("WebSite and BreadcrumbList exist; every @id reference resolves", () => {
  assert.equal(nodesOfType("WebSite").length, 1);
  assert.equal(nodesOfType("BreadcrumbList").length, 1);
  const ids = new Set(graph.map((n) => n["@id"]).filter(Boolean));
  walk(doc, (node) => {
    const keys = Object.keys(node);
    if (keys.length === 1 && keys[0] === "@id") assert.ok(ids.has(node["@id"]), `${node["@id"]}`);
  });
});

test("metadata: title ≤ 60 and description 120–155 chars, exact text, OG image is a .png", () => {
  const md = seo.homeMetadata;
  assert.deepEqual(md.title, { absolute: site.seo.title });
  assert.ok(site.seo.title.length <= 60, `title ${site.seo.title.length} chars`);
  assert.equal(md.description, site.seo.description);
  const len = site.seo.description.length;
  assert.ok(len >= 120 && len <= 155, `description ${len} chars`);
  assert.equal(seo.OG_IMAGE.path.endsWith(".png"), true);
  const og = md.openGraph as Node;
  assert.equal(og.locale, "en_IN");
  assert.equal(og.type, "website");
  const twitter = md.twitter as Node;
  assert.equal(twitter.card, "summary_large_image");
  assert.equal(twitter.site, "@A2ZDentalCaree");
  assert.equal(twitter.creator, "@A2ZDentalCaree");
});

test("metadata: brand spelt right, no keyword stuffing, OG/Twitter mirror the page tags", () => {
  const md = seo.homeMetadata;
  const text = `${site.seo.title} ${site.seo.description}`;
  assert.ok(text.includes("A2Z Dental Care"));
  assert.ok(!/AZZ/.test(text), "brand misspelt as AZZ");
  assert.ok((text.match(/\bbest\b/gi) ?? []).length <= 1, "'best' used more than once");
  for (const card of [md.openGraph, md.twitter] as Node[]) {
    assert.equal(card.title, site.seo.title);
    assert.equal(card.description, site.seo.description);
  }
});

test("layout metadata has no page-only tags, so the 404 page doesn't inherit them", () => {
  const md = seo.siteMetadata;
  for (const key of ["title", "description", "alternates", "robots", "openGraph", "twitter"]) {
    assert.equal(key in md, false, `${key} is set in the layout`);
  }
  assert.deepEqual(seo.homeMetadata.alternates, { canonical: "/" });
});

test("geo meta: region + placename always, position/ICBM only with coordinates", () => {
  const other = seo.siteMetadata.other as Record<string, string>;
  assert.equal(other["geo.region"], "IN-TN");
  assert.equal(other["geo.placename"], "Pallikaranai, Chennai");
  const hasGeo = seo.getGeo() !== null;
  assert.equal("geo.position" in other, hasGeo);
  assert.equal("ICBM" in other, hasGeo);
});
