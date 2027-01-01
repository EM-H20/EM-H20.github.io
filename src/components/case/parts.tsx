import Image from "next/image";
import type { ReactNode } from "react";

// Building blocks of a nine-step case study on a project page (role → problem → hypothesis → diagnosis →
// rejected options → before/after → iterations → result → lessons). One file per case sits next to this one.

export function CaseSteps({ children }: { children: ReactNode }) {
  return <ol className="my-6 border-b border-hairline">{children}</ol>;
}

export function Step({ n, title, text, children }: { n: number; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <li className="print-block grid gap-x-6 gap-y-3 border-t border-hairline py-6 sm:grid-cols-[200px_1fr]">
      <div>
        <h3 className="flex gap-2 text-title font-semibold text-fg">
          <span className="text-fg-subtle tabular-nums">{String(n).padStart(2, "0")}</span>
          {title}
        </h3>
        <p className="mt-1 text-[15px] leading-relaxed text-fg-muted">{text}</p>
      </div>
      <div className="min-w-0 self-start rounded-xl bg-surface p-4 text-[15px] leading-normal text-fg-muted sm:p-5">{children}</div>
    </li>
  );
}

export function Roles({ rows }: { rows: { part: string; work: string; who: string; mine?: boolean }[] }) {
  return (
    <ul className="space-y-3">
      {rows.map(({ part, work, who, mine }) => (
        <li key={part} className="flex items-baseline justify-between gap-3">
          <span>
            <b className={`font-semibold ${mine ? "text-fg" : ""}`}>{part}</b>
            <span className="block text-meta text-fg-subtle">{work}</span>
          </span>
          <span className="shrink-0 font-semibold text-fg">{mine ? <mark className="hl">{who}</mark> : who}</span>
        </li>
      ))}
    </ul>
  );
}

export function Question({ children }: { children: ReactNode }) {
  return <p className="border-l-4 border-dot pl-4 text-[20px] leading-snug font-bold text-fg">{children}</p>;
}

export function Hypothesis({ given, then }: { given: string; then: string }) {
  return (
    <div className="grid items-center gap-2 text-fg sm:grid-cols-[1fr_auto_1fr]">
      <p className="rounded-btn bg-canvas p-3">
        <span className="block text-meta text-fg-subtle">만약</span>
        {given}
      </p>
      <span aria-hidden className="rotate-90 justify-self-center text-fg-subtle sm:rotate-0">
        →
      </span>
      <p className="rounded-btn bg-inverted p-3 font-semibold text-on-inverted">{then}</p>
    </div>
  );
}

