// Portfolio content for the home page and /print. Mirrors the GitHub profile README (2026-10-11)
// and the Hack-the-Beat repository. No runtime imports: `node --test` loads this file directly
// (a type-only import is erased before it runs).
import type { PhosphorName } from "@/components/ui/phosphor";

export type ImageAspect = "phone" | "wide" | "square" | "og";
export type ImageSpec = { src: string; alt: string; aspect: ImageAspect; brief: string; caption?: string };
export type LinkSpec = { label: string; href: string };

export type Project = {
  slug: string;
  /** 1 = main project next to `featured`, 2 = row with details, 3 = one-line row. */
  tier: 1 | 2 | 3;
  name: string;
  /** Phosphor icon shown in the round icon when no app icon file exists. */
  symbol: PhosphorName;
  summary: string;
  stack: string[];
  period: string;
  badges: string[];
  /** Released on Google Play and the App Store — counted in the hero stats. */
  shipped?: boolean;
  links: LinkSpec[];
  images: ImageSpec[];
  /** Tier 1 only: what the home page says under 메인 프로젝트. Its `images` are the screens there. */
  main?: { platform: string; role: string; features: string[] };
  icon?: ImageSpec;
  /** Extra screenshots shown only on the detail page. */
  gallery?: ImageSpec[];
};

export type Award = {
  /** 교외 = awarded outside Sejong University; 교내 = inside it. */
  scope: "교외" | "교내";
  /** Shown in the AWARDS list (same set as the résumé); the rest are listed compactly below. */
  top?: boolean;
  award: string;
  contest: string;
  /** Left out when the project can't be named publicly. */
  project?: string;
  year: number;
  highlight: boolean;
};

export type StackGroup = { group: string; items: string[] };

const phone = (slug: string, n: number, alt: string, brief: string): ImageSpec => ({
  src: `/images/projects/${slug}/${n}.jpg`,
  alt,
  aspect: "phone",
  brief,
});

// Phone screenshots by default; web-first projects pass "wide" (desktop captures, 16:10).
const gallery = (slug: string, name: string, count: number, aspect: ImageAspect = "phone"): ImageSpec[] =>
  Array.from({ length: count }, (_, i) => ({
    src: `/images/projects/${slug}/gallery/${i + 1}.jpg`,
    alt: `${name} 화면 ${i + 1}`,
    aspect,
    brief: `${name} 스크린샷 ${i + 1}`,
  }));

// Screen recordings (<n>.mp4 with a <n>.jpg poster), shown before the screenshots.
const clips = (slug: string, name: string, count: number, aspect: ImageAspect = "phone"): ImageSpec[] =>
  Array.from({ length: count }, (_, i) => ({
    src: `/images/projects/${slug}/clips/${i + 1}.mp4`,
    alt: `${name} 실제 구동 화면 영상 ${i + 1}`,
    aspect,
    brief: `${name} 화면 녹화 ${i + 1}`,
  }));

const appIcon =(slug: string, name: string): ImageSpec => ({
  src: `/images/projects/${slug}/icon.png`,
  alt: `${name} 앱 아이콘`,
  aspect: "square",
  brief: `${name} 앱 아이콘 (정사각 PNG, 160px 이상)`,
});

export const links = {
  email: { label: "elipair0106@gmail.com", href: "mailto:elipair0106@gmail.com" },
  github: { label: "GitHub", href: "https://github.com/EM-H20" },
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/eui-min-hong" },
  blog: { label: "Tistory 블로그", href: "https://elipair.tistory.com/" },
  instagram: { label: "Instagram @e_m_hong", href: "https://instagram.com/e_m_hong" },
} satisfies Record<string, LinkSpec>;

export const hero = {
  eyebrow: "Software Engineer · Mobile, Web & AI Agents",
  name: "홍의민",
  alias: "Elipair",
  motto: "고민은 짧게, 행동은 빠르게",
  words: ["Quest", "First Try", "Retry", "XP", "Log", "Flutter"],
  intro: "아이디어를 실제로 사용할 수 있는 모바일·웹 서비스로 만듭니다.",
  topAward: "Google I/O Extended 1st Place",
  contactLine: "채용·협업 제안은 메일로 연락해 주세요.",
};

// The home page's scroll intro: one word under each picture (character, phone, browser, robot, vault, character again),
// and what the character says before the page opens.
export const intro = {
  labels: ["어서오고~", "앱", "웹", "AX-Native", "발자취", ""],
  bubble: "보러 갈까요?",
};

export const education = {
  school: "세종대학교 컴퓨터공학과",
  extras: ["AI Advanced Microdegree"],
  certifications: ["SQLD (2026.03 취득)"],
};

