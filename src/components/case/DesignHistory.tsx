import Image from "next/image";

// Sejong Campus home screen, first mockup to the live site. 1–7 are the original mockup files, 8 is the live home.
const VERSIONS = [
  { when: "12월 18일", name: "게시판", note: "목록과 숫자가 또렷한 첫 방향. 이때 이름은 캠퍼스 그래프" },
  { when: "12월 18일", name: "대화창", note: "질문이 가운데 있는 구조. AI 도구와 비슷해 다음 날 버림" },
  { when: "12월 18일", name: "신경세포", note: "관심 분야를 가지로 이음. 기괴해 보여 버림" },
  { when: "12월 19일", name: "지식 그래프", note: "대화창 틀을 버리고 누리집처럼 다시 짬. 지도 안과 견줌" },
  { when: "12월 19일", name: "캠퍼스 지도", note: "그래프 대신 고른 안. 건물은 OpenStreetMap의 실제 좌표" },
  { when: "12월 19일", name: "3D 지도", note: "Three.js로 세우고, 해 위치에 맞춰 그림자를 드리움" },
  { when: "12월 19일", name: "야경", note: "건물 창에 불이 켜지고 행사가 있는 건물이 빛남" },
  { when: "지금", name: "세종캠퍼스 홈", note: "건물 모양을 실제에 맞게 고치고 번호를 붙임" },
];

export function DesignHistory() {
  return (
    <ol className="my-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4">
      {VERSIONS.map(({ when, name, note }, i) => {
        const src = `/images/projects/sejong-campus/design/${i + 1}.jpg`;
        return (
          <li key={name} className="print-block min-w-0">
            <a href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-btn border border-hairline">
              <Image src={src} alt={`${name} 화면 (새 탭에서 크게 보기)`} width={1280} height={800} sizes="(min-width: 768px) 352px, 50vw" className="h-auto w-full" />
            </a>
            <p className="mt-2 text-[15px] leading-snug text-fg-muted">
              <span className="block text-meta text-fg-subtle">{when}</span>
              <b className="font-semibold text-fg">{name}</b>
              <span className="mt-0.5 block text-meta">{note}</span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