/** Horizontal bars, `percent` long. The `focus` bar is the one to look at; `note` says why. */
export function Bars({ rows }: { rows: { label: string; value: string; percent: number; focus?: boolean; note?: string }[] }) {
  return (
    <div className="space-y-3">
      {rows.map(({ label, value, percent, focus, note }) => (
        <div key={label}>
          <p className="flex justify-between gap-3">
            <span>
              {label}
              {note && <mark className="hl ml-2 text-meta font-semibold">{note}</mark>}
            </span>
            <b className="shrink-0 font-semibold text-fg tabular-nums">{value}</b>
          </p>
          <div className="mt-1 h-3 rounded-full bg-hairline">
            <div className={`h-full rounded-full ${focus ? "bg-dot" : "bg-fg-subtle"}`} style={{ width: `${percent}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Options({ rows }: { rows: { name: string; why: string; picked?: boolean }[] }) {
  return (
    <ul className="space-y-2">
      {rows.map(({ name, why, picked }) => (
        <li key={name} className={`flex items-center justify-between gap-3 rounded-btn px-3 py-2 ${picked ? "bg-canvas" : ""}`}>
          <span>
            <b className={`font-semibold ${picked ? "text-fg" : "text-fg-subtle line-through"}`}>{name}</b>
            <span className="block text-meta text-fg-subtle">{why}</span>
          </span>
          <span className={`shrink-0 text-meta font-semibold ${picked ? "text-fg" : "text-fg-subtle"}`}>
            {picked ? <mark className="hl">채택</mark> : "제외"}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A silent looping recording: <src>.mp4 with a <src>.jpg poster, which is also what the PDF shows. */
export function Clip({ src, label, width, height }: { src: string; label: string; width: number; height: number }) {
  return (
    <video
      src={`${src}.mp4`}
      poster={`${src}.jpg`}
      width={width}
      height={height}
      autoPlay
      loop
      muted
      playsInline
      aria-label={label}
      className="h-auto w-full rounded-btn border border-hairline"
    />
  );
}

export function Pair({ before, after, captions }: { before: ReactNode; after: ReactNode; captions: [string, string] }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {[before, after].map((media, i) => (
        <figure key={captions[i]} className="min-w-0">
          {media}
          <figcaption className={`mt-1 text-meta ${i ? "font-semibold text-fg" : "text-fg-subtle"}`}>{captions[i]}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** A capture that backs the step up, small here and full size in a new tab. */
export function Capture({ src, alt, caption, width, height }: { src: string; alt: string; caption: ReactNode; width: number; height: number }) {
  return (
    <figure className="mt-5">
      <a href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-btn border border-hairline">
        <Image src={src} alt={`${alt} (새 탭에서 크게 보기)`} width={width} height={height} className="h-auto w-full" />
      </a>
      <figcaption className="mt-1 text-meta text-fg-subtle">{caption}</figcaption>
    </figure>
  );
}

/** A passage copied from a real record or a command's output, set as text so it stays readable on a phone. */
export function Record({ name, caption, children }: { name: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="mt-5">
      <div className="overflow-hidden rounded-btn border border-hairline bg-canvas">
        <p className="border-b border-hairline px-3 py-2 font-mono text-[12px] break-all text-fg-subtle">{name}</p>
        <div className="p-3 text-[13px] leading-relaxed">{children}</div>
      </div>
      <figcaption className="mt-1 text-meta text-fg-subtle">{caption}</figcaption>
    </figure>
  );
}

export function Versions({ rows }: { rows: { when: string; name: string; note: string }[] }) {
  return (
    <ol>
      {rows.map(({ when, name, note }, i) => {
        const isLast = i === rows.length - 1;
        return (
          <li key={name} className="relative grid grid-cols-[3rem_1fr] border-l-2 border-hairline pb-4 pl-5 last:pb-0">
            <span aria-hidden className={`absolute top-1.5 -left-[7px] size-3 rounded-full ${isLast ? "bg-dot" : "bg-fg-subtle"}`} />
            <span className="text-fg-subtle">{when}</span>
            <span>
              <b className={`font-semibold ${isLast ? "text-fg" : ""}`}>{name}</b>
              <span className="block text-meta text-fg-subtle">{note}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Before/after columns drawn to scale. */
export function Columns({ charts }: { charts: { label: string; unit?: string; before: number; after: number }[] }) {
  return (
    <div className="grid grid-cols-2 gap-5">
      {charts.map(({ label, unit = "", before, after }) => (
        <div key={label}>
          <p className="text-meta text-fg-subtle">{label}</p>
          <div className="mt-3 flex items-end gap-3">
            {[before, after].map((value, i) => (
              <div key={i} className="min-w-0 flex-1 text-center">
                <b className={`whitespace-nowrap tabular-nums ${i ? "text-[20px] font-bold text-fg" : "font-semibold"}`}>
                  {value}
                  {unit}
                </b>
                <div
                  className={`mt-1 min-h-0.5 rounded-t-btn ${i ? "bg-dot" : "bg-fg-subtle"}`}
                  style={{ height: (value / Math.max(before, after)) * 96 }}
                />
                <span className="mt-1 block text-meta text-fg-subtle">{i ? "후" : "전"}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** What was seen, what it means, what was not measured, and what comes next, kept apart. */
export function Lessons({ fact, reading, unseen, next }: { fact: string; reading: string; unseen: string; next: string }) {
  const rows = { 사실: fact, 해석: reading, "못 본 것": unseen, 다음: next };
  return (
    <dl className="space-y-3">
      {Object.entries(rows).map(([tag, text]) => (
        <div key={tag} className="grid grid-cols-[4rem_1fr] gap-2">
          <dt className="font-semibold text-fg">{tag}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