export const featured = {
  slug: "cops-and-robbers",
  name: "경찰과도둑",
  symbol: "police-car" as PhosphorName,
  summary: "친구들과 밖에서 노는 GPS 술래잡기, 경도",
  description:
    "친구·동료·가족이 스마트폰으로 함께 즐기는 경찰과 도둑 놀이입니다. 위치 공유부터 QR 체포, 팀 채팅, 게임 판정까지 하나의 앱으로 연결합니다.",
  period: "2025.10 – 2026",
  platform: "Flutter · Android & iOS",
  role: "Flutter 앱 설계·구현 · GitHub Actions/Fastlane 배포 자동화 · UX 개선",
  // All three are GameMode values in the app; 좀비 모드 is live on both stores (App Store 4.3.8, 2026-12-09).
  modes: ["경찰과 도둑", "술래잡기", "좀비 모드"],
  features: ["실시간 위치 공유", "QR 체포·초대", "팀별 채팅", "무전기", "구역 축소", "자동 게임 판정", "2~50명 플레이", "한국어·영어·일본어·스페인어"],
  stack: ["Flutter", "Riverpod", "Dio/Retrofit", "Google Maps", "WebSocket(STOMP)", "Firebase", "AdMob", "Kotlin·Swift(MethodChannel)"],
  badges: [
    "세종 창업 아이디어 리그 대상",
    "세종대 창업아이템 경진대회 우수상",
    "입주공모전 우수 창업 아이템상",
    "아롬 데모데이 특별상",
    "창업 동아리 SSUP 선정",
  ],
  events: ["서울대학페스티벌", "청춘대로", "서울게임타운"],
  links: [
    { label: "Website", href: "https://copsandrobbers.app/" },
    { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.elipair.copsandrobbers" },
    { label: "App Store", href: "https://apps.apple.com/us/app/cops-and-robbers-real-chase/id6756843948" },
    { label: "GitHub", href: "https://github.com/cops-and-robbers/cops-and-robbers-FE" },
  ],
  screens: [
    { ...phone("cops-and-robbers", 1, "정해진 시간마다 도둑 위치가 지도에 공개되는 화면", "게임 중 지도 화면 — 팀원·상대 위치가 보이는 장면"), caption: "위치 공개" },
    { ...phone("cops-and-robbers", 2, "3D 동네 지도로 게임 규칙을 알려 주는 튜토리얼 첫 장면", "3D 튜토리얼 화면"), caption: "3D 튜토리얼" },
    { ...phone("cops-and-robbers", 3, "QR 코드로 도둑을 체포하는 화면", "QR 체포 화면"), caption: "QR 체포" },
    { ...phone("cops-and-robbers", 4, "좀비로 뽑힌 사람에게 '생존자를 찾아 모두 감염시켜요'라고 알려 주는 역할 공개 화면", "좀비 모드 역할 공개 화면"), caption: "좀비 모드" },
  ],
  event: {
    src: "/images/projects/cops-and-robbers/event.jpg",
    alt: "행사 부스 현장 — 동심지키미: 경찰과 도둑학개론",
    aspect: "wide",
    brief: "서울대학페스티벌 등 행사 부스 현장 사진",
  } satisfies ImageSpec,
  icon: appIcon("cops-and-robbers", "경찰과도둑"),
  gallery: [...clips("cops-and-robbers", "경찰과도둑", 3), ...gallery("cops-and-robbers", "경찰과도둑", 13)],
};

const campusScreen = (n: number, alt: string): ImageSpec => ({ src: `/images/projects/sejong-campus/gallery/${n}.jpg`, alt, aspect: "phone", brief: alt });

export const projects: Project[] = [
  {
    slug: "sejong-campus",
    tier: 1,
    name: "세종캠퍼스",
    symbol: "graduation-cap",
    summary: "세종대 학생의 AI 비서. 공지를 찾아 출처와 함께 답하고, 지원할 수 있는 것을 골라 줌 · 추석이팀",
    stack: ["Flutter", "Riverpod", "Next.js", "Three.js", "Claude API", "MCP"],
    period: "2026.12",
    badges: ["App Store 출시 · 웹 서비스"],
    links: [
      { label: "소개 페이지", href: "https://twin-fang.github.io/sejong-campus/" },
      { label: "App Store", href: "https://apps.apple.com/kr/app/id6851184927" },
      { label: "Website", href: "https://www.sejong-campus.chuseok22.com/" },
      { label: "GitHub", href: "https://github.com/Twin-Fang/sejong-campus" },
    ],
    main: {
      platform: "Flutter · Next.js · iOS & 웹",
      role: "기획 · AI 설계와 예측 실험 · 디자인 시스템 · Flutter 앱과 웹 화면",
      features: ["출처와 함께 답하기", "지원할 수 있는 공지 추천", "마감 알림", "다음 공지 예측", "내 브레인", "캠퍼스 3D 지도"],
    },
    images: [
      { ...campusScreen(1, "교환학생 신청 마감을 묻자 공지를 찾아 출처와 함께 답한 화면"), caption: "출처 있는 답변" },
      { ...campusScreen(3, "장학금 공지에서 내가 지원할 수 있는지와 지원 조건을 보여 주는 화면"), caption: "지원 가능 여부" },
      { ...campusScreen(2, "저장하고 열어 본 공지가 관심 분야별로 이어진 내 브레인 화면"), caption: "내 브레인" },
    ],
    icon: appIcon("sejong-campus", "세종캠퍼스"),
    // From the product's own intro site and hackathon deck; every name and record shown is sample data.
    gallery: [
      ...clips("sejong-campus", "세종캠퍼스", 2),
      ...gallery("sejong-campus", "세종캠퍼스", 3),
      { src: "/images/projects/sejong-campus/clips/3.mp4", alt: "세종캠퍼스 웹 캠퍼스 지도 영상", aspect: "wide", brief: "웹 캠퍼스 지도 녹화" },
      { src: "/images/projects/sejong-campus/gallery/4.jpg", alt: "세종캠퍼스 웹 3D 지도에서 광개토관까지 가는 길", aspect: "wide", brief: "웹 3D 지도 스크린샷" },
      { src: "/images/projects/sejong-campus/gallery/5.jpg", alt: "세종캠퍼스 웹 내 브레인(당시 이름 내 지식) 화면", aspect: "wide", brief: "웹 내 브레인 스크린샷" },
    ],
  },
  {
    slug: "party-passport",
    tier: 2,
    name: "Party Passport",
    symbol: "confetti",
    summary: "파티에서 QR로 만난 사람을 스탬프로 모으고, 서로 고른 사람만 매칭되는 웹앱",
    stack: ["React", "TypeScript", "Vite"],
    period: "2026.08",
    badges: ["Google I/O Extended: Hack the Beat 1st Place"],
    links: [
      { label: "Live Demo", href: "https://twin-fang.github.io/Hack-the-Beat/" },
      { label: "GitHub", href: "https://github.com/Twin-Fang/Hack-the-Beat" },
      // GDG Campus Korea event recaps (captions confirm AI judging and the theme; slide 12 is the one shared as proof)
      { label: "Instagram 행사 기록", href: "https://www.instagram.com/p/Dc27pKRk18w/?img_index=12" },
      { label: "LinkedIn 행사 기록", href: "https://www.linkedin.com/posts/gdg-campus-korea_gdg-ioex-ioextended-activity-7510266275038695425-Mg0S" },
    ],
    images: [
      phone("party-passport", 1, "배지 모음 화면", "배지 모음 또는 상호 매칭 결과 화면 (Hack-the-Beat 저장소 docs/images/04-badges.png, 05-result.png 재사용 가능)"),
    ],
    // Recorded against a local stand-in for the event server: real UI, made-up guests and badges.
    gallery: [
      { src: "/images/projects/party-passport/clips/1.mp4", alt: "Party Passport 파티 만들기부터 배지 모으기까지 (예시 데이터)", aspect: "phone", brief: "호스트 흐름 녹화" },
      { src: "/images/projects/party-passport/clips/2.mp4", alt: "Party Passport 파티 종료 후 상호 매칭 (예시 데이터)", aspect: "phone", brief: "매칭 흐름 녹화" },
      ...gallery("party-passport", "Party Passport", 5),
    ],
  },
  {
    slug: "passql",
    tier: 2,
    name: "passQL",
    symbol: "database",
    summary: "AI가 함정 오답을 만들고, 보기 SQL을 샌드박스 DB에서 실행해 확인하는 SQLD 학습 앱",
    stack: ["Flutter", "Riverpod", "React", "TypeScript"],
    period: "2026.04 – 2026",
    badges: ["세종대 컴퓨터공학과 학술제 대상", "Google Play · App Store 출시 · 웹 서비스"],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.coldredrice.passql" },
      { label: "App Store", href: "https://apps.apple.com/kr/app/id6762165005" },
      { label: "Website", href: "https://passql.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Twin-Fang/passQL" },
    ],
    images: [],
    icon: appIcon("passql", "passQL"),
    // Recordings and screenshots: real app on iPhone 17 Pro simulator, production server, 2026-11-15
    // (idle stretches cut; screenshots resized to 600px tall, ads off for the capture build only).
    // Gallery alternates light/dark pairs: odd = light, even = the same screen in dark mode.
    gallery: [
      { src: "/images/projects/passql/clips/1.mp4", alt: "passQL 로그인부터 오늘의 세트 문제 풀이, AI 해설까지", aspect: "phone", brief: "문제 풀이 흐름 녹화" },
      { src: "/images/projects/passql/clips/2.mp4", alt: "passQL 당겨서 새로고침 웨이브 점과 하단 탭 전환", aspect: "phone", brief: "새로고침·탭 전환 녹화" },
      ...gallery("passql", "passQL", 14),
    ],
  },
  {
    slug: "big-brother",
    tier: 2,
    name: "Big-Brother",
    symbol: "security-camera",
    summary: "여러 CCTV의 위험 상황을 찾아 말로 설명하는 관제 시스템 — 4명 캡스톤 프로젝트",
    stack: ["React", "TypeScript", "Spring Boot"],
    period: "2026.09 – 2026.12",
    badges: ["창의설계경진대회 대상", "공학교육인증 창의설계 경진대회 은상", "세종 U&I 페스티벌 캡스톤디자인 우수상"],
    links: [{ label: "GitHub", href: "https://github.com/SJU-Big-Brother" }],
    images: [],
    // Footage the team shot and acted in itself. The AI Hub clips are not for redistribution, so they stay out of the gallery.
    gallery: [
      { src: "/images/projects/big-brother/demo/screen.jpg", alt: "Big-Brother 분석 화면: 카메라 세 대의 영상과 위험도", aspect: "wide", brief: "Big-Brother 분석 화면" },
      ...["위험도 측정과 사건 확정", "실시간 상황 해설", "관제원 판정", "사건 보고서 자동 작성"].map((scene, i): ImageSpec => ({
        src: `/images/projects/big-brother/demo/${i + 1}.mp4`,
        alt: `Big-Brother ${scene} 시연 영상`,
        aspect: "wide",
        brief: `Big-Brother ${scene} 녹화`,
      })),
    ],
  },
  {
    slug: "tripgether",
    tier: 2,
    name: "트립게더",
    symbol: "airplane-tilt",
    summary: "SNS 게시물을 공유하면 장소 정보를 정리하는 AI 여행 가이드",
    stack: ["Flutter"],
    period: "2025.09 – 2025.11",
    badges: ["세종대 창업캠프 대상", "롯데 청년기업가대상 본선"],
    links: [{ label: "GitHub", href: "https://github.com/EM-H20/Tripgether-FE" }],
    images: [phone("tripgether", 1, "장소 정리 화면", "SNS 게시물 공유 후 장소가 정리된 화면")],
    icon: appIcon("tripgether", "트립게더"),
    gallery: clips("tripgether", "트립게더", 1),
  },
  {
    slug: "stocker",
    tier: 2,
    name: "Stocker",
    symbol: "chart-line-up",
    summary: "주식투자를 배우는 핀테크 교육 앱 · 팀 돔황촤 코스피",
    stack: ["Flutter"],
    period: "2025.05 – 2025.11",
    badges: ["Seeds 팀 프로젝트 우수상"],
    links: [
      { label: "GitHub", href: "https://github.com/EM-H20/stocker" },
    ],
    images: [phone("stocker", 1, "학습 메인 화면", "학습/모의투자 메인 화면")],
    gallery: [...clips("stocker", "Stocker", 1), ...gallery("stocker", "Stocker", 4)],
  },
  {
    slug: "block-drag",
    tier: 2,
    name: "Block Drag",
    symbol: "puzzle-piece",
    summary: "공간 감각을 활용하는 퍼즐 게임",
    stack: ["Flutter", "Supabase"],
    period: "2025.05 – 2025.07",
    badges: ["Google Play · App Store 출시"],
    shipped: true,
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.elipair.blockdrag&pli=1" },
      { label: "App Store", href: "https://apps.apple.com/us/app/block-drag/id6745786081" },
    ],
    images: [phone("block-drag", 1, "퍼즐 플레이 화면", "퍼즐 플레이 화면")],
    icon: appIcon("block-drag", "Block Drag"),
    gallery: [...clips("block-drag", "Block Drag", 4), ...gallery("block-drag", "Block Drag", 8)],
  },
  {
    slug: "rulebook",
    tier: 2,
    name: "RuleBook",
    symbol: "book-open",
    summary: "출석·벌칙·벌금을 관리하는 앱",
    stack: ["Flutter"],
    period: "2025.03 – 2025.06",
    badges: ["Google Play · App Store 출시"],
    shipped: true,
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.elipair.rulebook" },
      { label: "App Store", href: "https://apps.apple.com/us/app/%EB%A3%B0%EB%B6%81-rulebook/id6745808744" },
    ],
    images: [phone("rulebook", 1, "인원별 경고·벌칙·벌금 현황 화면", "인원별 출석·벌칙·벌금 현황 화면")],
    icon: appIcon("rulebook", "RuleBook"),
    gallery: gallery("rulebook", "RuleBook", 6),
  },
  {
    slug: "wanik-sejong",
    tier: 2,
    name: "완익세종",
    symbol: "graduation-cap",
    summary: "AI 기반 진로-교과목 로드맵 추천 서비스 · 팀 완익세종",
    stack: ["React", "Next.js"],
    period: "2025.12.23 – 2025.12.24",
    badges: ["SW-AI 해커톤 장려상"],
    links: [{ label: "GitHub", href: "https://github.com/Wanik-Sejong/Wanik-Sejong-FE" }],
    images: [
      {
        src: "/images/projects/wanik-sejong/1.webp",
        alt: "완익세종 웹 메인 화면",
        aspect: "wide",
        brief: "웹 메인 화면 캡처 (데스크톱, 16:10)",
      },
    ],
    gallery: gallery("wanik-sejong", "완익세종", 6, "wide"),
  },
  {
    slug: "space-study-ship",
    tier: 3,
    name: "우주공부선",
    symbol: "rocket-launch",
    summary: "스터디 목표 설정·학습 기록·공유 플랫폼",
    stack: ["Flutter"],
    period: "2025.12 – 2026",
    badges: [],
    links: [{ label: "GitHub", href: "https://github.com/SpaceStudyShip" }],
    images: [],
    icon: appIcon("space-study-ship", "우주공부선"),
    gallery: [...clips("space-study-ship", "우주공부선", 3), ...gallery("space-study-ship", "우주공부선", 6)],
  },
  {
    slug: "nyangseng",
    tier: 3,
    name: "냥생뭐였니?",
    symbol: "cat",
    summary: "고양이를 테마로 한 웹 콘텐츠",
    stack: ["Next.js"],
    period: "2024.11 – 2024.12",
    badges: [],
    links: [
      { label: "Website", href: "https://nyangseng.vercel.app" },
      { label: "GitHub", href: "https://github.com/EM-H20/Nyangseng" },
    ],
    images: [],
    icon: appIcon("nyangseng", "냥생뭐였니?"),
    gallery: clips("nyangseng", "냥생뭐였니?", 1),
  },
  {
    slug: "planning",
    tier: 3,
    name: "플래닝",
    symbol: "calendar-check",
    summary: "로스트아크 정보를 제공하는 Discord 봇",
    stack: ["Python", "Oracle Cloud"],
    period: "2024.11 – 2025.01",
    badges: [],
    links: [{ label: "GitHub", href: "https://github.com/EM-H20/DiscordBot" }],
    images: [],
  },
  {
    slug: "church",
    tier: 3,
    name: "교회 홈페이지",
    symbol: "church",
    summary: "여러 교회가 함께 쓰는 홈페이지와 API 서버 — 은샘교회·새누리교회",
    stack: ["Next.js", "TypeScript", "Spring Boot", "PostgreSQL", "Docker", "Oracle Cloud"],
    period: "2026.06 – 2026.11",
    badges: [],
    links: [
      { label: "은샘교회", href: "https://www.eunsaem.com/" },
      { label: "새누리교회", href: "https://www.snrbtc.com/" },
      { label: "GitHub", href: "https://github.com/church-template" },
    ],
    images: [],
    icon: appIcon("church", "교회 홈페이지"),
    // Desktop scroll, then a phone walk-through; sermons and 성경통독 need login, so the stills are public pages.
    // 은샘교회 first, then three 새누리교회 pages (www.snrbtc.com, captured 2026-11-15).
    gallery: [
      ...clips("church", "은샘침례교회", 1, "wide"),
      { src: "/images/projects/church/clips/2.mp4", alt: "은샘침례교회 모바일 화면 영상", aspect: "phone", brief: "모바일 화면 녹화" },
      ...gallery("church", "은샘침례교회", 4, "wide"),
      ...["홈", "미션팀 안내", "예배 시간 안내"].map((page, i): ImageSpec => ({
        src: `/images/projects/church/saenuri/${i + 1}.jpg`,
        alt: `새누리교회 ${page} 화면`,
        aspect: "wide",
        brief: `새누리교회 ${page} 스크린샷`,
      })),
    ],
  },
];

