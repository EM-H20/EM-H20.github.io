import { hero, ogImage } from "@/content/profile";

export const site = {
  url: "https://em-h20.github.io",
  name: "Hong Eui-min · Elipair",
  shortName: "Elipair",
  englishName: "Hong Eui-min",
  // The home page's <title>: the Korean name and the role people search for come first, then the alias.
  title: `${hero.name} · 소프트웨어 엔지니어 포트폴리오 | Elipair`,
  // Shown under the title in search results and link previews; says who, what and what is inside.
  description:
    "소프트웨어 엔지니어 홍의민(Elipair)의 포트폴리오입니다. Flutter 앱과 웹, AI 에이전트를 만듭니다. 경찰과도둑을 비롯한 스토어 출시 앱, 웹·AI 에이전트 프로젝트와 수상 내역을 볼 수 있습니다.",
  // Search phrases people type to find this site. Google ignores the keywords tag; Naver and Bing still read it.
  keywords: [
    "홍의민",
    "개발자 홍의민",
    "소프트웨어 엔지니어 홍의민",
    "앱 개발자 홍의민",
    "앱개발자 홍의민",
    "Flutter 개발자 홍의민",
    "플러터 개발자 홍의민",
    "모바일 앱 개발자 홍의민",
    "홍의민 포트폴리오",
    "Elipair",
    "Hong Eui-min",
    "경찰과도둑 앱",
  ],
  tagline: "Turning Ideas Into Real Products",
  // scripts/build-pdf.mjs writes out/portfolio.pdf; keep the two in sync
  pdf: { href: "/portfolio.pdf", filename: "홍의민_포트폴리오.pdf" },
};

// Page-level `openGraph` replaces the layout's instead of merging, so pages spread this in
export const baseOpenGraph = {
  siteName: site.name,
  locale: "ko_KR",
  images: [{ url: ogImage.src, width: 1200, height: 630, alt: ogImage.alt }],
};
