// Sejong Campus: who does each step, a model or plain code. Sources: comments in sejong-campus.mdx.
type PipelineStep = { name: string; text: string; model?: string };

const LANES: { title: string; note: string; steps: PipelineStep[] }[] = [
  {
    title: "공지가 올라오면",
    note: "공지마다 한 번",
    steps: [
      { name: "모으기", text: "게시판을 정해진 시각마다 돌며 새 공지를 가져옵니다." },
      { name: "벡터로 바꾸기", text: "800자씩 나눠, 낱말이 달라도 뜻이 가까운 글을 찾을 수 있게 합니다.", model: "EmbeddingGemma" },
      { name: "조건 읽기", text: "지원 조건, 신청 기간, 장소를 뽑고 근거가 된 문장을 함께 적습니다.", model: "Haiku 5.5" },
      { name: "원문 대조", text: "근거 문장이 원문에 그대로 없으면 그 값을 버립니다." },
    ],
  },
  {
    title: "학생이 물으면",
    note: "질문마다",
    steps: [
      { name: "개인정보 가리기", text: "규칙과 자체 서버의 모델로 가린 질문만 외부 AI에 보냅니다.", model: "Qwen 3.5" },
      { name: "질문 읽기", text: "“이번 주 마감”처럼 날짜나 분야가 들어 있으면 검색 조건으로 바꿉니다.", model: "Haiku 5.5" },
      { name: "찾기", text: "뜻이 가까운 글과 마감일이 맞는 공지를 따로 찾아 합칩니다." },
      { name: "답 쓰기", text: "찾은 자료로만 답하고, 문장마다 출처 번호를 답니다.", model: "Sonnet 5.6" },
      { name: "개인정보 다시 확인", text: "답에 휴대전화 번호나 학번 같은 개인정보가 섞였으면 규칙으로 가립니다." },
      { name: "출처 확인", text: "출처를 하나도 대지 못한 답은 보여 주지 않고, 찾지 못했다고 알립니다." },
    ],
  },
];

export function AiPipeline() {
  return (
    <figure className="my-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {LANES.map(({ title, note, steps }) => (
          <div key={title} className="print-block rounded-xl bg-surface p-4 sm:p-5">
            <p className="text-title font-semibold text-fg">
              {title} <span className="text-meta font-normal text-fg-subtle">{note}</span>
            </p>
            <ol className="mt-4">
              {steps.map(({ name, text, model }) => (
                <li key={name} className="relative border-l-2 border-hairline pb-5 pl-5 last:pb-0">
                  <span aria-hidden className={`absolute top-1.5 -left-[7px] size-3 rounded-full ${model ? "bg-dot" : "bg-fg-subtle"}`} />
                  <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <b className="font-semibold text-fg">{name}</b>
                    <span className="text-meta text-fg-subtle">{model ? <mark className="hl font-semibold">AI · {model}</mark> : "코드"}</span>
                  </p>
                  <p className="mt-0.5 text-[15px] leading-normal text-fg-muted">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 text-meta text-fg-subtle">노란 점은 AI가, 회색 점은 코드가 하는 단계입니다.</figcaption>
    </figure>
  );
}