export const awards: Award[] = [
  { scope: "교외", top: true, award: "1st Place", contest: "Google I/O Extended: Hack the Beat · GDG Campus Korea", project: "Party Passport", year: 2026, highlight: true },
  { scope: "교외", top: true, award: "장려상", contest: "서울관광 프롬프톤 (461팀 중 상위 6팀)", project: "Re:Seoul", year: 2026, highlight: true },
  { scope: "교내", top: true, award: "대상", contest: "세종대학교 SW중심대학 · 세종 창업 아이디어 리그", project: "경찰과도둑", year: 2026, highlight: true },
  { scope: "교내", top: true, award: "대상", contest: "2026 세종대학교 컴퓨터공학과 학술제", project: "passQL", year: 2026, highlight: true },
  { scope: "교내", top: true, award: "대상", contest: "창의설계경진대회", project: "Big-Brother", year: 2026, highlight: true },
  { scope: "교내", award: "은상", contest: "제15회 교내 공학교육인증 창의설계 경진대회", project: "Big-Brother", year: 2026, highlight: false },
  { scope: "교내", award: "우수상", contest: "제5회 세종 U&I 페스티벌 캡스톤디자인 경진대회", project: "Big-Brother", year: 2026, highlight: false },
  { scope: "교내", top: true, award: "우수상", contest: "세종대학교 창업아이템 경진대회 (22팀 중 6팀 수상)", project: "경찰과도둑", year: 2026, highlight: false },
  { scope: "교내", award: "우수 창업 아이템상", contest: "세종대학교 하반기 입주공모전", project: "경찰과도둑", year: 2026, highlight: false },
  { scope: "교내", award: "특별상", contest: "세종대학교 중앙학술동아리 아롬 데모데이", project: "경찰과도둑", year: 2026, highlight: false },
  { scope: "교내", award: "선정", contest: "세종대학교 창업 동아리 SSUP", project: "경찰과도둑", year: 2026, highlight: false },
  { scope: "교내", award: "대상", contest: "세종대학교 창업캠프", project: "트립게더", year: 2025, highlight: true },
  { scope: "교외", award: "본선 진출", contest: "제2회 신격호 롯데 청년기업가대상", project: "트립게더", year: 2025, highlight: false },
  { scope: "교외", award: "우수상", contest: "연합동아리 Seeds 팀 프로젝트", project: "Stocker", year: 2025, highlight: false },
  { scope: "교내", award: "장려상", contest: "제13회 세종대학교 SW-AI 해커톤", project: "완익세종", year: 2025, highlight: false },
];

