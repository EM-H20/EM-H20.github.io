import { Bars, Capture, CaseSteps, Columns, Hypothesis, Lessons, Options, Question, Record, Roles, Step, Versions } from "./parts";

// Sejong Campus: can past notices tell when the next one comes? Sources: comments in sejong-campus.mdx.
export function NoticeForecastCase() {
  return (
    <CaseSteps>
      <Step n={1} title="맡은 역할" text="실험을 설계하고, 확인할 게시판의 결과를 보기 전에 합격 기준을 정했습니다.">
        <Roles
          rows={[
            { part: "예측 실험", work: "질문 · 기준 · 결론", who: "본인", mine: true },
            { part: "분석 코드 작성", work: "본인 지시로 구현", who: "AI 에이전트" },
            { part: "서비스 적용", work: "홈 화면 반영, 정확도 재측정", who: "팀원" },
          ]}
        />
      </Step>
      <Step n={2} title="문제" text="해마다 올라오는 공지도, 학생은 올라온 뒤에야 알 수 있어 준비할 시간이 짧았습니다.">
        <Question>
          작년에도 올라온 공지인데,
          <br />
          올해는 언제 올라올지 미리 알려 줄 수 없을까?
        </Question>
      </Step>
      <Step n={3} title="가설" text="오래된 기록은 지금과 다를 테니, 최근 기록만 쓰는 편이 낫다고 봤습니다.">
        <Hypothesis given="최근 3년 기록만 쓰면" then="전체 기록을 쓸 때보다 날짜를 덜 틀릴 것이다" />
      </Step>
      <Step n={4} title="계산법별 진단" text="장학 공지 15개의 2026년 날짜를 맞혀 봤습니다. 14일 안에 맞힌 비율입니다.">
        <Bars
          rows={[
            { label: "작년 날짜 그대로", value: "67%", percent: 67 },
            { label: "최근 3년", value: "67%", percent: 67, focus: true, note: "전체와 같음" },
            { label: "최근 5년", value: "87%", percent: 87 },
            { label: "전체 기록", value: "67%", percent: 67 },
          ]}
        />
        <p className="mt-4">
          가설은 틀렸습니다. 최근 5년이 높아 보이지만 <b className="font-semibold text-fg">15개 중 3개 차이</b>라, 더 낫다고 결론 내리지 않았습니다.
        </p>
      </Step>
      <Step n={5} title="비채택안" text="날짜를 더 잘 계산하는 대신, 날짜가 일정한 공지만 고르기로 했습니다.">
        <Options
          rows={[
            { name: "최근 해에 가중치 주기", why: "14가지를 시험했지만 작년 날짜 그대로보다 나은 것이 없었음" },
            { name: "ARIMA 같은 시계열 모델", why: "공지 하나가 1년에 한두 번이라 학습할 자료가 너무 적음" },
            { name: "날짜가 일정한 공지만 알려 주기", why: "최근 3번의 게시일 차이가 14일 이하인 것만 작년 날짜로 예측", picked: true },
          ]}
        />
      </Step>
      <Step n={6} title="비포 애프터" text="전에는 공지가 올라온 뒤에만 보였습니다. 지금은 홈에서 “지난번에는 1월 19일에 올라왔어요”처럼 미리 알려 줍니다.">
        <Capture
          src="/images/projects/sejong-campus/case/soon.jpg"
          alt="홈의 곧 올라올 공지: 지난 게시일과 그 전 두 해의 날짜를 함께 보여 줌"
          caption="2027년 1월 1일 세종캠퍼스 홈. 날짜를 단정하지 않고 지난 게시일을 근거로 보여 줌 (화면은 팀원이 구현)"
          width={1200}
          height={750}
        />
      </Step>
      <Step n={7} title="이터레이션" text="합격 기준은 14일 안에 80% 이상, 알려 줄 공지 20개 이상입니다. 게시판을 바꿔 가며 확인했습니다.">
        <Versions
          rows={[
            { when: "장학", name: "방법을 고르는 데만 사용", note: "여기서 정한 값은 다음 게시판에서 바꾸지 않음" },
            { when: "국제", name: "불합격: 87%, 공지 11개", note: "비율은 넘었지만 공지가 20개에 못 미침" },
            { when: "학사", name: "합격: 93%, 공지 62개", note: "제목이 조금 바뀐 공지도 벡터로 묶은 뒤, 처음 보는 게시판에서 한 번만 확인" },
            { when: "적용", name: "학사 공지만 홈에 반영", note: "장학은 팀원 재측정에서도 67.5%라 넣지 않음" },
          ]}
        />
        <Record name="docs/experiments/recurring-notice.md" caption="국제교류 게시판 결과를 보기 전에 적어 둔 규칙 (일부 발췌)">
          <p className="font-semibold text-fg">80% 이상, 공지 20개 미만</p>
          <p className="mt-1">합격으로 보지 않는다. 아직 안 본 다른 게시판 하나로 같은 값을 다시 확인하고 그렇게 적는다.</p>
        </Record>
      </Step>
      <Step n={8} title="지표 결과" text="작년 날짜를 모두 쓸 때(전)와 골라서 알려 줄 때(후)입니다. 학사 공지 최근 4년으로 팀원이 다시 쟀고, 예측했는데 올라오지 않은 공지도 틀린 것으로 셌습니다.">
        <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.2fr]">
          <p className="font-display text-[34px] leading-tight font-bold text-fg">
            <mark className="hl">85.9%</mark>
            <span className="mt-1 block font-sans text-meta font-normal text-fg-subtle">예측 92건 중 79건이 14일 안</span>
          </p>
          <div className="[&>div]:grid-cols-1">
            <Columns charts={[{ label: "14일 안에 맞힌 비율", unit: "%", before: 73.2, after: 85.9 }]} />
          </div>
        </div>
      </Step>
      <Step n={9} title="레슨런" text="정확도는 무엇을 세느냐에 따라 달라집니다.">
        <Lessons
          fact="제 실험의 93%는 실제로 올라온 공지만 센 값입니다. 올라오지 않은 예측까지 세면 85.9%입니다."
          reading="학생은 예고만 보고 기다릴 수도 있으니, 팀원이 잰 값이 학생이 겪을 정확도에 더 가깝습니다."
          unseen="모두 지난 자료로 되짚어 잰 값입니다. 같은 자료를 여러 번 봤고, 2016년부터 세면 77.8%입니다."
          next="팀에서 앞으로 올라올 공지 8건의 예측을 미리 적어 두었습니다. 2027년 3월에 실제 날짜와 견줍니다."
        />
      </Step>
    </CaseSteps>
  );
}
