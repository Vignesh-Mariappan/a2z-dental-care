import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Anniversary from "@/components/sections/Anniversary";
import Stats from "@/components/sections/Stats";
import Marquee from "@/components/sections/Marquee";
import About from "@/components/sections/About";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import Services from "@/components/sections/Services";
import Doctors from "@/components/sections/Doctors";
import Reviews from "@/components/sections/Reviews";
import OurClinic from "@/components/sections/OurClinic";
import Faq from "@/components/sections/Faq";
import Booking from "@/components/sections/Booking";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import FloatingActions from "@/components/sections/FloatingActions";
import { homeMetadata } from "@/lib/seo";

export const metadata = homeMetadata;

/** Final section order (PROMPT.md › PAGE STRUCTURE & MOTION). */
export default async function HomePage() {
  // Flag inlined by next.config (compiler.define): when off, the import and its client code
  // are removed from the build entirely.
  const SmileTransform =
    process.env.A2Z_FLAG_BEFORE_AFTER === "true"
      ? (await import("@/components/sections/SmileTransform")).default
      : null;

  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Anniversary />
        <Stats />
        <Marquee />
        <About />
        <WhyChooseUs />
        <Services />
        {SmileTransform && <SmileTransform />}
        <Doctors />
        <Reviews />
        <OurClinic />
        <Faq />
        <Booking />
        <Contact />
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
