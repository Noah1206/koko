# Codex Working Notes

이 파일은 이 프로젝트에서 Codex가 반복해서 겪은 병목, 자주 한 실수, 해결 방법을 기록하는 작업 메모다.

앞으로 이 프로젝트에서 작업을 시작할 때는 먼저 이 파일을 읽고, 같은 문제가 다시 보이면 여기에 업데이트한다.

## Current product 기준

현재 기준 PRD는 **Localingua — Real Korean Dialect Friend App**이다.

가장 중요한 원칙:

> 기능을 많이 만드는 것이 아니라, Harin이라는 부산 AI 친구와 첫 대화하는 경험 하나에 집중한다.

작업 판단 기준:

- Harin과의 첫 대화를 더 살아 있게 만들면 유지한다.
- 첫 대화 경험을 흐리면 제거하거나 숨긴다.
- Stage, quiz, score, 복잡한 curriculum, 여러 지역/캐릭터는 현재 MVP 범위가 아니다.
- Feedback, save phrase, voice affordance는 별도 큰 기능이 아니라 chat 안의 보조 액션으로만 둔다.

## 반복 병목과 해결 방법

### 1. Expo Router 기본 Welcome 화면이 뜨는 문제

증상:

- 브라우저에 `Welcome to Expo`가 뜬다.
- “Start by creating a file in the app directory” 메시지가 보인다.

원인:

- `app/index.tsx` 또는 `app/_layout.tsx`가 없거나, `app/` 폴더가 비어 있다.
- Metro/Expo가 이전 라우트 상태를 캐시하고 있다.

해결:

- `app/_layout.tsx`와 `app/index.tsx` 존재 여부를 먼저 확인한다.
- 파일이 있는데도 Welcome이 뜨면 Expo/Metro 서버를 재시작하고 cache clear를 시도한다.
- 빠른 시각 확인이 우선이면 `preview/index.html` 정적 프리뷰를 사용한다.

### 2. Expo / Metro / TypeScript 명령이 출력 없이 오래 멈추는 문제

증상:

- `pnpm typecheck`, `expo start`, `expo export`가 출력 없이 오래 멈춘다.
- 포트가 열리지 않거나 `curl localhost:8081`이 실패한다.

해결:

- 먼저 프로세스와 포트를 확인한다.

```bash
ps aux | rg 'expo|metro|tsc|pnpm' | rg -v rg
lsof -nP -iTCP:8081 -sTCP:LISTEN
```

- 오래 멈춘 프로세스는 세션을 중단하고 다른 검증으로 우회한다.
- 타입 검증이 hang 되면 최소 문법 검사용으로 TypeScript transpile 검사를 사용한다.

```bash
node -e "const ts=require('typescript'); const fs=require('fs'); const file='app/index.tsx'; const source=fs.readFileSync(file,'utf8'); const out=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.React, module:ts.ModuleKind.ESNext, target:ts.ScriptTarget.ES2020}, reportDiagnostics:true}); const diags=out.diagnostics||[]; console.log(diags.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n') || 'transpile ok')"
```

### 3. React Native fontWeight `"950"` 타입 에러

증상:

- `fontWeight: "950"` 때문에 TypeScript 오류가 많이 발생한다.

원인:

- React Native 타입에서 허용되는 fontWeight 값은 보통 `"100"`~`"900"` 또는 `"bold"` 등이다.

해결:

- `"950"` 대신 `"900"`을 사용한다.
- 디자인상 더 두꺼운 느낌이 필요하면 font size, letter spacing, layout으로 보완한다.

### 4. StyleSheet 타입 에러가 대량으로 퍼지는 문제

증상:

- 하나의 스타일 문제인데 `ViewStyle | TextStyle | ImageStyle` 관련 오류가 수십 개 나온다.

원인:

- 지원되지 않는 스타일 값 하나가 StyleSheet 전체 추론을 망가뜨릴 수 있다.
- 특히 잘못된 `fontWeight`, web-only style, 타입에 없는 값이 원인이 될 수 있다.

해결:

- 에러 첫 부분에서 가장 구체적인 원인 값을 찾는다.
- 대량 에러를 하나씩 고치지 말고, 최초 원인 값부터 고친다.

### 5. 실제 iPhone 앱 실행이 코드 서명/신뢰 문제로 막히는 문제

증상:

- `devicectl device process launch`가 실패한다.
- 메시지에 invalid code signature, inadequate entitlements, profile not trusted가 나온다.

원인:

- iPhone에 설치된 앱이 개발자 프로파일 신뢰 또는 코드 서명 문제로 실행 거부된다.

해결:

- 사용자가 iPhone에서 개발자 앱 신뢰 설정을 해야 한다.
- 당장 화면 확인이 목적이면 Safari로 로컬 프리뷰 URL을 연다.

```bash
xcrun devicectl device process launch \
  --device <DEVICE_ID> \
  --terminate-existing com.apple.mobilesafari \
  --payload-url http://<MAC_LAN_IP>:8090/
```

### 6. iPhone이 잠겨 있어서 devicectl이 실패하는 문제

증상:

- `kAMDMobileImageMounterDeviceLocked`
- developer disk image mount 실패

해결:

- 사용자에게 실제 iPhone 잠금 해제를 요청한다.
- 잠금 해제 후 같은 `devicectl` 명령을 다시 시도한다.

### 7. serve-sim / iOS Simulator 미러가 연결 대기에서 멈추는 문제

증상:

- 사이드바 미러가 `No simulator`, `connecting`, 검은 화면 spinner에서 멈춘다.
- `serve-sim` 서버는 떠 있지만 화면 프레임이 정상 표시되지 않는다.

원인:

- Simulator 자체가 부팅 중 / stuck 상태일 수 있다.
- iOS runtime이 `launchd_sim`, BackBoard, screen surface에서 멈출 수 있다.

해결:

- 먼저 simulator screenshot을 찍어 실제 상태를 확인한다.

```bash
xcrun simctl io <SIM_UDID> screenshot /tmp/sim.png
```

- Simulator가 검은 spinner면 앱 문제가 아니라 Simulator 상태 문제로 본다.
- 빠른 UI 확인이 목적이면 `preview/index.html` 정적 프리뷰를 사이드바에 띄운다.

### 8. 제품 방향이 바뀌었는데 이전 기능을 계속 살리는 문제

증상:

- 새 PRD는 “한 기능 집중”인데 코드에 stage, quiz, score, result, multi-screen flow가 남아 있다.

해결:

- 새 PRD가 들어오면 기존 문서와 충돌하는 부분은 새 PRD를 우선한다.
- 현재 Localingua 기준에서 불필요한 기능은 제거하거나 숨긴다.
- 판단 문장:

> 이 기능이 Harin과의 첫 대화를 더 살아 있게 만드는가?

아니면 현재 MVP에서 제외한다.

## 작업 시작 체크리스트

새 작업을 시작할 때:

1. 이 파일을 읽는다.
2. `mvp_plan.md`의 현재 PRD 기준을 확인한다.
3. 요청이 UI 변경이면 `app/index.tsx`와 `preview/index.html` 중 어느 쪽을 바꿔야 하는지 판단한다.
4. 사이드바 즉시 확인이 필요하면 `preview/index.html`과 `http://localhost:8090/`을 우선 사용한다.
5. 실제 앱 코드 반영이 필요하면 `app/index.tsx`도 함께 업데이트한다.
6. 반복 실수나 새 병목을 발견하면 이 파일에 추가한다.

