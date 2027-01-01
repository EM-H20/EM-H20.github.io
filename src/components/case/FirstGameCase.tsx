import { UserGrowth } from "@/components/sections/UserGrowth";
import { Bars, Capture, CaseSteps, Clip, Columns, Hypothesis, Lessons, Options, Pair, Question, Roles, Step, Versions } from "./parts";

const CLIP = { width: 260, height: 562 };

// 경찰과도둑: getting people who installed the app to their first game. Sources: comments in cops-and-robbers.mdx.
export function FirstGameCase() {
  return (
    <CaseSteps>
      <Step title="맡은 역할" text="앱의 설계와 결정, 검증을 맡았습니다.">
        <Roles
          rows={[
            { part: "Flutter 앱", work: "설계 · 결정 · 검증", who: "본인", mine: true },
            { part: "앱 코드 작성", work: "본인 지시로 구현", who: "Claude Code" },
            { part: "서버 · 웹사이트", work: "Spring Boot · Next.js", who: "팀원" },
          ]}
        />
      </Step>
      <Step title="문제" text="10월에 앱을 처음 연 사람 열 명 중 여섯은 첫 주에 게임을 하지 않았습니다.">
        <Question>
          설치까지 해 놓고,
          <br />왜 첫 게임은 안 할까?
        </Question>
      </Step>
      <Step title="가설" text="게임 규칙을 모르고, 방 만들기가 번거로워서라고 봤습니다.">
        <Hypothesis given="규칙을 쉽게 알려 주고 방 만들기를 줄이면" then="첫 주에 게임하는 사람이 늘어날 것이다" />
      </Step>
      <Step title="퍼널 진단" text="GA4로 첫 실행, 로그인, 방 입장, 게임 순서를 봤습니다. 7월보다는 나아졌지만 아직 절반이 안 됐습니다.">
        <Bars
          rows={[
            { label: "첫 실행", value: "100%", percent: 100 },
            { label: "7일 안에 게임 (7월)", value: "13%", percent: 13, focus: true },
            { label: "7일 안에 게임 (10월)", value: "40%", percent: 40, focus: true },
          ]}
        />
      </Step>
      <Step title="검토한 방법" text="튜토리얼 시안 세 가지를 비교했습니다. 글보다 그림이 오래 기억된다는 그림 우월성 효과를 근거로 골랐습니다.">
        <Options
          rows={[
            { name: "온보딩 문구 고치기", why: "읽고 넘기는 구조가 그대로" },
            { name: "장마다 눌러 보는 체험", why: "새로 만들 화면이 많음" },
            { name: "3D 지도 연출", why: "글을 안 읽어도 규칙이 보임", picked: true },
          ]}
        />
      </Step>
      <Step title="바꾸기 전과 후" text="글로 읽던 규칙을 지도 위 장면으로 바꾸고, 방 만들기 단계를 줄였습니다.">
        <div className="max-w-80">
          <Pair
            captions={["전: 4장 온보딩", "후: 3D 튜토리얼"]}
            before={<Clip src="/images/projects/cops-and-robbers/case/tutorial-before" label="바꾸기 전: 그림과 설명 글 네 장을 넘기는 온보딩" {...CLIP} />}
            after={<Clip src="/images/projects/cops-and-robbers/case/tutorial-after" label="바꾼 뒤: 도둑이 감옥에 갇히고 동료가 풀어 주는 3D 튜토리얼" {...CLIP} />}
          />
        </div>
        <dl className="mt-4 space-y-1 border-t border-hairline pt-4">
          <div className="flex gap-3">
            <dt className="shrink-0 text-fg-subtle">방 만들기 전</dt>
            <dd>항목 6개를 하나씩 정하고 확인</dd>
          </div>
          <div className="flex gap-3">
            <dt className="shrink-0 text-fg-subtle">방 만들기 후</dt>
            <dd className="font-semibold text-fg">모드, 구역, 최종 확인 3단계</dd>
          </div>
        </dl>
      </Step>
      <Step title="고쳐 온 과정" text="횟수를 바꿔도 불만이 이어져, 알려 주는 방식 자체를 바꿨습니다.">
        <Versions
          rows={[
            { when: "4월", name: "강제 튜토리얼", note: "띄우는 방식을 세 번 바꿔도 “답답하다”" },
            { when: "9월", name: "4장 온보딩", note: "강제는 없앴지만 규칙이 안 전해짐" },
            { when: "11월", name: "3D 튜토리얼", note: "방에 들어오면 규칙을 장면으로" },
          ]}
        />
        <Capture
          src="/images/projects/cops-and-robbers/case/draft-first.jpg"
          alt="3D 튜토리얼 첫 시안의 네 장면: 구역, 추격, 감옥, 탈옥"
          caption="첫 시안: 추격도 위에서 내려다봄 (지도 © OpenStreetMap contributors)"
          width={1200}
          height={600}
        />
        <Capture
          src="/images/projects/cops-and-robbers/case/draft-app.jpg"
          alt="앱에 들어간 3D 튜토리얼의 같은 네 장면"
          caption="앱에 넣은 화면: 추격은 경찰의 눈으로, 도둑 차례는 어둡게"
          width={1200}
          height={600}
        />
      </Step>
      <Step
        title="결과"
        text="앱을 처음 연 사람 중 첫 주에 게임한 사람이 열 명에 넷에서 다섯으로 늘었습니다. 사용자도 12월에 2,000명을 넘었습니다."
      >
        <Bars
          rows={[
            { label: "7일 안에 게임 (10월)", value: "40%", percent: 40 },
            { label: "7일 안에 게임 (11월 1일~12월 25일)", value: "약 50%", percent: 50, focus: true },
          ]}
        />
        <div className="mt-5 border-t border-hairline pt-5 [&>figure]:my-0">
          <UserGrowth />
        </div>
        <div className="mt-5 border-t border-hairline pt-5">
          <p className="mb-4 text-pretty">
            바꾸기 전 30일(10월 6일~11월 4일)과 바꾼 뒤 44일(11월 6일~12월 19일)의 비교입니다. 새 사용자가 몰린 12월 20일부터 31일까지는 하루
            평균 24판이었습니다.
          </p>
          <Columns
            charts={[
              { label: "하루 평균 게임", unit: "판", before: 1.3, after: 4.2 },
              { label: "하루 평균 참가", unit: "명", before: 7.1, after: 23.9 },
            ]}
          />
        </div>
      </Step>
      <Step title="배운 점" text="숫자가 올랐다고 모두 제가 바꾼 덕분이라고 보지는 않습니다.">
        <Lessons
          fact="첫 주에 게임한 비율이 40%에서 약 50%로, 하루 평균 게임이 1.3판에서 4.2판으로 늘었습니다."
          reading="규칙과 방 만들기가 쉬워진 것이 도움이 됐다고 봅니다. 해외에서 술래잡기 앱이 유행해 시장이 커진 영향도 있습니다."
          unseen="같은 시기에 나간 구역 축소와 새 게임 모드, 11월 10일 QA 모임의 영향은 나눠 보지 못했습니다. 12월 20일부터 새 사용자가 몰린 까닭도 아직 확인하지 못했습니다."
          next="절반은 아직 첫 주에 게임하지 않습니다. 로그인 전에 그만두는 사람이 가장 많아, 다음에는 로그인 단계를 살펴봅니다."
        />
      </Step>
    </CaseSteps>
  );
}
