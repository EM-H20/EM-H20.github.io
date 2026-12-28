"use client";

import { type ReactNode, useEffect, useRef } from "react";
import type { Engine } from "./mount";
import "./intro.css";

// The home page's entrance: a full-screen stage of dots in front of the hero (children). Scrolling plays it and the
// dots end up as the hero itself. The engine and the scroll script touch `window`, so both load in the effect.
// With reduced motion the stage is not shown at all (intro.css) and nothing is mounted.
export function Intro({ labels, bubble, vault, children }: { labels: readonly string[]; bubble: string; vault: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let destroy: (() => void) | undefined;
    let cancelled = false;
    Promise.all([import("@/lib/anamorphic-cloud.js"), import("./mount")])
      .then(([, { mountIntro }]) => {
        if (cancelled) return;
        const engine = (window as unknown as { AnamorphicCloud: Engine }).AnamorphicCloud;
        destroy = mountIntro(root, engine, { labels });
      })
      .catch((error) => console.error("intro: the entrance could not start", error));
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [labels]);

  return (
    <div ref={ref} className="intro">
      <div className="intro-track">
        {/* Always light: the dots are ink on paper, whatever theme the page below uses. */}
        <div className="intro-stage scheme-light">
          <div className="intro-view">
            <canvas
              className="intro-cloud"
              role="img"
              aria-label="점으로 이루어진 그림. 스크롤을 내리면 캐릭터, 폰, 브라우저 창, 로봇, 프로젝트가 이어진 볼트로 차례로 바뀐 뒤 흩어지며 소개가 나옵니다."
            />
            {vault}
            <p className="intro-cap" aria-live="polite" />
            <div className="intro-bubble" aria-hidden="true">
              <span>{bubble}</span>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7l6 7 6-7" />
              </svg>
            </div>
            <div className="intro-cue" aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="intro-first">
        <div className="intro-hello">{children}</div>
      </div>
      <canvas className="intro-dust" aria-hidden="true" />
    </div>
  );
}
