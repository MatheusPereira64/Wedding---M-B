import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { Hero } from "./components/sections/Hero";
import { Countdown } from "./components/sections/Countdown";
import { Story } from "./components/sections/Story";
import { Couple } from "./components/sections/Couple";
import { Gallery } from "./components/sections/Gallery";
import { Venue } from "./components/sections/Venue";
import { Schedule } from "./components/sections/Schedule";
import { RSVP } from "./components/sections/RSVP";
import { useHashScroll } from "./hooks/useHashScroll";
import { Gifts } from "./components/sections/Gifts";
import { FAQ } from "./components/sections/FAQ";
import { Closing } from "./components/sections/Closing";
import { Seo } from "./seo";
import { RsvpBar } from "./components/ui/RsvpBar";

export default function App() {
  useHashScroll();

  return (
    <>
      <Seo />
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Navbar />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <Countdown />
        <Venue />
        <Schedule />
        <RSVP />
        <Gifts />
        <FAQ />
        <Story />
        <Couple />
        <Gallery />
        <Closing />
      </main>
      <Footer />
      <RsvpBar />
    </>
  );
}
