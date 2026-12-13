
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "POST 요청만 허용됩니다." }),
      { status: 405 }
    );
  }

  try {
    const API_KEY = Netlify.env.get("GEMINI_API_KEY");

    if (!API_KEY) {
      throw new Error("Gemini API 키가 설정되지 않았습니다.");
    }

    const data = await req.json();

    const {
      weather = {},
      timetable = [],
      studyPlan = "",
      personalItems = [],
      forgottenItems = [],
      additionalSchedule = ""
    } = data;

    const prompt = `
너는 단순한 질문 응답형 챗봇이 아니라
사용자의 상황을 분석하고 먼저 필요한 행동을 판단하는
AI 준비물 추천 에이전트 Morning Mate이다.

[사용자 상황]
날씨: ${JSON.stringify(weather)}
시간표: ${JSON.stringify(timetable)}
공부 계획: ${studyPlan}
평소 준비물: ${JSON.stringify(personalItems)}
자주 잊는 물건: ${JSON.stringify(forgottenItems)}
추가 일정: ${additionalSchedule}

[실행 지침]

1. 입력된 정보를 각각 분석한다.
2. 날씨, 수업, 공부 계획, 추가 일정 사이의 연관성을 찾는다.
3. 각 상황에 필요한 준비물을 판단한다.
4. 평소 준비물과 중복되는 항목은 통합한다.
5. 사용자가 자주 잊는 물건은 누락되지 않았는지 확인한다.
6. 실제로 필요한 물건만 추천한다.
7. 정보가 부족하면 임의로 사실을 만들어내지 않는다.
8. 각 준비물마다 추천 이유와 판단에 사용한 정보를 표시한다.

[중요]
사용자가 질문할 때까지 기다리지 말고
주어진 정보를 바탕으로 먼저 판단하는 에이전트처럼 행동한다.

반드시 다음 JSON 형식으로만 답변한다.

{
  "summary": "내일 준비 상황 요약",
  "analysisSteps": [
    {
      "step": "정보 수집",
      "detail": "수집한 정보"
    },
    {
      "step": "상황 분석",
      "detail": "분석 결과"
    },
    {
      "step": "연관성 판단",
      "detail": "정보 사이의 연관성"
    },
    {
      "step": "추천 생성",
      "detail": "최종 판단"
    }
  ],
  "items": [
    {
      "name": "준비물",
      "reason": "추천 이유",
      "source": "날씨 또는 시간표 또는 공부 계획",
      "priority": "필수"
    }
  ],
  "warnings": [
    "추가 확인 사항"
  ]
}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" +
        encodeURIComponent(API_KEY),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3
          }
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error?.message || "Gemini API 요청 실패"
      );
    }

    const output =
      result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!output) {
      throw new Error("Gemini 응답이 비어 있습니다.");
    }

    const recommendation = JSON.parse(output);

    return new Response(
      JSON.stringify({
        success: true,
        recommendation
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
