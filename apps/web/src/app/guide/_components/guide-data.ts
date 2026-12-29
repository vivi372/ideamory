/**
 * `/guide` 페이지의 7대 핵심 기능 섹션 정적 메타데이터입니다.
 * V32 썸존 옴니바 · 통합 액션 시트 · Gooey 병합 · 지식망 · BYOK/MCP 실기능 기준으로 구성됩니다.
 */
export interface GuideFeatureMeta {
  id:
    | "quick-capture"
    | "action-sheet"
    | "link-preview"
    | "thumb-omnibar"
    | "ai-briefing"
    | "drawer-merge"
    | "graph-and-extend";
  number: string;
  eyebrow: string;
  title: string;
  text: string;
}

export const GUIDE_FEATURES: readonly GuideFeatureMeta[] = [
  {
    id: "quick-capture",
    number: "01",
    eyebrow: "0.1초 퀵 캡처 · @카테고리",
    title: "적자마자 저장, @로 즉시 분류",
    text: "하단 썸존 옴니바에 적고 전송하면 0.1초 만에 저장돼요. 맨 앞에 @카테고리를 붙이면 즉시 분류되고, 지정하지 않아도 AI가 맥락에 맞게 자동 분류합니다.",
  },
  {
    id: "action-sheet",
    number: "02",
    eyebrow: "통합 액션 시트 · 휴지통",
    title: "탭 한 번으로 수정·이동·복구",
    text: "메모 행을 탭하면 통합 액션 시트가 열려요. 복사·옴니바 수정 모드·카테고리 변경·휴지통 이동을 바로 처리하고, 휴지통 메모는 30일간 보관되며 원클릭으로 복구할 수 있습니다.",
  },
  {
    id: "link-preview",
    number: "03",
    eyebrow: "OGP 미리보기 · 앱 공유",
    title: "링크는 깔끔한 카드로 자동 정리",
    text: "URL이 포함된 메모를 저장하거나 Android 앱에서 ‘공유하기 ➔ Ideamory’를 누르면 제목·설명·도메인이 담긴 미리보기 카드가 함께 저장됩니다.",
  },
  {
    id: "thumb-omnibar",
    number: "04",
    eyebrow: "3모드 썸존 옴니바",
    title: "한 손 스와이프로 메모·검색·AI 전환",
    text: "하단 입력창에서 좌우 스와이프, 탭 클릭, 또는 Ctrl+K / Alt+1~3 단축키로 ‘메모 작성 · 하이브리드 검색 · AI 브리핑’ 모드를 즉시 오갈 수 있어요.",
  },
  {
    id: "ai-briefing",
    number: "05",
    eyebrow: "AI 브리핑 · [연결 N] 각주",
    title: "내 메모를 근거로 1장 브리핑",
    text: "AI 모드에서 자연어로 질문하면 내 메모를 바탕으로 핵심 브리핑과 [연결 N] 출처 카드를 정리해 주고, 피드에서도 연결된 메모 시트를 바로 펼쳐볼 수 있어요.",
  },
  {
    id: "drawer-merge",
    number: "06",
    eyebrow: "풀스크린 드로어 · Gooey 병합",
    title: "스와이프로 열고, 닮은 카테고리 합치기",
    text: "화면 왼쪽에서 오른쪽으로 스와이프하면 풀스크린 드로어가 열려요. 유사한 카테고리가 감지되면 상단에 세이지 틸 점이 뜨고, 버튼 한 번으로 액체처럼 자연스럽게 병합됩니다.",
  },
  {
    id: "graph-and-extend",
    number: "07",
    eyebrow: "제텔카스텐 지식망 · BYOK · MCP",
    title: "지식망 탐색부터 내 API 키·MCP 연동까지",
    text: "드로어 하단 ‘지식망’을 누르면 의미 유사도 기반 그래프와 우측 상단 미니맵이 열려요(지식망에서는 옴니바가 작성 전용으로 고정). 설정에서 개인 Gemini API 키(BYOK)·모델 선택과 외부 AI 에이전트용 MCP 키도 관리할 수 있습니다.",
  },
] as const;