export const stack: StackGroup[] = [
  { group: "Mobile", items: ["Flutter", "Dart", "Riverpod"] },
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "HTML", "CSS"] },
  { group: "Backend", items: ["Python", "FastAPI", "Java", "Spring"] },
  { group: "Data & Realtime", items: ["Supabase", "Firebase", "WebSocket / STOMP"] },
  { group: "DevOps", items: ["Docker", "Oracle Cloud", "Vercel", "Git", "GitHub Actions", "Fastlane"] },
];

export const profilePhoto: ImageSpec = {
  src: "/images/profile.webp",
  alt: "홍의민 프로필 사진",
  aspect: "square",
  brief: "프로필 사진 — PDF 표지에만 사용",
};

export const ogImage: ImageSpec = {
  src: "/images/og.png",
  alt: "홍의민(Elipair) — Software Engineer 포트폴리오",
  aspect: "og",
  brief: "링크 공유 미리보기 (1200×630) — 이름·역할과 캐릭터. `pnpm og`(scripts/build-og.mjs)로 다시 그린다",
};

export const ax = {
  intro: "AI 에이전트와 함께 일하는 방식을 도구로 만들고, 실제 팀 프로젝트에 적용합니다.",
  tool: {
    slug: "second-brain-template",
    name: "Second Brain Template",
    symbol: "brain" as PhosphorName,
    period: "2026.07 – 2026",
    summary:
      "회의·문서·이슈·결정을 지식으로 쌓고, 코드와의 충돌 감지·리포트·반복 이슈 탐지까지 한 흐름으로 묶는 프로젝트별 세컨드 브레인 템플릿",
    install: "npx github:EM-H20/second-brain-template",
    tags: ["Claude Code", "Codex", "Gemini", "Obsidian", "의존성 0"],
    // second-brain-bench results/report.md (2026-09-26, 1st run): opus, 31 questions, one run each.
    benchmark: {
      caption: "경찰과도둑 저장소 31문항 1차 벤치마크 — 코드만 있을 때 → 볼트가 있을 때",
      stats: [
        { label: "정확도", before: "0.71", after: "0.97" },
        { label: "'왜 이렇게 정했나' 질문", before: "0.0", after: "1.0" },
        { label: "없는 경로 인용", before: "8.3%", after: "0.8%" },
      ],
    },
    links: [{ label: "GitHub", href: "https://github.com/EM-H20/second-brain-template" }],
  },
  // The vaults themselves are private; each item links the project's GitHub organization or code instead,
  // or its detail page when it has one (slug).
  applied: [
    {
      name: "경찰과도둑",
      symbol: "police-car",
      icon: appIcon("cops-and-robbers", "경찰과도둑"),
      summary: "앱·서버·웹 3개 저장소의 회의·이슈·설계를 한 볼트로 관리",
      href: "https://github.com/cops-and-robbers",
    },
    {
      name: "passQL",
      symbol: "database",
      icon: appIcon("passql", "passQL"),
      summary: "웹·앱·서버·AI 모노레포의 이슈 428개와 결정 212개를 한 볼트로",
      href: "https://github.com/Twin-Fang/passQL",
      slug: "passql",
    },
    {
      name: "캡스톤 Big-Brother",
      symbol: "security-camera",
      summary: "CCTV 위험 상황 관제와 VLM 자연어 설명 — FE·BE·VLM 지식을 한곳에",
      href: "https://github.com/SJU-Big-Brother",
      slug: "big-brother",
    },
    {
      name: "에브리페스타",
      symbol: "tent",
      icon: appIcon("festa", "에브리페스타"),
      summary: "대학 축제 정보 서비스 — 결정·이슈·교훈을 기록하고 축제 데이터 볼트를 따로 분리",
      href: "https://github.com/greedy-team/festa-frontend",
      slug: "festa",
    },
  ] as { name: string; symbol: PhosphorName; icon?: ImageSpec; summary: string; href?: string; slug?: string }[],
};

