import Image from "next/image";
import Link from "next/link";
import { IconCircle } from "@/components/ui/IconCircle";
import { hero, projectPages } from "@/content/profile";
import { FIELDS, ME, type Spot } from "@/content/vault";

const spot = ({ x, y, z }: Spot) => [x, y, z].join(",");

/** The nodes of the 3D vault: real icons and links. vault3d.ts places them and draws the lines between them. */
export function Vault() {
  const pages = new Map(projectPages().map((page) => [page.slug, page]));
  return (
    <nav className="intro-vault" aria-label="프로젝트 볼트" inert>
      <canvas aria-hidden="true" />
      <span className="intro-me" data-spot={spot(ME)}>
        <Image src="/images/profile-illustration.png" alt={hero.name} width={128} height={184} />
      </span>
      {FIELDS.map((field) => (
        <span key={field.id} className="intro-field" data-spot={spot(field)}>
          {field.name}
        </span>
      ))}
      {FIELDS.flatMap((field) => field.projects).map((project) => {
        const page = pages.get(project.slug);
        if (!page) throw new Error(`vault: no project page ${project.slug}`);
        return (
          <Link key={project.slug} href={`/projects/${project.slug}`} prefetch={false} data-spot={spot(project)}>
            <IconCircle icon={page.icon} symbol={page.symbol} size={40} />
            <b>{page.name.replace(" Template", "")}</b>
          </Link>
        );
      })}
    </nav>
  );
}
