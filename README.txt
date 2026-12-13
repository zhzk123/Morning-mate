MORNING MATE — AI Agent Prototype v2

구성
- index.html: 에이전트 실행 과정 시각화 화면
- netlify/functions/recommend.mjs: Gemini API 서버 함수
- netlify.toml: Netlify 설정

추가된 기능
1. 실행 단계 표시: 정보 수집 → 상황 분류 → 연관성 판단 → 추천 생성
2. 날씨, 시간표, 공부 계획, 추가 일정 통합 분석
3. 기본 준비물 기억: 브라우저 localStorage에 저장
4. 준비물별 판단 근거 표시
5. 아침 최종 확인 체크리스트

배포
1. ZIP을 압축 해제하고 내부 파일을 GitHub 저장소 최상위에 업로드합니다.
2. Netlify에서 GitHub 저장소를 Import 합니다.
3. Netlify 환경 변수에 GEMINI_API_KEY를 추가합니다.
4. 재배포한 뒤 사이트에서 테스트합니다.

보안
- API 키는 Netlify 환경 변수 GEMINI_API_KEY에만 저장합니다.
- API 키를 index.html 또는 GitHub에 올리지 마세요.

모델
- 기본 모델 ID: gemini-3.5-flash-lite
- 계정에서 해당 모델을 사용할 수 없다면 recommend.mjs의 model 값을 Google AI Studio에서 사용 가능한 모델 ID로 변경하세요.

한계
- 날씨 자동 조회, 시간표 자동 연동, 푸시 알림은 아직 구현하지 않았습니다.
- 실행 단계 표시는 처리 과정을 사용자가 이해하기 쉽게 시각화한 것입니다. 추천과 판단 요약은 실제 Gemini 응답입니다.
- 사용자 기본 준비물은 해당 브라우저 기기에만 저장됩니다.
