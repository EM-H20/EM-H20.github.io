// The vault scene of the home page's intro: every project, tied to its field and to me. x and y are on the intro's
// 440-line picture grid (components/intro/pictures.ts); z is depth from -1 (far) to 1 (near).
// Names, icons and links come from profile.ts by slug.
export type Spot = { x: number; y: number; z: number };
export type Field = Spot & { id: string; name: string; projects: (Spot & { slug: string })[] };

export const ME: Spot = { x: 220, y: 214, z: 0 };

export const FIELDS: Field[] = [
  {
    id: "app", name: "앱", x: 156, y: 146, z: 0.15,
    projects: [
      { slug: "cops-and-robbers", x: 118, y: 78, z: 0.7 },
      { slug: "passql", x: 210, y: 44, z: 0.35 },
      { slug: "tripgether", x: 72, y: 122, z: 0.1 },
      { slug: "stocker", x: 76, y: 190, z: -0.6 },
      { slug: "block-drag", x: 76, y: 264, z: 0.05 },
      { slug: "rulebook", x: 262, y: 104, z: -0.45 },
      { slug: "space-study-ship", x: 146, y: 234, z: -0.6 },
    ],
  },
  {
    id: "web", name: "웹", x: 292, y: 208, z: 0.1,
    projects: [
      { slug: "party-passport", x: 322, y: 62, z: 0.55 },
      { slug: "big-brother", x: 366, y: 128, z: 0.7 },
      { slug: "church", x: 368, y: 200, z: -0.2 },
      { slug: "festa", x: 370, y: 268, z: -0.4 },
      { slug: "re-seoul", x: 288, y: 300, z: 0.45 },
      { slug: "wanik-sejong", x: 352, y: 344, z: -0.15 },
      { slug: "nyangseng", x: 270, y: 378, z: -0.45 },
      { slug: "sejong-campus", x: 318, y: 396, z: 0.3 },
    ],
  },
  {
    id: "ax", name: "AX", x: 200, y: 300, z: 0.2,
    projects: [
      { slug: "second-brain-template", x: 108, y: 336, z: 0.6 },
      { slug: "planning", x: 196, y: 394, z: 0 },
    ],
  },
];

/** The Second Brain template and the projects it is used in. */
const BRAIN = { from: "second-brain-template", to: ["cops-and-robbers", "passql", "big-brother", "festa"] };

export type Line = { a: Spot; b: Spot; cross: boolean };

const projects = new Map(FIELDS.flatMap((field) => field.projects).map((p) => [p.slug, p]));
const project = (slug: string) => {
  const found = projects.get(slug);
  if (!found) throw new Error(`vault: no project ${slug}`);
  return found;
};

/** `cross`: joins two projects rather than hanging one on its field. */
export const LINES: Line[] = [
  ...FIELDS.flatMap((field) => [
    { a: ME, b: field, cross: false },
    ...field.projects.map((p) => ({ a: field, b: p, cross: false })),
  ]),
  ...BRAIN.to.map((slug) => ({ a: project(BRAIN.from), b: project(slug), cross: true })),
];