export type WorkRow = { id: string; skill: string; question: string; answer: string; fact: string; slug: string };

// HOW I WORK: a T-shaped profile, then product changes I proposed or made from feedback.
// Each row's id is a <WorkNote id> on src/content/projects/<slug>.mdx, where the full story is.
export const howIWork = {
  depth: "Flutter",
  breadth: [
    { label: "기획", slug: "party-passport" },
    { label: "웹", slug: "wanik-sejong" },
    { label: "서버", slug: "church" },
    { label: "DB", slug: "church" },
    { label: "클라우드", slug: "church" },
    { label: "AI 에이전트", slug: "second-brain-template" },
  ],
  story: [
    "Front만 알 땐, API가 외국어였습니다.",
    "그래서 서버를 띄워 보고(Oracle Cloud), 백엔드는 AI 에이전트와 함께 짜 봤습니다.",
    "지금은 교회 홈페이지를 DB부터 배포까지 혼자 만들어 운영합니다.",
    "이제 백엔드 팀원과 같은 언어로 말합니다.",
  ],
  rows: [
    {
      id: "work-jail",
      skill: "사용자 관점",
      question: "잡힌 사람은 기다리기만 하나요?",
      answer: "Lock은 걸어도, Block은 말고.",
      fact: "축제 열흘 전, 잡힌 사람이 감옥을 못 찾았습니다. 지도를 가린 안내창을 걷고 채팅을 전체 화면으로 꺼내 축제 전에 배포",
      slug: "cops-and-robbers",
    },
    {
      id: "work-right",
      skill: "디자인 협업",
      question: "버튼 위치는 디자이너 몫 아닌가요?",
      answer: "Right는 Right에.",
      fact: "긍정 버튼을 색 넣어 오른쪽으로 옮기자는 제안이, 지금 앱 확인 창 31곳의 규칙이 됨",
      slug: "cops-and-robbers",
    },
    {
      id: "work-battery",
      skill: "책임감",
      question: "아, 이거 기기 문제라 안 될걸요?",
      answer: "기기 탓 말고, 제 코드부터.",
      fact: "기기 탓으로 보고 넣은 배터리 설정 요구가 가장 큰 진입 장벽이 됨. CPU가 잠드는 제 구현을 고쳐 요구를 없앰",
      slug: "cops-and-robbers",
    },
    {
      id: "work-tutorial",
      skill: "문제 해결",
      question: "횟수만 좀 줄이면 되지 않아요?",
      answer: "덮지 말고, 뿌리부터.",
      fact: "튜토리얼을 언제·몇 번 띄울지 세 번 바꿔도 불만은 그대로. 건너뛸 수 없게 막는 구조 자체를 걷어냄",
      slug: "cops-and-robbers",
    },
    {
      id: "work-show",
      skill: "직관성",
      question: "규칙 설명 글이요? 읽겠습니까?",
      answer: "Tell 말고 Show.",
      fact: "규칙을 글 대신 3D 지도 장면으로 보여 주자, 외국인 QA에서 말 한마디 없이 게임이 돌아감",
      slug: "cops-and-robbers",
    },
    {
      id: "work-font",
      skill: "원인 추적",
      question: "코드엔 문제가 없는데요?",
      answer: "코드가 멀쩡하면, 로그를 봅니다.",
      fact: "코드엔 문제가 없는데 잠금 화면 카드가 8초 만에 사라짐. 시스템 로그에서 찾은 원인은 2.6MB 폰트, 서체를 바꿔 크기 초과 거절 12건을 0건으로",
      slug: "cops-and-robbers",
    },
    {
      id: "work-deny",
      skill: "사용자 존중",
      question: "권한을 거부하면 설정으로 보내면 되죠?",
      answer: "No는 No로.",
      fact: "거부 직후 설정 앱을 여는 동작으로 심사에서 거부됨. 자동 호출만 빼고, 사용자가 직접 누를 때만 열리게 함",
      slug: "cops-and-robbers",
    },
    {
      id: "work-delete",
      skill: "팀워크",
      question: "아직 안 되는 기능은요?",
      answer: "Disable 말고 Delete.",
      fact: "눌러도 반응 없는 버튼을 자리째 지우자는 제안이 팀 규칙이 되어, 팀원도 자기 이슈에서 인용",
      slug: "festa",
    },
    {
      id: "work-alert",
      skill: "디테일",
      question: "경고는 언제 떠야 하나요?",
      answer: "늦게 오는 Alert는 Alert가 아니니까.",
      fact: "AI 설명을 기다리느라 늦던 경고를 카드로 즉시 띄우고, 카드가 떠도 영상이 밀리지 않게 자리를 고정",
      slug: "big-brother",
    },
    {
      id: "work-focus",
      skill: "인지 설계",
      question: "어딜 봐야 할지 모르겠다면요?",
      answer: "Gray로 쉬고, Red로 깨웁니다.",
      fact: "평소엔 회색, 사건 때만 색. 시안 19판 끝에 영상 위 띠 하나로 무슨 사건이 얼마나 급한지 읽히게 함",
      slug: "big-brother",
    },
  ] as WorkRow[],
};

