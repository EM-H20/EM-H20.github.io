import Link from "next/link";
import { Section } from "@/components/ui/Container";
import { Highlight } from "@/components/ui/Highlight";
import { awards, awardSlug, type Award } from "@/content/profile";

const SCOPES: Award["scope"][] = ["교외", "교내"];

// Award name leads each row (F-pattern). Mobile: award | year, then contest · project.
// The project name is the row's one link; its ::after stretches over the whole row, so a click
// anywhere on the row opens that project's detail page (and hovering the row draws the underline).
export function Awards() {
  const rest = awards.filter((a) => !a.top);
  return (
    <Section id="awards" chip="AWARDS">
      {SCOPES.map((scope, i) => (
        <div key={scope} className={i > 0 ? "mt-8" : undefined}>
          <h3 className="mb-3 text-meta text-fg-subtle">{scope}</h3>
          <ol className="divide-y divide-hairline">
            {awards
              .filter((a) => a.top && a.scope === scope)
              .map((a) => {
                const slug = awardSlug(a);
                return (
                  <li key={`${a.year}-${a.contest}`} className="group relative grid py-2.5 first:pt-0 last:pb-0 grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 sm:grid-cols-[150px_1fr_auto] sm:items-baseline">
                    <span className="font-display font-bold text-fg">{a.highlight ? <Highlight>{a.award}</Highlight> : a.award}</span>
                    <span className="text-meta text-fg-subtle sm:order-3">{a.year}</span>
                    <span className="col-span-2 text-[15px] text-fg-muted sm:order-2 sm:col-span-1">
                      {a.contest}{" "}
                      {a.project && (
                        <span className="text-fg-subtle">
                          ·{" "}
                          {slug ? (
                            <Link href={`/projects/${slug}`} className="link-draw after:absolute after:inset-0">
                              {a.project}
                            </Link>
                          ) : (
                            a.project
                          )}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
          </ol>
        </div>
      ))}
      <div className="mt-8">
        <h3 className="mb-3 text-meta text-fg-subtle">그 외 {rest.length}건</h3>
        <ul className="space-y-1.5 text-[15px] text-fg-muted">
          {rest.map((a) => {
            const slug = awardSlug(a);
            return (
              <li key={`${a.year}-${a.contest}`} className="flex justify-between gap-4">
                <span>
                  <span className="text-fg">{a.award}</span> · {a.contest}
                  {a.project && (
                    <span className="text-fg-subtle">
                      {" "}
                      ·{" "}
                      {slug ? (
                        <Link href={`/projects/${slug}`} className="link-draw">
                          {a.project}
                        </Link>
                      ) : (
                        a.project
                      )}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-meta text-fg-subtle">{a.year}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
