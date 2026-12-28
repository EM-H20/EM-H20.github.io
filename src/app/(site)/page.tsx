import { Awards } from "@/components/sections/Awards";
import { AxNative } from "@/components/sections/AxNative";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { HowIWork } from "@/components/sections/HowIWork";
import type { Metadata } from "next";
import { Projects } from "@/components/sections/Projects";
import { Intro } from "@/components/intro/Intro";
import { Vault } from "@/components/intro/Vault";
import { hero, intro, links } from "@/content/profile";
import { baseOpenGraph, site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...baseOpenGraph, type: "profile", url: "/" },
};

// Tells search engines this page is one person's profile and which accounts elsewhere are the same person.
const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: hero.name,
    alternateName: [hero.alias, site.englishName],
    jobTitle: ["소프트웨어 엔지니어", "앱 개발자", "Flutter 개발자", hero.eyebrow],
    knowsAbout: ["Flutter", "Dart", "모바일 앱 개발", "웹 개발", "AI 에이전트"],
    description: site.description,
    url: site.url,
    image: `${site.url}/images/profile-illustration.png`,
    sameAs: [links.github.href, links.linkedin.href, links.blog.href, links.instagram.href],
  },
};

export default function Home() {
  return (
    <main className="flex-1 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd).replace(/</g, "\\u003c") }} />
      <Intro labels={intro.labels} bubble={intro.bubble} vault={<Vault />}>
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