export type ProjectPage = {
  slug: string;
  name: string;
  symbol: PhosphorName;
  icon?: ImageSpec;
  period: string;
  /** Platform line for apps; otherwise the stack is shown. */
  meta: string;
  summary: string;
  badges: string[];
  shipped: boolean;
  stack: string[];
  links: LinkSpec[];
  gallery: ImageSpec[];
  /** Wide photos (e.g. event booth) shown below the gallery. */
  photos: ImageSpec[];
};

/** Every project in home order, featured first — one detail page each. */
export function projectPages(): ProjectPage[] {
  return [
    {
      slug: featured.slug,
      name: featured.name,
      symbol: featured.symbol,
      icon: featured.icon,
      period: featured.period,
      meta: featured.platform,
      summary: featured.summary,
      badges: featured.badges,
      shipped: true,
      stack: featured.stack,
      links: featured.links,
      gallery: featured.gallery,
      photos: [featured.event],
    },
    ...projects.map((p) => ({
      slug: p.slug,
      name: p.name,
      symbol: p.symbol,
      icon: p.icon,
      period: p.period,
      meta: p.stack.join(" · "),
      summary: p.summary,
      badges: p.badges,
      shipped: p.shipped ?? false,
      stack: p.stack,
      links: p.links,
      gallery: p.gallery ?? [],
      photos: [],
    })),
    // Not in the project list (it sits in AX-Native), but gets a detail page for the benchmark write-up.
    {
      slug: ax.tool.slug,
      name: ax.tool.name,
      symbol: ax.tool.symbol,
      period: ax.tool.period,
      meta: "AI 코딩 에이전트용 프로젝트 템플릿",
      summary: ax.tool.summary,
      badges: [],
      shipped: false,
      stack: ax.tool.tags,
      links: ax.tool.links,
      gallery: [],
      photos: [],
    },
    // AX-Native team projects: detail pages for the HOW I WORK write-ups, not in the project list.
    {
      slug: "festa",
      name: "에브리페스타",
      symbol: "tent",
      icon: appIcon("festa", "에브리페스타"),
      period: "2026.08 – 2026",
      meta: "Next.js · TanStack Query",
      summary: "대학 축제를 축제·아티스트·학교별로 찾아보는 웹 서비스 — 프론트엔드 2명, 백엔드 2명 팀",
      badges: [],
      shipped: false,
      stack: ["Next.js", "TypeScript", "TanStack Query", "Playwright"],
      links: [
        { label: "Website", href: "https://www.every-festa.com/" },
        { label: "GitHub", href: "https://github.com/greedy-team/festa-frontend" },
      ],
      gallery: [],
      photos: [],
    },
    // Acquired by the organizer: no code or implementation is shown, only what the press has published.
    {
      slug: "re-seoul",
      name: "Re:Seoul",
      symbol: "airplane-tilt",
      period: "2026.12",
      meta: "서울관광 MCP 활용",
      summary: "서울관광 MCP에서 빠진 다국어 정보를 찾아, 현장 응답자의 근거 노트로 채워 다시 제공하는 플랫폼",
      badges: ["서울관광 프롬프톤 장려상 (461팀 중 상위 6팀)"],
      shipped: false,
      stack: [],
      links: [
        { label: "숙박매거진 기사", href: "https://www.sukbakmagazine.com/news/articleView.html?idxno=70308" },
        { label: "천지일보 기사", href: "https://www.newscj.com/news/articleView.html?idxno=3457237" },
        { label: "글로벌뉴스통신 기사", href: "https://www.globalnewsagency.kr/news/articleView.html?idxno=510927" },
      ],
      gallery: [],
      photos: [],
    },
  ];
}

/** Detail page of the project an award was won with, matched by project name. */
export function awardSlug(award: Award): string | undefined {
  return projectPages().find((p) => p.name === award.project)?.slug;
}

export function shippedNames(): string[] {
  return [featured.name, ...projects.filter((p) => p.shipped).map((p) => p.name)];
}

export function heroStats(): string[] {
  return [`수상·선정 ${awards.length}건`, `스토어 출시 앱 ${shippedNames().length}개`, hero.topAward];
}

export type InfoLine = { label: string; value: string };

export function heroInfo(): InfoLine[] {
  return [
    { label: "Motto", value: hero.motto },
    { label: "Email", value: links.email.label },
    { label: "Education", value: [education.school, ...education.extras].join(" · ") },
    { label: "Certification", value: education.certifications.join(" · ") },
    { label: "Awards", value: `${hero.topAward} 외 수상·선정 ${awards.length - 1}건` },
    { label: "Shipped", value: shippedNames().join(" · ") },
  ];
}

export function allImages(): ImageSpec[] {
  return [
    ...featured.screens,
    featured.event,
    featured.icon,
    ...projects.flatMap((p) => [...p.images, ...(p.icon ? [p.icon] : [])]),
    profilePhoto,
    ogImage,
  ];
}
