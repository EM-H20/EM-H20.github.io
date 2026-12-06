import type { Metadata } from "next";
import { Gaegu } from "next/font/google";
import localFont from "next/font/local";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { hero } from "@/content/profile";
import { baseOpenGraph, site } from "@/lib/site";
import "./globals.css";

const display = localFont({
  src: [
    { path: "../fonts/display-light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/display-bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-gmarket",
  display: "swap",
});

// Hand-written face for section titles and the intro (SIL OFL 1.1). Google serves Korean in unicode-range
// slices, so a visitor downloads only the slices the page uses.
const hand = Gaegu({ weight: "700", subsets: ["latin"], variable: "--font-gaegu", display: "swap" });

// Applies a stored theme choice before first paint (no flash). Without one, the page stays light.
// Key must match STORAGE_KEY in components/ui/ThemeToggle.tsx.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Sub-pages carry the Korean name too, so a search for it can land on any of them.
  title: { default: site.title, template: `%s | ${hero.name} (${site.shortName})` },
  description: site.description,
  keywords: site.keywords,
  authors: [{ name: hero.name, url: site.url }],
  creator: hero.name,
  openGraph: {
    ...baseOpenGraph,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${display.variable} ${hand.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-canvas font-sans break-keep text-fg">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
