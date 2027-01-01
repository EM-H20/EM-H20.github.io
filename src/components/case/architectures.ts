import type { logos } from "./logos";

export type Part = { /** server, person and pin are plain marks for parts without a free logo. */ logo: keyof typeof logos | "server" | "person" | "pin"; name: string; text?: string };
/** `isCore` draws the darker frame. `isJoined` puts an arrow between this group and the one above it in the same column. */
export type Group = { title: string; parts: Part[]; isCore?: boolean; isJoined?: boolean };
export type Architecture = { columns: Group[][]; deploys?: { target: string; steps: Part[] }[] };

const actions: Part = { logo: "githubactions", name: "GitHub Actions" };
const dockerHub: Part = { logo: "docker", name: "Docker Hub" };
const ghcr: Part = { logo: "docker", name: "GHCR" };
const nas: Part = { logo: "server", name: "Synology NAS" };
const oracle: Part = { logo: "server", name: "Oracle Cloud" };
const vercel: Part = { logo: "vercel", name: "Vercel" };
const stores: Part = { logo: "appstore", name: "TestFlight · Google Play" };
const springBoot = (version: string): Part => ({ logo: "springboot", name: `Spring Boot ${version}`, text: version === "3.4" ? "Java 17" : "Java 21" });

// What runs where in each project, read from its repositories and live response headers on 2027-01-01.
// Keyed by project slug. Sources: comments in the project's .mdx.
export const architectures = {
  "cops-and-robbers": {
    columns: [
      [
        {
          title: "클라이언트",
          parts: [
            { logo: "flutter", name: "iOS · Android 앱", text: "Flutter" },
            { logo: "nextdotjs", name: "웹 · 관리자 웹", text: "Next.js 16" },
          ],
        },
      ],
      [
        {
          title: "서버",
          isCore: true,
          parts: [
            { logo: "springboot", name: "Spring Boot 3.5", text: "REST · STOMP" },
            { logo: "postgresql", name: "PostgreSQL", text: "PostGIS로 구역과 위치" },
            { logo: "redis", name: "Redis", text: "게임 중 위치, 실시간 전달" },
          ],
        },
      ],
      [
        {
          title: "외부 연동",
          parts: [
            { logo: "livekit", name: "LiveKit", text: "무전기 음성" },
            { logo: "firebase", name: "Firebase", text: "로그인, 푸시 알림" },
            { logo: "googlemaps", name: "Google Maps", text: "게임 지도" },
            { logo: "pin", name: "VWorld · Geoapify", text: "국내·해외 주소 찾기" },
          ],
        },
      ],
    ],
    deploys: [
      { target: "앱", steps: [actions, { logo: "fastlane", name: "Fastlane" }, stores] },
      { target: "서버", steps: [actions, dockerHub, { logo: "nginx", name: "Nginx", text: "블루그린" }, { logo: "server", name: "AWS EC2" }] },
      { target: "웹", steps: [vercel] },
    ],
  },
  passql: {
    columns: [
      [
        {
          title: "클라이언트",
          parts: [
            { logo: "flutter", name: "iOS · Android 앱", text: "Flutter" },
            { logo: "react", name: "웹", text: "React 19 · Vite" },
          ],
        },
      ],
      [
        {
          title: "서버",
          isCore: true,
          parts: [
            springBoot("3.5"),
            { logo: "postgresql", name: "PostgreSQL", text: "문제, 풀이 기록" },
            { logo: "postgresql", name: "샌드박스 DB", text: "보기 SQL을 실행하는 곳" },
            { logo: "redis", name: "Redis" },
          ],
        },
      ],
      [
        {
          title: "AI 서버",
          isCore: true,
          parts: [
            { logo: "fastapi", name: "FastAPI", text: "Python 3.13" },
            { logo: "qdrant", name: "Qdrant", text: "벡터 검색" },
          ],
        },
        {
          title: "AI 모델",
          isJoined: true,
          parts: [
            { logo: "claude", name: "Claude", text: "먼저 부르는 모델" },
            { logo: "googlegemini", name: "Gemini", text: "실패하면 대신 부름" },
            { logo: "ollama", name: "Ollama", text: "임베딩" },
          ],
        },
      ],
    ],
    deploys: [
      { target: "서버 · AI", steps: [actions, dockerHub, { logo: "traefikproxy", name: "Traefik", text: "블루그린" }, nas] },
      { target: "웹", steps: [vercel] },
    ],
  },
  "party-passport": {
    columns: [
      [{ title: "화면", parts: [{ logo: "react", name: "웹앱", text: "React 19 · Vite" }] }],
      [{ title: "서버", isCore: true, parts: [springBoot("3.4")] }],
      [{ title: "데이터베이스", parts: [{ logo: "postgresql", name: "PostgreSQL" }] }],
    ],
    deploys: [
      { target: "화면", steps: [actions, { logo: "githubpages", name: "GitHub Pages" }] },
      { target: "서버", steps: [actions, dockerHub, nas] },
    ],
  },
  church: {
    columns: [
      [
        {
          title: "교회마다 따로",
          parts: [
            { logo: "nextdotjs", name: "은샘교회", text: "Next.js 16" },
            { logo: "nextdotjs", name: "새누리교회", text: "Next.js 16" },
          ],
        },
      ],
      [
        {
          title: "함께 쓰는 서버",
          isCore: true,
          parts: [{ logo: "caddy", name: "Caddy", text: "HTTPS 연결" }, springBoot("4")],
        },
      ],
      [
        {
          title: "저장소",
          parts: [
            { logo: "postgresql", name: "PostgreSQL 16" },
            { logo: "redis", name: "Redis 7" },
            { logo: "server", name: "서버 디스크", text: "올린 사진과 파일" },
          ],
        },
      ],
    ],
    deploys: [
      { target: "화면", steps: [actions, { logo: "cloudflare", name: "Cloudflare Workers" }] },
      { target: "서버", steps: [actions, ghcr, oracle] },
    ],
  },
  tripgether: {
    columns: [
      [
        {
          title: "앱",
          parts: [
            { logo: "flutter", name: "iOS · Android 앱", text: "Flutter" },
            { logo: "swift", name: "공유 확장", text: "Swift · Kotlin" },
          ],
        },
      ],
      [
        {
          title: "서버",
          isCore: true,
          parts: [springBoot("3.5"), { logo: "postgresql", name: "PostgreSQL" }, { logo: "redis", name: "Redis", text: "로그인 토큰" }],
        },
      ],
      [
        { title: "AI 서버", parts: [{ logo: "server", name: "장소 추출", text: "끝나면 서버로 결과 전송" }] },
        {
          title: "외부 연동",
          parts: [
            { logo: "googlemaps", name: "Google Places", text: "장소 정보" },
            { logo: "firebase", name: "Firebase", text: "푸시 알림" },
          ],
        },
      ],
    ],
    deploys: [
      { target: "앱", steps: [actions, { logo: "appstore", name: "TestFlight · APK", text: "iOS · Android" }] },
      { target: "서버", steps: [actions, dockerHub, { logo: "server", name: "자체 서버" }] },
    ],
  },
  stocker: {
    columns: [
      [{ title: "앱", parts: [{ logo: "flutter", name: "iOS · Android 앱", text: "Flutter" }] }],
      [{ title: "서버", isCore: true, parts: [{ logo: "express", name: "Express", text: "Node.js REST API" }] }],
      [{ title: "데이터베이스", parts: [{ logo: "mysql", name: "MySQL", text: "Sequelize로 연결" }] }],
    ],
  },
  "wanik-sejong": {
    columns: [
      [
        {
          title: "화면",
          isCore: true,
          parts: [
            { logo: "nextdotjs", name: "웹", text: "Next.js 16" },
            { logo: "nextdotjs", name: "API Routes", text: "성적표 읽기, 챗봇" },
          ],
        },
      ],
      [{ title: "서버", isCore: true, parts: [springBoot("3.5"), { logo: "mysql", name: "MySQL" }] }],
      [{ title: "AI 모델", parts: [{ logo: "googlegemini", name: "Google Gemini", text: "로드맵, 챗봇 답변" }] }],
    ],
    deploys: [
      { target: "화면", steps: [vercel] },
      { target: "서버", steps: [actions, { logo: "server", name: "리눅스 서버", text: "JAR 실행" }] },
    ],
  },
  "space-study-ship": {
    columns: [
      [{ title: "앱", parts: [{ logo: "flutter", name: "iOS · Android 앱", text: "Flutter" }] }],
      [{ title: "서버", isCore: true, parts: [springBoot("4")] }],
      [
        { title: "데이터베이스", parts: [{ logo: "postgresql", name: "PostgreSQL 16" }] },
        { title: "외부 연동", parts: [{ logo: "firebase", name: "Firebase Auth", text: "로그인 토큰 확인" }] },
      ],
    ],
    deploys: [
      { target: "앱", steps: [actions, stores] },
      { target: "서버", steps: [actions, dockerHub, nas] },
    ],
  },
  festa: {
    columns: [
      [
        { title: "화면", parts: [{ logo: "nextdotjs", name: "웹", text: "Next.js 16" }] },
        {
          title: "축제 정보 수집",
          parts: [
            { logo: "python", name: "크롤러", text: "게시물 모으기" },
            { logo: "claude", name: "Claude", text: "축제 정보 뽑기" },
            { logo: "person", name: "사람이 검수", text: "확인한 것만 서버로" },
          ],
        },
      ],
      [{ title: "서버", isCore: true, parts: [{ logo: "caddy", name: "Caddy", text: "HTTPS 연결" }, springBoot("4")] }],
      [{ title: "데이터베이스", parts: [{ logo: "postgresql", name: "PostgreSQL 17" }] }],
    ],
    deploys: [
      { target: "화면", steps: [actions, { logo: "cloudflare", name: "Cloudflare Workers" }] },
      { target: "서버", steps: [actions, ghcr, { ...oracle, text: "블루그린" }] },
    ],
  },
  planning: {
    columns: [
      [{ title: "사용자", parts: [{ logo: "discord", name: "Discord", text: "명령어, 이모지 반응" }] }],
      [
        {
          title: "봇 서버",
          isCore: true,
          parts: [
            { logo: "python", name: "discord.py", text: "일정 투표, 보스 공략" },
            { logo: "python", name: "APScheduler", text: "매주 공지 링크 전송" },
            { logo: "server", name: "Oracle Cloud", text: "봇을 켜 두는 서버" },
          ],
        },
      ],
      [{ title: "AI 모델", parts: [{ logo: "googlegemini", name: "Google Gemini", text: "질문에 답하기" }] }],
    ],
  },
} satisfies Record<string, Architecture>;
