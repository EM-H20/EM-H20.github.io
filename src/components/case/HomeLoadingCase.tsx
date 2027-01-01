import Image from "next/image";
import { Bars, CaseSteps, Columns, Hypothesis, Lessons, Options, Pair, Question, Record, Roles, Step, Versions } from "./parts";

const TEST_NAME = "추천 문제가 늦어도 홈은 기다리지 않는다 (#676)";
const TEST_RUNS = [
  { when: "수정 전", lines: [`-1: ${TEST_NAME} [E]`, "TimeoutException: Future not completed"], result: "Some tests failed." },
  { when: "수정 후", lines: [`+0: ${TEST_NAME}`], result: "+1: All tests passed!" },
];

// Replays the measured wait over a real screenshot: the skeleton covers it for 2476 ms or 191 ms of each 5 s loop.
function HomeReplay({ side }: { side: "before" | "after" }) {
  return (
    <div className="relative overflow-hidden rounded-btn border border-hairline">
      <Image
        src="/images/projects/passql/gallery/1.jpg"
        alt={side === "before" ? "바꾸기 전: 홈이 2.5초 동안 빈 화면으로 보임" : "바꾼 뒤: 홈이 0.2초 만에 보임"}
        width={276}
        height={600}
        className="h-auto w-full"
      />
      <div aria-hidden className={`home-wait home-wait-${side} absolute inset-x-0 top-[13%] bottom-[9%] space-y-[6%] bg-[#fff] p-[6%]`}>
        {["h-[7%] w-2/3", "h-[24%]", "h-[24%]", "h-[14%]", "h-[12%]"].map((size, i) => (
          <div key={i} className={`rounded-btn bg-[#e9e9ee] ${size}`} />
        ))}
      </div>
    </div>
  );
}

// passQL: the home screen that stayed empty for 2.5 s. Sources: comments in passql.mdx.
export function HomeLoadingCase() {
  return (
    <CaseSteps>
      <Step n={1} title="맡은 역할" text="원인을 좁히고, 고친 결과를 재는 일을 맡았습니다.">
        <Roles
          rows={[
            { part: "웹 · 앱 화면", work: "원인 분석 · 결정 · 검증", who: "본인", mine: true },
            { part: "화면 코드 작성", work: "본인 지시로 구현", who: "AI 에이전트" },
            { part: "서버 · AI", work: "문제 생성, 추천 API", who: "팀원" },
          ]}
        />
      </Step>
      <Step n={2} title="문제" text="앱을 켜면 홈이 3.5~4초 동안 내용 없이 자리만 잡힌 화면(스켈레톤)으로 보였습니다.">
        <Question>
          앱을 켰는데,
          <br />왜 홈이 비어 있을까?
        </Question>
      </Step>
      <Step n={3} title="가설" text="가장 늦게 오는 맨 아래 섹션이 화면 전체를 붙잡고 있다고 봤습니다.">
        <Hypothesis given="맨 아래 추천 문제를 기다리지 않으면" then="나머지 홈은 바로 뜰 것이다" />
      </Step>
      <Step n={4} title="병목 진단" text="홈은 세 묶음이 모두 와야 그려졌습니다. 추천 문제는 등급을 확인한 뒤에 요청해서 가장 늦었습니다.">
        <Bars
          rows={[
            { label: "인사말·일정, 학습 현황", value: "약 0.2초", percent: 8 },
            { label: "추천 문제", value: "약 2.5초", percent: 100, focus: true, note: "여기서 막힘" },
          ]}
        />
      </Step>
      <Step n={5} title="비채택안" text="한 번에 다 고치지 않고, 위험이 적은 것부터 했습니다.">
        <Options
          rows={[
            { name: "지난 데이터를 저장해 먼저 보여 주기", why: "계정을 바꾸면 지우는 처리까지 필요해 다음 단계로" },
            { name: "추천 문제를 따로 채우기", why: "이미 홈에 있던 방식이고, 맨 아래라 화면이 안 밀림", picked: true },
          ]}
        />
      </Step>
      <Step n={6} title="비포 애프터" text="실제 홈 화면 위에 측정한 시간을 그대로 재현했습니다. 녹화한 영상은 아닙니다.">
        <div className="max-w-80">
          <Pair captions={["전: 2.5초 뒤", "후: 0.2초 뒤"]} before={<HomeReplay side="before" />} after={<HomeReplay side="after" />} />
        </div>
      </Step>
      <Step n={7} title="이터레이션" text="고친 뒤에는 같은 문제가 돌아오지 않게 막았습니다.">
        <Versions
          rows={[
            { when: "처음", name: "세 묶음을 모두 기다림", note: "가장 느린 추천 문제가 전체를 지연" },
            { when: "1단계", name: "추천 문제 분리", note: "두 묶음이 오면 홈을 먼저 표시" },
            { when: "고정", name: "회귀 테스트", note: "추천이 안 끝나도 홈이 뜨는지 확인. 수정 전 코드에서는 실패" },
          ]}
        />
        <Record name="learning_refresh_test.dart" caption="같은 테스트를 수정 전과 후의 코드에서 돌린 출력 (경로와 시각 줄임)">
          <div className="space-y-3 font-mono text-[12px] [overflow-wrap:anywhere]">
            {TEST_RUNS.map(({ when, lines, result }) => (
              <div key={when}>
                <p className="text-fg-subtle"># {when}</p>
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="font-semibold text-fg">{result}</p>
              </div>
            ))}
          </div>
        </Record>
      </Step>
      <Step n={8} title="지표 결과" text="홈 내용이 뜨기까지 걸린 시간입니다. iPhone 16 Pro 시뮬레이터 디버그 빌드에서 운영 API로 10회씩 쟀습니다.">
        <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.2fr]">
          <p className="font-display text-[34px] leading-tight font-bold text-fg">
            <mark className="hl">-92%</mark>
          </p>
          <div className="[&>div]:grid-cols-1">
            <Columns charts={[{ label: "홈 표시 평균", unit: "ms", before: 2476, after: 191 }]} />
          </div>
        </div>
      </Step>
      <Step n={9} title="레슨런" text="실제 처리 시간이 같아도, 기다리는 시간은 줄일 수 있습니다.">
        <Lessons
          fact="홈 표시는 2476ms에서 191ms로 줄었고, 추천 문제는 그대로 약 2.5초 뒤에 붙습니다."
          reading="첫 화면이 늦으면, 가장 느린 섹션이 전체를 붙잡고 있는지부터 봐야 합니다."
          unseen="앱을 껐다 켠 것이 아니라 핫 리스타트로 재서, 앱 시작 단계의 시간은 빠져 있습니다."
          next="지난 데이터를 먼저 보여 주는 방식과, 추천 문제 자체가 느린 서버 쪽 원인을 봅니다."
        />
      </Step>
    </CaseSteps>
  );
}
