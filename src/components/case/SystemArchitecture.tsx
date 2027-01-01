// Sejong Campus: what runs where, redrawn from the two hackathon decks to match v0.92.1. Sources: comments in sejong-campus.mdx.
import Image from "next/image";

type Layer = { title: string; note: string; items: { name: string; text: string }[]; down?: string };

const IMAGE = "/images/projects/sejong-campus/case/architecture.png";

const LAYERS: Layer[] = [
  {
    title: "화면",
    note: "학생과 운영자가 보는 곳",
    items: [
      { name: "웹", text: "Next.js 16 · React 19" },
      { name: "앱", text: "Flutter" },
      { name: "관리자 웹", text: "Next.js 16" },
    ],
    down: "서버의 API만 부릅니다",
  },
  {
    title: "서버",
    note: "Spring Boot 4 · Java 21",
    items: [
      { name: "PostgreSQL", text: "공지, 회원 정보, 벡터" },
      { name: "Redis", text: "선착순 신청의 순번" },
      { name: "RabbitMQ", text: "실시간 채팅" },
    ],
    down: "읽을 글을 보내고, 읽은 결과와 모은 공지를 받습니다",
  },
  {
    title: "AI 워커",
    note: "FastAPI · Python 3.13",
    items: [
      { name: "모으고 읽기", text: "공지 수집, 지원 조건 뽑기" },
      { name: "벡터로 바꾸기", text: "공지와 질문의 임베딩" },
      { name: "답하기", text: "개인정보 가리기, 답 쓰기" },
    ],
    down: "필요할 때 바깥을 부릅니다",
  },
  {
    title: "바깥",
    note: "가져오는 곳과 AI 모델",
    items: [
      { name: "게시판", text: "학교 게시판 74곳과 링커리어" },
      { name: "자체 AI 서버", text: "임베딩, 개인정보 찾기" },
      { name: "Claude API", text: "공지 읽기, 답 쓰기" },
    ],
  },
];

export function SystemArchitecture() {
  return (
    <figure className="my-6">
      <a href={IMAGE} target="_blank" rel="noreferrer" className="print-block block rounded-xl border border-hairline bg-[#fff] p-2 sm:p-4">
        <Image src={IMAGE} alt="세종캠퍼스 시스템 구조도. 웹과 앱, 관리자 웹이 Spring Boot 서버를 부르고, 서버는 PostgreSQL, Redis, RabbitMQ를 쓰며 FastAPI AI 워커와 주고받는다. AI 워커는 게시판 75곳, Ollama, Claude를 부른다. 배포는 GitHub Actions, Docker, Traefik을 거쳐 자체 서버로 간다" width={2592} height={1200} className="h-auto w-full" />
      </a>
      {/* 휴대폰에서는 그림 속 글자가 작아 같은 내용을 글로도 보여 준다 */}
      <ol className="mt-4 sm:hidden">
        {LAYERS.map(({ title, note, items, down }) => (
          <li key={title} className="print-block">
            <div className="rounded-xl bg-surface p-4">
              <p className="text-title font-semibold text-fg">
                {title} <span className="text-meta font-normal text-fg-subtle">{note}</span>
              </p>
              <ul className="mt-3 grid gap-2">
                {items.map(({ name, text }) => (
                  <li key={name} className="rounded-btn border border-hairline bg-canvas px-3.5 py-2.5">
                    <b className="block font-semibold text-fg">{name}</b>
                    <span className="block text-meta text-fg-muted">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
            {down && (
              <p className="flex items-center gap-2 py-2 pl-5 text-meta text-fg-muted">
                <span aria-hidden className="text-fg-subtle">↓</span>
                {down}
              </p>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-meta text-fg-subtle">본선 발표 자료의 구조도를 2027년 1월 구성에 맞춰 고쳤습니다. 누르면 크게 볼 수 있습니다. 수집하는 75곳은 학교 게시판 74곳과 링커리어이고, 2026년 12월 24일 기준입니다.</figcaption>
    </figure>
  );
}
