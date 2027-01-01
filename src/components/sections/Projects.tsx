import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Section } from "@/components/ui/Container";
import { Highlight } from "@/components/ui/Highlight";
import { IconCircle } from "@/components/ui/IconCircle";
import { ImageSlot, visibleImages } from "@/components/ui/ImageSlot";
import { featured, type ImageSpec, type LinkSpec, type Project, projects } from "@/content/profile";

const EXTERNAL = { target: "_blank", rel: "noreferrer" } as const;
const UNDERLINE = "text-fg underline underline-offset-[3px]";
const DETAIL_LINK = "link-draw";
// Whole-row click target: the name link's ::after covers the row (the li is the positioned ancestor).
// Links inside the row sit above it with `relative z-10`.
const ROW_LINK = "link-draw after:absolute after:inset-0";
const GROUP_HEADING = "mb-3 text-meta font-semibold text-fg-subtle";

// Store/GitHub links stay on the row; the project name opens its detail page.
function InlineLinks({ links }: { links: readonly LinkSpec[] }) {
  return links.map((link) => (
    <Fragment key={link.href}>
      {" · "}
      <a href={link.href} {...EXTERNAL} className={`relative z-10 ${UNDERLINE}`}>
        {link.label}
      </a>
    </Fragment>
  ));
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="mr-1.5 inline font-semibold text-fg">{label}</dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

function TextLinks({ links }: { links: readonly LinkSpec[] }) {
  return (
    <p className="mt-3 flex flex-wrap gap-x-4 text-meta">
      {links.map((link) => (
        <a key={link.href} href={link.href} {...EXTERNAL} className={`inline-flex min-h-10 items-center ${UNDERLINE}`}>
          {link.label}
        </a>
      ))}
    </p>
  );
}

type MainProjectProps = {
  project: Pick<Project, "slug" | "name" | "symbol" | "icon" | "period" | "summary" | "links">;
  platform: string;
  screens: ImageSpec[];
  photo?: ImageSpec;
  /** The <Detail> rows. */
  children: ReactNode;
};

function MainProject({ project, platform, screens: allScreens, photo, children }: MainProjectProps) {
  const screens = visibleImages(allScreens);
  const [event] = visibleImages(photo ? [photo] : []);
  return (
    <article className="pb-8">
      <div className="flex items-center gap-4">
        <IconCircle icon={project.icon} symbol={project.symbol} />
        <div>
          <h4 className="font-display text-title-lg font-bold text-fg">
            <Link href={`/projects/${project.slug}`} className={DETAIL_LINK}>
              {project.name}
            </Link>
          </h4>
          <p className="text-meta text-fg-subtle">
            {project.period} · {platform}
          </p>
        </div>
      </div>
      <p className="mt-4 text-[17px] text-fg">{project.summary}</p>
      <dl className="mt-3 space-y-1 text-meta text-fg-muted">
        {children}
      </dl>
      {screens.length > 0 && (
        <ul className="mt-5 flex gap-2.5">
          {screens.map((image) => (
            <li key={image.src} className="w-24">
              <ImageSlot image={image} className="border border-hairline" />
              <p className="mt-1.5 text-center text-[13px] text-fg-subtle">{image.caption}</p>
            </li>
          ))}
        </ul>
      )}
      {event && <ImageSlot image={event} className="mt-3 max-w-md" />}
      <TextLinks links={project.links} />
      <Link href={`/projects/${project.slug}`} className={`inline-flex min-h-10 items-center text-meta font-semibold ${UNDERLINE}`}>
        자세히 보기 →
      </Link>
    </article>
  );
}

function MajorRow({ project }: { project: Project }) {
  return (
    <li className="group relative flex gap-4 py-2.5">
      <IconCircle icon={project.icon} symbol={project.symbol} />
      <div className="min-w-0 pt-1">
        <h4 className="text-title font-semibold text-fg">
          <Link href={`/projects/${project.slug}`} className={ROW_LINK}>
            {project.name}
          </Link>
          {project.badges.map((badge) => (
            <span key={badge} className="ml-2 text-[13px] font-normal">
              {/* Store releases read as facts; awards get the highlight. */}
              {project.shipped ? <span className="text-fg-subtle">{badge}</span> : <Highlight>{badge}</Highlight>}
            </span>
          ))}
        </h4>
        {/* What it is first; stack, period and links one step quieter */}
        <p className="mt-0.5 text-meta text-fg-muted">{project.summary}</p>
        <p className="text-[13px] text-fg-subtle">
          {project.stack.join(" · ")} · {project.period}
          <InlineLinks links={project.links} />
        </p>
      </div>
    </li>
  );
}

function MinorRow({ project }: { project: Project }) {
  return (
    <li className="group relative flex items-center gap-3 py-1.5">
      <IconCircle icon={project.icon} symbol={project.symbol} size={40} />
      <p className="min-w-0 text-base font-medium text-fg">
        <Link href={`/projects/${project.slug}`} className={ROW_LINK}>
          {project.name}
        </Link>{" "}
        <span className="text-meta font-normal text-fg-subtle">
          {project.summary} · {project.period}
        </span>
      </p>
    </li>
  );
}

export function Projects() {
  const [firstAward, ...otherAwards] = featured.badges;
  return (
    <Section id="projects" chip="PROJECTS" pictures={["phone", "browser"]}>
      <h3 className={GROUP_HEADING}>메인 프로젝트</h3>
      <MainProject project={featured} platform={featured.platform} screens={featured.screens} photo={featured.event}>
        <Detail label="역할">{featured.role}</Detail>
        <Detail label="수상">
          <Highlight>{firstAward}</Highlight> 외 {otherAwards.length}건
        </Detail>
        <Detail label="모드">{featured.modes.join(" · ")}</Detail>
        <Detail label="기능">{featured.features.join(" · ")}</Detail>
      </MainProject>
      {projects.map(
        (project) =>
          project.main && (
            <MainProject key={project.slug} project={project} platform={project.main.platform} screens={project.images}>
              <Detail label="역할">{project.main.role}</Detail>
              <Detail label="출시">{project.badges.join(" · ").replace(" 출시", "")}</Detail>
              <Detail label="기능">{project.main.features.join(" · ")}</Detail>
            </MainProject>
          ),
      )}
      <div className="border-t border-hairline pt-4">
        <h3 className={GROUP_HEADING}>그 외의 프로젝트</h3>
        <ul>
          {projects
            .filter((p) => p.tier === 2)
            .map((project) => (
              <MajorRow key={project.slug} project={project} />
            ))}
        </ul>
        <ul className="mt-4 border-t border-hairline pt-4">
          {projects
            .filter((p) => p.tier === 3)
            .map((project) => (
              <MinorRow key={project.slug} project={project} />
            ))}
        </ul>
      </div>
    </Section>
  );
}
