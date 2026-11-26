import { Awards } from "@/components/sections/Awards";
import { AxNative } from "@/components/sections/AxNative";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { HowIWork } from "@/components/sections/HowIWork";
import { Projects } from "@/components/sections/Projects";
import { Intro } from "@/components/intro/Intro";
import { intro } from "@/content/profile";

export default function Home() {
  return (
    <main className="flex-1 pb-8">
      <Intro labels={intro.labels} bubble={intro.bubble}>
        <Hero />
      </Intro>
      <Projects />
      <HowIWork />
      <AxNative />
      <Awards />
      <Contact />
    </main>
  );
}
