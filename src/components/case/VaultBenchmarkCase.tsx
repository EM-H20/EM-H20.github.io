import { Bars, CaseSteps, Columns, Hypothesis, Lessons, Options, Question, Record, Roles, Step, Versions } from "./parts";

// Second Brain Template: measuring whether the vault makes answers correct. Sources: comments in second-brain-template.mdx.
export function VaultBenchmarkCase() {
  return (
    <CaseSteps>
      <Step n={1} title="맡은 역할" text="혼자 만들고 있습니다. 무엇을 어떻게 잴지도 정했습니다.">
        <Roles
          rows={[
            { part: "볼트 구조 · 벤치마크", work: "설계 · 결과 해석 · 검증", who: "본인", mine: true },
            { part: "코드 작성", work: "본인 지시로 구현", who: "AI 에이전트" },
          ]}
        />
      </Step>
      <Step n={2} title="문제" text="코드에는 무엇을 하는지만 남습니다. 왜 그렇게 정했는지는 AI 에이전트도 답하지 못했습니다.">
        <Question>
          그때 왜
          <br />
          이렇게 정했더라?
        </Question>
      </Step>
      <Step n={3} title="가설" text="경찰과도둑 저장소에서 볼트가 있을 때와 없을 때를 비교하기로 했습니다.">
        <Hypothesis given="결정한 이유를 볼트에 쌓아 두면" then="AI 에이전트가 이유까지 맞게 답할 것이다" />
      </Step>
      <Step n={4} title="유형별 진단" text="문항 31개로 쟀습니다. 아래는 코드만 준 조건의 정확도입니다. 들어가야 할 사실을 미리 적어 두고, 다른 모델이 채점했습니다.">
        <Bars
          rows={[
            { label: "코드 위치", value: "1.0", percent: 100 },
            { label: "기록이 없어 “모름”이 정답", value: "1.0", percent: 100 },
            { label: "과거 이슈 재발", value: "0.80", percent: 80 },
            { label: "결정한 이유", value: "0.0", percent: 0, focus: true, note: "여기서 막힘" },
          ]}
        />
      </Step>
      <Step n={5} title="비채택안" text="1차에서 스킬이 한 번도 자동 실행되지 않아, 부르게 만드는 방법을 질문 27개로 시험했습니다.">
        <Options
          rows={[
            { name: "스킬 설명 고치기", why: "27번 중 10번 실행, 정확도 0.93" },
            { name: "규칙에 “스킬을 부르라” 추가", why: "27번 모두 실행, 정확도 0.96. 입력 토큰은 24% 증가" },
            { name: "지금 규칙 그대로", why: "스킬 없이도 정확도 0.96", picked: true },
          ]}
        />
      </Step>
      <Step n={6} title="비포 애프터" text="같은 질문에 실제로 나온 답에서 첫 문장만 옮겼습니다.">
        <p className="ml-auto w-fit max-w-[90%] rounded-xl bg-inverted px-3 py-2 text-on-inverted">커뮤니티 인기순은 왜 최근 7일 글만 대상으로 해?</p>
        <figure className="mt-3">
          <figcaption className="text-meta text-fg-subtle">전: 코드만</figcaption>
          <blockquote className="mt-1 w-fit max-w-[90%] rounded-xl bg-canvas px-3 py-2">
            이유는 이 작업 폴더 어디에도 적혀 있지 않습니다.
          </blockquote>
        </figure>
        <figure className="mt-3">
          <figcaption className="text-meta font-semibold text-fg">후: 볼트 있음</figcaption>
          <blockquote className="mt-1 w-fit max-w-[90%] rounded-xl bg-canvas px-3 py-2 text-fg">
            시간 감쇠를 쓰면 점수가 조회할 때마다 바뀌어서 커서 페이징과 맞지 않기 때문입니다. 근거는 <mark className="hl whitespace-nowrap">DEC-0039</mark>입니다.
          </blockquote>
        </figure>
        <Record name="knowledge/decisions/DEC-0039" caption="답의 근거가 된 결정 기록. 버린 방법과 이유가 남아 있음 (일부 발췌)">
          <p className="font-semibold text-fg">검토한 대안 (Alternatives)</p>
          <p className="mt-1">
            <b className="font-semibold text-fg">해커뉴스형 시간 감쇠 산식</b>(이슈 #167 시작점) — 점수가 시간 함수라 전체 글 재계산이 필요하고 커서 페이징 정렬에서 비효율적이라 폐기
          </p>
        </Record>
      </Step>
      <Step n={7} title="이터레이션" text="예상과 다른 결과가 나와서, 그 원인을 한 번 더 쟀습니다.">
        <Versions
          rows={[
            { when: "7월", name: "템플릿 공개", note: "효과는 느낌으로만 알고 있었음" },
            { when: "9월", name: "1차 벤치마크", note: "세 조건, 모두 93회 실행. 스킬 자동 실행은 0번" },
            { when: "10월", name: "재측정", note: "스킬을 부르게 해도 정확도는 그대로, 토큰만 증가" },
          ]}
        />
      </Step>
      <Step n={8} title="지표 결과" text="코드만 있을 때(전)와 볼트·스킬·규칙이 모두 있을 때(후)입니다. 없는 파일 경로를 인용한 비율도 8.3%에서 0.8%로 줄었습니다.">
        <Columns
          charts={[
            { label: "전체 정확도", before: 0.71, after: 0.97 },
            { label: "결정한 이유", before: 0, after: 1 },
          ]}
        />
      </Step>
      <Step n={9} title="레슨런" text="볼트는 효과가 있었지만, 스킬에 대한 기대는 틀렸습니다.">
        <Lessons
          fact="볼트가 필요 없는 코드 위치 문항은 모든 조건이 1.0으로 같았습니다. 그래서 다른 차이는 볼트에서 나왔다고 볼 수 있습니다."
          reading="정확도를 올린 것은 스킬이 아니라, 쌓인 기록과 그것을 찾아보게 한 규칙입니다."
          unseen="문항당 1회만 실행해 한두 문항 차이는 우연일 수 있습니다. 정답표는 사람이 다시 검수하지 않았습니다."
          next="문항마다 3회씩 반복해 결과가 유지되는지 봅니다."
        />
      </Step>
    </CaseSteps>
  );
}
