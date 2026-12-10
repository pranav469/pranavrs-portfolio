import { Footer } from "@/components/layout/footer";
import { Apps } from "@/components/sections/apps";
import { Contact } from "@/components/sections/contact";
import { Education } from "@/components/sections/education";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Stack } from "@/components/sections/stack";
import { Stats } from "@/components/sections/stats";
import { Work } from "@/components/sections/work";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Stats />
        <Work />
        <Apps />
        <Stack />
        <Experience />
        <Education />

        <Contact />
      </main>
      <Footer />
    </>
  );
}
