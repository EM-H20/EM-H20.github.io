import Image from "next/image";
import { Fragment, type ReactNode } from "react";

// Building blocks of a case study on a project page (role → problem → hypothesis → diagnosis → options weighed →
// before/after → iterations → result → lessons). It reads as one article: headings and spacing, no numbers or boxes.
// One file per case sits next to this one.

export function CaseSteps({ children }: { children: ReactNode }) {
  return <div className="mt-6 mb-16 space-y-11">{children}</div>;
}

export function Step({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section className="print-block">
      <h3 className="text-title font-semibold text-fg">{title}</h3>
      <p className="mt-1.5 text-body text-pretty text-fg-muted">{text}</p>
      <div className="mt-4 text-[15px] leading-normal text-fg-muted">{children}</div>
    </section>
  );
}

type Row = { label: string; name?: string; note?: string; isMain?: boolean };

/** A short label on the left, what it says on the right. The label column is as wide as its longest label. */
export function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3">
      {rows.map(({ label, name, note, isMain }) => (
        <Fragment key={label + name}>
          <dt className={`whitespace-nowrap ${isMain ? "font-semibold text-fg" : "text-fg-subtle"}`}>
            {isMain ? <mark className="hl">{label}</mark> : label}
          </dt>
          <dd className="min-w-0">
            {name && <b className="block font-semibold text-fg">{name}</b>}
            {note}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

export function Roles({ rows }: { rows: { part: string; work: string; who: string; mine?: boolean }[] }) {
  return <Rows rows={rows.map(({ part, work, who, mine }) => ({ label: who, name: part, note: work, isMain: mine }))} />;
}

export function Question({ children }: { children: ReactNode }) {
  return <p className="text-[20px] leading-snug font-bold text-fg">{children}</p>;
}

export function Hypothesis({ given, then }: { given: string; then: string }) {
  return (
    <p className="text-body text-pretty text-fg">
      {given}, <b className="font-semibold">{then}</b>
    </p>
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
  return <Rows rows={rows.map(({ name, why, picked }) => ({ label: picked ? "채택" : "제외", name, note: why, isMain: picked }))} />;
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
      <div className="overflow-hidden rounded-btn border border-hairline">
        <p className="border-b border-hairline px-3 py-2 font-mono text-[12px] break-all text-fg-subtle">{name}</p>
        <div className="p-3 text-[13px] leading-relaxed">{children}</div>
      </div>
      <figcaption className="mt-1 text-meta text-fg-subtle">{caption}</figcaption>
    </figure>
  );
}

export function Versions({ rows }: { rows: { when: string; name: string; note: string }[] }) {
  return <Rows rows={rows.map(({ when, name, note }) => ({ label: when, name, note }))} />;
}

/** Before/after columns drawn to scale. */
export function Columns({ charts }: { charts: { label: string; unit?: string; before: number; after: number }[] }) {
  return (
    <div className="grid max-w-md grid-cols-2 gap-5">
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
  return (
    <Rows
      rows={[
        { label: "사실", note: fact },
        { label: "해석", note: reading },
        { label: "못 본 것", note: unseen },
        { label: "다음", note: next },
      ]}
    />
  );
}
