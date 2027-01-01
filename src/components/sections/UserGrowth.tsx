// Users of 경찰과도둑 who have not left, from the first store release. No records exist between the release and June 18.
const RECORDS: [date: string, users: number][] = [
  ["2026-04-05", 0], ["2026-06-18", 156], ["2026-06-19", 164], ["2026-06-21", 171], ["2026-06-23", 176], ["2026-07-01", 183],
  ["2026-08-04", 287], ["2026-08-13", 300], ["2026-09-27", 502], ["2026-10-12", 620], ["2026-10-19", 666], ["2026-10-21", 670],
  ["2026-10-28", 768], ["2026-10-31", 788], ["2026-11-03", 810], ["2026-11-05", 826], ["2026-11-08", 861], ["2026-11-10", 877],
  ["2026-11-12", 890], ["2026-11-14", 915], ["2026-11-19", 982], ["2026-11-24", 1030], ["2026-11-30", 1127], ["2026-12-29", 1987],
  ["2026-12-30", 2048], ["2027-01-01", 2297],
];
const MARKS = [
  { date: "2026-09-27", label: "500명", when: "9월" },
  { date: "2026-11-24", label: "1,000명", when: "11월" },
  { date: "2026-12-30", label: "2,000명", when: "12월" },
];

const day = (date: string) => Date.parse(date) / 86_400_000;
const START = day(RECORDS[0][0]);
const [LAST_DATE, LAST_USERS] = RECORDS[RECORDS.length - 1];
const SPAN = day(LAST_DATE) - START;
const x = (date: string) => ((day(date) - START) / SPAN) * 100;
const y = (users: number) => 100 - (users / LAST_USERS) * 100;
const LINE = RECORDS.map(([date, users]) => `${x(date).toFixed(2)},${y(users).toFixed(2)}`).join(" ");

export function UserGrowth() {
  return (
    <figure className="print-block my-6">
      <p className="font-display text-[22px] leading-snug font-bold text-fg">
        첫 1,000명까지 약 7개월 반,
        <br />
        다음 1,000명은 <mark className="hl">약 40일</mark>
      </p>
      <div
        role="img"
        aria-label="2026년 4월 출시 뒤 사용자 수 그래프. 9월에 500명, 11월에 1,000명, 12월에 2,000명을 넘었습니다."
        className="relative mt-10 mr-2 h-52 border-b border-hairline"
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible text-fg">
          <polyline points={LINE} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {MARKS.map(({ date, label, when }) => (
          <div key={date} className="absolute" style={{ left: `${x(date)}%`, top: `${y(RECORDS.find(([d]) => d === date)![1])}%` }}>
            <span className="absolute size-3 -translate-1/2 rounded-full border-2 border-fg bg-dot" />
            <span className="absolute right-3 bottom-1 text-meta whitespace-nowrap text-fg-subtle">
              {when} <b className="font-semibold text-fg">{label}</b>
            </span>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-meta text-fg-subtle">
        <span>2026.04 출시</span>
        <span>2027.01</span>
      </figcaption>
    </figure>
  );
}
