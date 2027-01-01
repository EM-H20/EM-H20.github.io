import { Capture, CaseSteps, Clip, Hypothesis, Lessons, Options, Pair, Question, Roles, Step, Versions } from "./parts";

const SRC = "/images/projects/big-brother/case";
const PANEL = { width: 400, height: 410 };
const READS = [
  { ask: "사건이 있는지", how: "띠의 색이 차면 사건" },
  { ask: "무슨 사건인지", how: "사람 실루엣 아이콘과 이름" },
  { ask: "얼마나 급한지", how: "빨강은 코드 0, 노랑은 그 밖" },
  { ask: "어디까지 왔는지", how: "감지, 설명, 종료, 판단 네 칸" },
];

// Big-Brother: redrawing the control-room screen. Sources: comments in big-brother.mdx.
// The recordings show UI only: the CCTV footage behind them is AI Hub's and may not be redistributed.
export function ControlRoomCase() {
  return (
    <CaseSteps>
      <Step n={1} title="맡은 역할" text="관제 화면의 설계와 제품 판단, 검증을 맡았습니다.">
        <Roles
          rows={[
            { part: "관제 화면 (React)", work: "화면 설계 · 제품 판단 · 검증", who: "본인", mine: true },
            { part: "화면 코드 작성", work: "본인 지시로 구현", who: "AI 에이전트" },
            { part: "행동 판별 · VLM · 서버 기반", work: "모델, 영상 융합, 배포", who: "팀원 3명" },
          ]}
        />
      </Step>
      <Step n={2} title="문제" text="분석 화면을 써 본 사람이 한 말입니다. 관제 화면은 드문 사건을 오래 지켜보는 화면이라 피로가 쌓이기 쉽습니다.">
        <Question>
          “심리적으로 어딜 봐야
          <br />할지 모르겠다”
        </Question>
      </Step>
      <Step n={3} title="가설" text="평소에 색이 많으면 경보 색에 둔해진다는 고성능 HMI 설계 원칙을 따랐습니다.">
        <Hypothesis given="평소엔 회색으로 두고 급한 것에만 색을 쓰면" then="무슨 일이 얼마나 급한지 바로 읽힐 것이다" />
      </Step>
      <Step n={4} title="화면 진단" text="정보가 모자란 것이 아니라, 먼저 볼 곳이 없었습니다.">
        <ul className="space-y-2">
          <li className="flex justify-between gap-3">
            <span>필요한 정보</span>
            <b className="font-semibold text-fg">다 있음</b>
          </li>
          <li className="flex justify-between gap-3">
            <span>보여 주는 방식</span>
            <b className="text-right font-semibold text-fg">글자, 숫자, 얇은 줄</b>
          </li>
          <li className="flex justify-between gap-3">
            <span>먼저 볼 곳</span>
            <b className="font-semibold text-fg">
              <mark className="hl">없음</mark>
            </b>
          </li>
        </ul>
      </Step>
      <Step n={5} title="비채택안" text="경고를 언제 끌지 세 가지를 놓고 정했습니다. AI의 “종료”는 그 행동이 영상에 더 안 보인다는 뜻일 뿐입니다.">
        <Options
          rows={[
            { name: "AI가 끝났다고 하면 끄기", why: "현장이 안전하다는 뜻으로 잘못 읽힘" },
            { name: "시간이 지나면 끄기", why: "아무도 못 본 채 사라질 수 있음" },
            { name: "관제원이 판단하면 끄기", why: "사람이 할 일이 남았으면 계속 보임", picked: true },
          ]}
        />
      </Step>
      <Step n={6} title="비포 애프터" text="같은 강도 사건입니다. 작은 글자이던 긴급도를 색 칸으로 키우고, 영상 위에 상태 띠를 새로 넣었습니다.">
        <Pair
          captions={["전: 글자로만 표시", "후: 아이콘과 긴급도"]}
          before={<Clip src={`${SRC}/panel-before`} label="바꾸기 전: 강도 사건이 작은 글자로 표시되는 사건 칸" {...PANEL} />}
          after={<Clip src={`${SRC}/panel-after`} label="바꾼 뒤: 강도 아이콘과 빨간 코드 0 표시가 붙은 사건 칸" {...PANEL} />}
        />
        <figure className="mt-4">
          <Clip src={`${SRC}/strip`} label="영상 위 상태 띠가 이상 없음에서 빨간 강도 확정으로, 다시 판단 필요로 바뀌는 모습" width={640} height={60} />
          <figcaption className="mt-1 text-meta font-semibold text-fg">새로 넣은 상태 띠 (2배속)</figcaption>
        </figure>
      </Step>
      <Step n={7} title="이터레이션" text="HTML 시안을 19판까지 고친 뒤 적용했습니다.">
        <Versions
          rows={[
            { when: "처음", name: "단계에 따라 색", note: "덜 급한 사건도 확정되면 빨강이 됨" },
            { when: "시안", name: "긴급도에 따라 색", note: "빨강은 강도·납치·흉기(코드 0)에만" },
            { when: "적용", name: "판단 전까지 강조 유지", note: "영상에 가려 1px만 보이던 테두리를 영상 위 4px로" },
          ]}
        />
        <Capture
          src={`${SRC}/draft-v19.jpg`}
          alt="19판 시안의 상태 띠 다섯 가지: 이상 없음, 감지, 코드 1 확정, 코드 0 확정, 종료"
          caption="19판 시안의 상태 띠 (예시 데이터). 급해질수록 색이 차고, 끝나도 확인 전에는 테두리가 남음"
          width={1000}
          height={360}
        />
      </Step>
      <Step n={8} title="결과" text="영상 위 띠 하나로 네 가지를 읽습니다. 같은 규칙을 관제 화면, 관제원 창, 사건 이력에도 맞췄습니다.">
        <ol className="space-y-2">
          {READS.map(({ ask, how }, i) => (
            <li key={ask} className="grid grid-cols-[1.5rem_1fr] items-baseline rounded-btn bg-canvas px-3 py-2 sm:grid-cols-[1.5rem_8rem_1fr]">
              <span className="text-fg-subtle tabular-nums">{i + 1}</span>
              <b className="font-semibold text-fg">{ask}</b>
              <span className="col-start-2 text-meta text-fg-subtle sm:col-start-3">{how}</span>
            </li>
          ))}
        </ol>
      </Step>
      <Step n={9} title="레슨런" text="화면을 바꾼 효과는 아직 숫자로 말할 수 없습니다.">
        <Lessons
          fact="기능은 하나도 빼지 않고, 보이는 순서와 색의 뜻만 바꿨습니다."
          reading="오래 지켜보는 화면은 평소에 조용해야 경보가 눈에 띕니다."
          unseen="관제원이 사건을 알아채는 시간이 실제로 줄었는지는 재지 않았습니다."
          next="실제로 쓰게 된다면, 경보가 뜬 뒤 판단 버튼을 누르기까지 걸리는 시간부터 재야 합니다."
        />
      </Step>
    </CaseSteps>
  );
}
