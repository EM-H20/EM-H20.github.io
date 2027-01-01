import { Fragment } from "react";
import { architectures, type Architecture as Spec, type Group, type Part } from "./architectures";
import { logos } from "./logos";

// Line marks for parts that have no free logo, drawn on the same 24px grid as the logos.
const PLAIN = {
  server: "M4 4h16v6.5H4zM4 13.5h16V20H4zM7.5 7.2h.01M7.5 16.8h.01",
  person: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20.5c.8-3.8 4-6 8-6s7.2 2.2 8 6",
  pin: "M12 21.5c4.5-4.6 7-8 7-11.5a7 7 0 1 0-14 0c0 3.5 2.5 6.9 7 11.5ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
};

function Logo({ name }: { name: Part["logo"] }) {
  if (name in PLAIN)
    return (
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0 text-fg">
        <path d={PLAIN[name as keyof typeof PLAIN]} />
      </svg>
    );
  const { d, color }: { d: string; color?: string } = logos[name as keyof typeof logos];
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill={color ?? "currentColor"} className="size-5 shrink-0 text-fg">
      <path d={d} />
    </svg>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={`h-3 w-6 shrink-0 text-fg ${className}`}>
      <path d="M1.5 6h20M17 1.5 21.5 6 17 10.5" />
    </svg>
  );
}

function PartLine({ part: { logo, name, text } }: { part: Part }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo name={logo} />
      <span className="min-w-0 leading-snug">
        <b className="block text-meta leading-snug font-semibold text-fg">{name}</b>
        {text && <span className="block text-[13px] text-fg-subtle">{text}</span>}
      </span>
    </span>
  );
}

const FRAME_TITLE = "absolute -top-2.5 left-3 bg-canvas px-1.5 text-meta leading-5 font-semibold text-fg";

function GroupBox({ group: { title, parts, isCore } }: { group: Group }) {
  return (
    <div className={`relative flex flex-1 flex-col justify-center rounded-xl border-[1.5px] px-3.5 pt-5 pb-4 ${isCore ? "border-fg" : "border-hairline"}`}>
      <p className={FRAME_TITLE}>{title}</p>
      <ul className="space-y-3.5">
        {parts.map((part) => (
          <li key={part.name}>
            <PartLine part={part} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** System diagram of one project: columns left to right (top to bottom on a phone), then how each part is deployed. */
export function Architecture({ of }: { of: keyof typeof architectures }) {
  const { columns, deploys }: Spec = architectures[of];
  return (
    <figure className="print-block mt-8 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-stretch">
        {columns.map((groups, i) => (
          <Fragment key={groups[0].title}>
            {i > 0 && (
              <div className="flex h-12 items-center justify-center pb-2 sm:h-auto sm:w-10 sm:pb-0">
                <Arrow className="rotate-90 sm:rotate-0" />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              {groups.map((group, j) => (
                <Fragment key={group.title}>
                  {j > 0 && (
                    <div className={`flex items-center justify-center ${group.isJoined ? "h-12 pb-2" : "h-6"}`}>{group.isJoined && <Arrow className="rotate-90" />}</div>
                  )}
                  <GroupBox group={group} />
                </Fragment>
              ))}
            </div>
          </Fragment>
        ))}
      </div>
      {deploys && (
        <div className="relative mt-7 rounded-xl border-[1.5px] border-hairline px-3.5 pt-5 pb-4">
          <p className={FRAME_TITLE}>배포</p>
          <dl className="space-y-4 sm:space-y-3">
            {deploys.map(({ target, steps }) => (
              <div key={target} className="gap-x-3 sm:flex sm:items-center">
                <dt className="mb-1.5 shrink-0 text-meta text-fg-subtle sm:mb-0 sm:w-14">{target}</dt>
                <dd className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                  {steps.map((step, i) => (
                    <span key={step.name} className="flex items-center gap-x-2.5">
                      {i > 0 && <Arrow className="w-5" />}
                      <PartLine part={step} />
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </figure>
  );
}
