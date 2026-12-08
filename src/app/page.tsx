import { flags } from "@/lib/flags";

import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import Marquee from "@/components/sections/Marquee";
import About from "@/components/sections/About";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import Services from "@/components/sections/Services";
import SmileTransform from "@/components/sections/SmileTransform";
import Doctors from "@/components/sections/Doctors";
import Reviews from "@/components/sections/Reviews";
import OurClinic from "@/components/sections/OurClinic";
import Faq from "@/components/sections/Faq";
import Booking from "@/components/sections/Booking";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import FloatingActions from "@/components/sections/FloatingActions";

/** Final section order (PROMPT.md › PAGE STRUCTURE & MOTION). */
export default function HomePage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Stats />
        <Marquee />
        <About />
        <WhyChooseUs />
        <Services />
        {flags.beforeAfter && <SmileTransform />}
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
