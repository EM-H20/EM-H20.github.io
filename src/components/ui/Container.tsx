import type { ReactNode } from "react";
import type { PictureName } from "@/components/intro/pictures";
import { PictureMark } from "@/components/ui/PictureMark";

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-page px-5 sm:px-6 ${className}`}>{children}</div>;
}

// A section opens with its hand-written title; `pictures` puts the intro's line drawings above it.
export function Section({
  id,
  chip,
  pictures = [],
  children,
}: {
  id: string;
  chip: string;
  pictures?: readonly PictureName[];
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pb-7">
      {/* The divider sits inside the gutter, not edge to edge; 28px on each side of it. */}
      <Container>
        <div className="border-t border-hairline pt-7">
          {pictures.length > 0 && (
            <div className="mb-3 flex items-end gap-4 print:hidden">
              {pictures.map((name) => (
                <PictureMark key={name} name={name} className="h-16 w-auto" />
              ))}
            </div>
          )}
          <h2 id={`${id}-title`} className="font-hand text-[40px] leading-none font-bold text-fg">
            {chip}
          </h2>
          <div className="mt-5">{children}</div>
        </div>
      </Container>
    </section>
  );
}
