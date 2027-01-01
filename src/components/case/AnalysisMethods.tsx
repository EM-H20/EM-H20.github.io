// Sejong Campus: the analyses run on past notices, and the ones left out. Sources: comments in sejong-campus.mdx.
const GROUPS: { title: string; rows: { name: string; text: string; result?: string }[] }[] = [
  {
    title: "써 본 분석",
    rows: [
      { name: "시계열 예측", text: "최근 1년, 3년, 5년, 전체 기록의 가운데 날짜와 지수평활로 다음 게시일을 추정", result: "작년 날짜 그대로보다 낫다고 할 방법이 없었음" },
      { name: "기간을 나눈 검증", text: "14가지 계산법을 2016~2022년 기록에서 고르고, 2023~2025년 기록으로 확인", result: "작년 날짜가 뽑혔고 79%. 기준 80%에 1건 모자람" },
      { name: "AR 모형과 로지스틱 회귀", text: "날짜를 고쳐 계산하는 법과 맞히기 쉬운 공지를 고르는 법을 비교", result: "최근 3번의 날짜 차이가 14일 이하인 공지만 고르는 단순한 규칙을 채택" },
      { name: "군집분석", text: "제목을 BGE-M3로 벡터로 바꾸고, 뜻이 비슷한 제목을 같은 공지로 묶음", result: "정확도 93%는 그대로, 알려 줄 수 있는 공지는 53개에서 62개로 늘어남" },
      { name: "장학 종류별 비교", text: "외부 재단, 교내, 국가 장학금의 정확도를 견줌", result: "88%, 77%, 60%. 건수가 적어 결론은 내리지 않음" },
    ],
  },
  {
    title: "검토하고 뺀 분석",
    rows: [
      { name: "인과추론", text: "원인을 찾는 방법이라 날짜를 맞히는 질문과 맞지 않음. 추천 덕분에 지원이 늘었는지는 사용 기록이 쌓이면 볼 수 있음" },
      { name: "ARIMA, VAR, GARCH", text: "공지 하나가 1년에 한두 번이라 기록이 너무 적음" },
      { name: "분산분석과 사후검정", text: "계산법끼리 비교하려 했지만 공지가 15개뿐이라, 미리 정한 20개에 못 미쳐 검정하지 않음" },
    ],
  },
];

export function AnalysisMethods() {
  return (
    <div className="my-6 space-y-4">
      {GROUPS.map(({ title, rows }) => (
        <div key={title} className="rounded-xl bg-surface p-4 sm:p-5">
          <p className="text-title font-semibold text-fg">{title}</p>
          <dl className="mt-2 divide-y divide-hairline">
            {rows.map(({ name, text, result }) => (
              <div key={name} className="print-block gap-x-5 py-3 last:pb-0 sm:grid sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold text-fg">{name}</dt>
                <dd className="mt-0.5 text-[15px] leading-normal text-fg-muted sm:mt-0">
                  {text}
                  {result && <b className="mt-1 block font-semibold text-fg">{result}</b>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
