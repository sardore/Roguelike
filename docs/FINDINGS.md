# FINDINGS — 구조 정리 중 발견한 버그·기획 의문

구조 정리는 동작을 바꾸지 않는다. 아래 항목은 **고치지 않고 기록만** 했다. 예외로 고친 것은 "처리"에 적었다.
상태: `보존` = V40 동작을 그대로 유지, `수정` = 이번 작업에서 바뀜(사유 명시), `판단 필요` = 사용자 결정 대기.

| ID | 영역 | 내용 | 상태 |
|---|---|---|---|
| F-01 | 세이브·타이틀 | 브랜치(예: 2층 수로) 안에서 저장된 진행을 불러오면, 부팅 직후 `계속` 버튼이 비활성(`noSave`)으로 표시됐다. 원인: `RunLifecycle.refreshContinue()`가 부팅 중에만 불렸는데, 브랜치 세이브 검증이 읽는 `BRANCH_DEFS105`가 파일 뒤쪽 `const`라 그 시점에는 초기화 전이어서(`Cannot access … before initialization`) 검증이 거부했다. | **수정 → F-21로 대체**: 처음 수정은 부팅이 끝난 지점(`__MANRU_RUNTIME_START57__.start()` 뒤)에서 `계속` 버튼을 한 번 더 평가하는 것이었다(검증 로직은 그대로). 이것은 같은 판정의 두 번째 장치였다. F-21에서 원인(`BRANCH_DEFS105`가 판정보다 뒤에 선언됨)을 고치면서 이 재확인을 삭제했다. 지금은 로드 중 판정 하나가 결과를 정한다. |
| F-02 | 생성·부적 | 일반층 생성 경로(`10-runtime.js` V40 16046행)의 `try{biasItems94?.()}catch(_){}`는 다른 IIFE 구획 안의 지역 함수 `biasItems94`를 부른다. 그 이름이 보이지 않아 `ReferenceError`가 나고 빈 `catch`가 삼키므로, 이 경로의 아이템 편중 배치는 한 번도 실행되지 않았다. | **삭제 완료**: 닿지 않던 호출·분기를 지웠다(biasItems94 함수 자체는 다른 곳에서 쓰이므로 남는다). 동작 불변 확인: 삭제 직후 기준선 105개 항목이 V40과 동일했고, 층별 독립 생성(`floorsind`, 25개 층의 지도·아이템·몬스터·방)도 V40과 동일했다. |
| F-03 | 생성·문/창 | V40 16452행 `try{normalizeDoors86?.();sanitizeWindows88?.()}catch(_){ }`도 같은 이유로 실행되지 않는다. 문 정규화·창 정리가 이 시점에는 적용되지 않았다. | **삭제 완료**: 닿지 않던 호출·분기를 지웠다(normalizeDoors86·sanitizeWindows88 함수 자체는 다른 곳에서 쓰이므로 남는다). 동작 불변 확인: 삭제 직후 기준선 105개 항목이 V40과 동일했고, 층별 독립 생성(`floorsind`, 25개 층의 지도·아이템·몬스터·방)도 V40과 동일했다. |
| F-04 | 생성·잠금 | V40 16040행 `typeof validLockPlan96!=='function'||validLockPlan96()`는 함수가 보이지 않아 늘 `true`다. 이 경로에서는 잠금 계획 검증이 생략된다. | **삭제 완료**: 닿지 않던 호출·분기를 지웠다(validLockPlan96 함수 자체는 다른 곳에서 쓰이므로 남는다). 동작 불변 확인: 삭제 직후 기준선 105개 항목이 V40과 동일했고, 층별 독립 생성(`floorsind`, 25개 층의 지도·아이템·몬스터·방)도 V40과 동일했다. |
| F-05 | 감정·조사창 | V40 17625·17626행의 조사창은 `typeof sanitize56==='function'?sanitize56(text):text`로 미감정 물약·부적 이름을 가리려 하지만, `sanitize56`이 다른 구획의 지역 함수라 늘 원문을 쓴다. 미감정 아이템의 실제 이름이 조사창 본문·제목에 노출될 수 있다. | **삭제 완료**: 닿지 않던 호출·분기를 지웠다(sanitize56 함수 자체는 다른 곳에서 쓰이므로 남는다). 동작 불변 확인: 삭제 직후 기준선 105개 항목이 V40과 동일했고, 층별 독립 생성(`floorsind`, 25개 층의 지도·아이템·몬스터·방)도 V40과 동일했다. |
| F-06 | 복귀 렌더 | V40 12366·12367행(안드로이드 백그라운드 복귀 처리)의 `typeof P47!=='undefined'`, `typeof PERF49!=='undefined'`는 늘 거짓이다. 복귀 시 렌더 캐시 무효화가 일어나지 않는다. | **삭제 완료**: 닿지 않던 호출·분기를 지웠다(P47·PERF49 함수 자체는 다른 곳에서 쓰이므로 남는다). 동작 불변 확인: 삭제 직후 기준선 105개 항목이 V40과 동일했고, 층별 독립 생성(`floorsind`, 25개 층의 지도·아이템·몬스터·방)도 V40과 동일했다. |
| F-07 | 몬스터 그림 | 몬스터 스프라이트 분기(V40 20755행 `else if(/천수 아수라/.test(n))drawSpiritMonster1011(q,m,p,'angel')`)가 어디에도 정의되지 않은 `drawSpiritMonster1011`을 부른다. 이 분기를 타면 `ReferenceError`가 난다. | **수정(사용자 결정)**: 이 분기는 QA 전용 배우 갤러리(`actorGallery1022`/`monsterSprite1011`, `src/qa/qa.js`)에만 있었고, 출시 게임은 `render.js`의 `monsterCanvas`(`ACTOR_SPEC['천수 아수라']`, `case'asura'`)로 아수라를 정상 그린다. 없는 `drawSpiritMonster1011` 호출을 지우고 갤러리도 게임과 같은 `monsterCanvas(m,0)` 그림을 쓰도록 바꿨다. |
| F-08 | 화면 크기 | `window.addEventListener('resize',syncGameViewport)`가 초기화 시점의 **원래** `syncGameViewport`를 값으로 붙잡는다. 나중에 v4.9 구획이 `syncGameViewport`를 다시 정의해도 리스너는 바뀌지 않는다. 그래서 창 크기가 바뀔 때는 옛 동기화(DPR 최대 2, `ClientEnvironment.refresh('viewport')` 호출)가 돌고, 회전(`orientationchange`)·다른 호출에서는 새 동기화(모바일 DPR 1, 렌더 더티 플래그)가 돈다. 구조 정리에서는 옛 것을 `syncViewportOnWindowResize`라는 이름으로 남겨 두 동작을 그대로 보존했다. | 보존 · 판단 필요 |
| F-09 | QA 브리지 | 출시 코드에 QA·감사용 전역이 섞여 있었다. 이름이 아니라 "게임 코드가 읽는가"로 판정해(`docs/BRIDGES.md`) 게임이 읽는 멤버 약 40개는 직접 호출로 바꾸고, 나머지 QA 전용 코드(감사·샘플·스냅샷·진단 전역과 그것만 쓰는 함수)는 `src/qa/qa.js`로 옮겼다. 이 파일은 `npm run build:qa`(`dist-qa/`)에서만 런타임 클로저 끝의 표식 자리에 들어간다. 단일 HTML·앱에는 실리지 않는다. 디버그 전장 버튼과 `__MANRU_DEBUG__`·`__MANRU_DEBUG_BATTLE57__`은 개발 버전 기능이라 출시에도 남겼다. `qa.js`에는 지금 쓰이지 않는 옛 구현(예: `interact61`, 1011 스프라이트 갤러리)도 같이 들어갔다. 지울지는 별도 판단 사항이다. | 수정 |
| F-10 | 잠긴 문 열쇠 | 열쇠 정보 공급자 `typedKeyMeta96`는 처음에 `keyMeta96`이고, 초기화 중 `setMetaProvider(keyMeta1006)`로 바뀐다. 실제로는 늘 `keyMeta1006`이 쓰인다. 공급자 교체 구조라서 이번에는 그대로 두었다. | 보존 |
| F-11 | 개량 인장 | 개량 인장(`UPGRADE47`)은 강화부적으로 대체된 뒤에도 4·9·14·19·24층마다 1개씩 배치됐고, 배치 직후 다른 부적으로 바뀌어 의도하지 않은 부적이 추가로 깔렸다. 정의·배치·소모품 목록 등록을 삭제했다. 옛 세이브의 개량 인장·개량 표식을 강화부적으로 바꾸는 이주 코드와 그림은 세이브 호환을 위해 남겼다. 결과: 해당 층의 부적이 1개씩 줄어든다(사용자 허용 변경). | 수정 |
| F-12 | 도달성 감사 실패 처리 | 수리 루프의 도달성 감사(`mechanicalReachAudit`)가 예외를 던지면 "도달 불가 없음"으로 통과시키던 것을, **실패로 처리**하도록 고쳤다(사용자 결정). 오류를 `console.error`로 남기고 다시 던지면 층 생성 루프(최대 32회)가 그 층을 다시 만들고, 32회를 넘으면 "final connectivity/key progression rejected" 오류로 끝난다. 계측상 한 번도 던진 적이 없어 기존 경로의 동작은 같다(floors·floorsind 일치로 확인). | 수정 |
| F-13 | 버전 표기 덮어쓰기 | `RELEASE.build`, `document.title`, 하단 버전 표기가 로드 중 20여 번 덮어써지고 마지막 값만 남던 문제. | **수정**: 빈 catch 3곳 삭제(앞서). 이제 `RELEASE_INFO`(scripts/00-boot-isolation.js)가 제목·모서리 표기·빌드명을 정하고, 세이브 태그 `SAVE_RELEASE_TAG`는 `'v'+RELEASE_INFO.build`, 이어 할 수 있는 세이브 목록 `SAVE_ACCEPTED_VERSIONS`는 같은 상수에서 만든다(`v10.0.6` 문자열이 save.js에 5곳이던 것을 한 곳으로). 설정 패널 CSS의 버전 문구는 JS를 읽을 수 없어 죽은 옛 덮어쓰기 둘(`v9.9.6…`, `v10.0.3`)을 지우고, 빌드(`tools/build.mjs`)가 남은 하나가 `RELEASE_INFO.build`와 같은지 검사한다. `RC.build`('r57 …')는 세이브 봉투의 `build` 필드에 들어가므로 값을 바꾸지 않았다. |
| F-14 | F-09 회귀 (F1 설정 패널) | F-09 분리(`d9c3770`)가 `__MANRU_RELEASE__.openPanel`을 QA 쪽으로 잘못 옮겨, **출시 빌드에서 F1(설정 패널)이 열리지 않았다.** 입력 라우터가 `const api=globalThis.__MANRU_RELEASE__; api?.openPanel?.()`로 읽는데, 읽기 분석이 같은 이름 `api`를 쓰는 다른 별칭과 섞여 이 읽기를 놓쳤다. QA 빌드에서는 멤버가 있어서 기존 테스트가 통과했다. 수정: 함수와 멤버를 런타임으로 되돌리고(`openReleasePanel`), 재발 방지로 (1) 구조 검사에 `qaLeak` 지표(런타임이 QA 파일에만 있는 이름·멤버·브리지를 읽으면 실패, 별칭은 스코프 기준으로 해석)를 넣고, (2) `release` 시나리오가 F1·H 패널을 열고 닫는지 모든 출시 빌드에서 확인한다. `d9c3770`의 런타임은 새 시나리오에서 실패한다. | 수정 |

## F-15 의도(intent) 시스템이 두 벌 있다 (monsters.js)
`setIntent54`/`executeIntent54`(보스 장판 예고)와 `setIntent61`/`executeIntent61`(일반 몬스터 예고)이 비슷한 일을 하는 별개 구현이다. 구조 정리 중이라 합치지 않았다(동작 보존). 합칠 수 있는지, 일부러 둘로 나눈 것인지 기획 확인이 필요하다. 지금은 역할을 드러내는 이름(`setBossIntent`/`setMonsterIntent`)으로만 구분해 두었다.

## F-16 (해결) 동일 본문 지역 함수 3건: drawKit(q)로 통합 (render)
`r`/`rect`(`q.fillStyle=c;q.fillRect(...)`), `poly`/`polygon` 등은 각각 다른 그리기 함수 안에서 지역 `q`(캔버스 컨텍스트)를 닫아 쓰는 한 줄 도우미다. 본문은 같지만 서로 다른 `q`를 가리켜서 `merge-duplicates`가 거부한다. 합치려면 `q`를 인자로 받는 공용 함수로 만들고 호출처 수십 곳의 서명을 바꿔야 해서(래퍼를 새로 만들지 않는 원칙에 따라) 이번 이동에서는 하지 않았다. 필요하면 별도 작업으로 결정해 달라.

## F-17 스프라이트 크기 32×36 상수가 세 벌이다 (render)
`PLAYER_SPRITE_W/H`(플레이어), `HERO_SPRITE_W/H`(영웅, QA만 읽음), `ACTOR_CELL_W/H`(사용처 없음, 삭제함)가 모두 32×36이다. 같은 값을 따로 둔 이유는 확인되지 않는다. 합칠지(예: 한 상수) 기획·소유자 판단이 필요하다. 지금은 사용 중인 두 벌만 남겼다.

**처리(사용자 지시)**: render.js의 `drawKit(q)`가 `{r, poly}`(사각형·다각형 채우기)를 돌려준다. 같은 본문의 지역 도우미 31개(26개 선언문)를 `const {r,poly}=drawKit(q)` 형태로 바꿨고 호출처는 건드리지 않았다(`tools/refactor/draw-kit.mjs`; 컨텍스트가 대입되지 않는 const/param이고 도우미보다 먼저 선언된 경우만). sameBody 3 → 0.

## F-18 직업 초상화 함수가 두 벌이다 (ui)
`classPortrait95`(→`classPortraitCanvas`, 64px 캔버스에 직접 그림)와 `classPortrait1001`(→`classArtSpanHtml`, 스프라이트 시트를 잘라 쓰는 `<span>` HTML), `classPortraitHtml1001`이 함께 있다. 둘 다 호출처가 있어(`refreshClassPortraits95`와 직업 선택 화면) 지우지 않았다. 어느 쪽이 현재 화면에 쓰이는지, 한쪽이 폐기 후보인지 확인이 필요하다.

## F-19 불러오기 때 실행되지 않는 후처리 훅 6개의 실험 결과 (결정 필요)
초기화 때 `resetLoad`가 불러오기 단계 목록을 비워서, 코드에는 있지만 한 번도 실행되지 않는 `registerLoad` 6개가 있다(`docs/F10_DESIGN.md`). 이것들을 작업용 복사본에서 켜고(`resetLoad`의 목록 비우기만 제거) 켠 빌드와 현재 빌드의 불러오기 결과를 비교했다. 시나리오 `loadhooks`(`tests/scenarios.mjs`): 미감정 약병 3종·부적 3종과 바닥 약병을 가방에 넣고, 몬스터를 조준한 채 저장→불러오기, 그리고 훅이 만들어 주는 필드를 모두 지운 "stripped" 세이브, PC·모바일, 불러온 뒤 입력 60개를 더 재생. V40 세이브 4종은 기존 `saves` 시나리오로 비교했다. 현재 빌드는 두 번 돌려 결과가 같음(결정적)을 확인했다.

| 훅 | 켰을 때 달라진 것 | 판정 |
|---|---|---|
| `potions41` | 달라진 필드 없음 (`status.swift/fortify/willBoost`, `tempFields`를 지운 세이브도 결과 동일) | **삭제함** |
| `food57` | 달라진 필드 없음 (`cookbook57`, `status.*57`, `player.foodVital57`을 지운 세이브도 동일) | **삭제함** |
| `camera49` | 불러온 직후 `RENDER_PERF_STATE.dirty/panelDirty/miniDirty`가 false→true. 게임 상태·화면 문자열·60입력 뒤 상태는 같음 | 재그리기 표시만 다름. 삭제 vs 부활 결정 필요(화면은 `updateAll`과 렌더 루프가 어차피 그림) |
| `knowledge56` | 가방·바닥의 미감정 약병/부적에 `appearance56`(예: azure), `origin56`가 미리 붙고 `state.roomHints56={}`가 생김. V40 전설 던전 세이브의 바닥 약병 2개(items.0/1)에서도 같은 차이. **이름 가림은 켜든 끄든 같음**: 가방 이름 목록·`publicName`(회청색 약병, 미확인 부적…)·인벤토리 화면 텍스트·바닥 약병 이름 모두 동일 | 상태 필드만 다름(지연 장식과 같은 값으로 채움). 게임 동작은 같아 보임. 삭제 vs 부활 결정 필요 |
| `monster-config61` | 불러온 몬스터의 `guardHome57`이 채워짐(예: 객잔 쥐 {x:54,y:25,room}). 60입력 뒤에도 같은 차이. **새 층에서 막 생성된 몬스터는 `guardHome57`이 없다**(저장 전에도 undefined) | 켜면 불러온 경비 몬스터만 "집으로 복귀/순찰 범위" 규칙(`monsterPatrolAllows`, 줄 558 등)을 받게 되어 새 게임과 달라진다. 지금 동작(훅 없음)이 새 게임과 같다. **동작이 바뀌는 사안: 결정 필요(삭제 권장)** |
| `aim52` | 불러오기 전에 조준 중이던 대상(`AIM_STATE.target`)이 불러온 뒤에도 남음(현재). 켜면 불러오기 직전에 비워짐 | **실제 버그로 보임**: 다른 런/세이브의 몬스터 객체를 가리키는 조준 대상이 남는다. 안: 훅을 되살리지 않고 불러오기 본체(`loadGameCore`)에서 `AIM_STATE.target=null; AIM_STATE.jar=null; state._manualTerrainTargetR8=null`을 직접 한다. 동작 변화(버그 수정)이므로 결정 후 처리 |

질문: (1) `monster-config61`: 삭제(현재 동작 유지, 불러온 몬스터도 새 게임과 같게)로 갈까요? (2) `knowledge56`, `camera49`: 삭제로 갈까요? (3) `aim52`: 위 안(불러오기 본체에서 직접 초기화)을 동작 변경 커밋으로 진행할까요?

**결정(사용자, 2026-10-11)**: `monster-config61`, `knowledge56`, `camera49`의 불러오기 쪽 등록은 삭제한다(현재 동작 유지). 그 훅만 쓰던 `normalizeAsuraAttack`(참조 0)도 삭제했다. `aim52`는 훅을 되살리지 않고 불러오기 본체에서 직접 초기화하는 동작 변경 커밋으로 처리한다(아래 F-20).

## F-20 (버그 수정, 동작 변경) 불러온 뒤에도 이전 조준 대상이 남던 문제
증상: 몬스터나 병 투척 칸을 조준한 채 불러오기를 하면 `AIM_STATE.target`/`jar`(이전 런의 몬스터 객체 또는 칸)가 불러온 뒤에도 남았다. 원인: 조준을 비우던 `registerLoad('aim52')` 훅이 `resetLoad`가 단계 목록을 비워서 한 번도 실행되지 않았다(F-10, F-19). 수정(사용자 결정): 훅을 되살리지 않고 불러오기 본체 `loadGameCore`가 `restoreState(st)` 성공 직후 `AIM_STATE.target=null; AIM_STATE.jar=null; state._manualTerrainTargetR8=null`을 직접 한다. 확인: `loadhooks` 시나리오에 몬스터 조준과 투척 칸 조준(`aim`, `aimjar`) 불러오기를 넣었고, 수정 전 빌드와 수정 후 빌드를 같은 시나리오로 비교하면 달라지는 것은 이 두 키뿐이다(상태·가방·60입력 뒤 상태는 동일). 기준선 변경은 의도한 것이다(`loadhooks.*.aim`: 대상이 남음→null, `aimjar` 추가).

## F-21 (수정, 동작 변경) 분기 세이브가 있으면 부팅 중 이어하기 판정이 TDZ 오류로 실패했다
계측(`tools/refactor/load-reads.mjs`: spine.js의 const/let/class 362개의 모든 읽기를 탐침으로 바꾸고 빈 저장소, `?debug=1`, 모바일, V40 세이브 4종으로 부팅): 클로저 로드 중 선언 전에 읽히는(TDZ) 값은 `BRANCH_DEFS105` 하나뿐이었고, `branch.json` 세이브로 부팅할 때만 2회 일어났다. 경로: 로드 중 느슨한 문장의 `RunLifecycle.refreshContinue()` → `SaveService.recover()` → `candidate1004` → `RunLifecycle.accepts` → `GameState.migrate` → `branchPruneWorld` → `branchRetentionFloor` → `branchRootFloor`가 아직 선언되지 않은 `BRANCH_DEFS105`를 읽어 `ReferenceError`. `accepts`의 catch가 잡아 `console.warn('[manru] saved run cannot be continued')`를 남기고 판정은 false가 됐다.

**F-01과의 관계**: F-01의 증상(분기 세이브인데 부팅 직후 `계속`이 비활성)이 바로 이 TDZ 때문이었다. F-01은 원인을 그대로 두고 부팅 끝에 판정을 한 번 더 하는 장치를 붙여 결과만 맞췄다. 같은 판정이 두 곳에서 정해지는 구조라 F-21에서 원인을 고치고 그 장치를 지웠다.

**수정(사용자 결정 (1), 2026-10-11)**: `BRANCH_DEFS105`를 branches.js(spine.js보다 앞)로 옮겼다. start.js의 부팅 끝 재확인(`__MANRU_LIFECYCLE__.refreshContinue()`)을 같은 커밋에서 삭제했다. 결과: 로드 중 판정이 분기 세이브도 받아들이고 경고가 사라졌다. 부수 효과: 분기 세이브로 부팅하면 로드 중 판정이 이주(`migrate`)를 끝까지 실행하므로, 다른 세이브(진행·전설)처럼 로드 끝에 지형 레이어 캐시(`TERRAIN_LAYER_CACHE58`)가 이미 만들어져 있다(수정 전에는 null; `3bce75f`와 `224e0c0` 빌드의 로드 끝 값 비교로 확인). 고친 뒤 다시 계측하면 spine.js 값 283개 중 TDZ 읽기는 0이다(TDZ 뒤 건너뛰던 같은 경로의 읽기도 포함). 테스트: `saves` 시나리오가 부팅 중 `계속` 클래스 변화와 콘솔 경고를 기록하고(`saves.*.boot`), 거부 경고가 있으면 실패한다. 수정 전 빌드는 `the branch save was rejected during boot`로, 재확인만 지우고 상수를 안 옮긴 빌드는 `continue button for the branch save is disabled at boot`로 실패한다.

## F-22 (수정, 동작 변경) 세이브 서비스가 공개되기 전에 이어하기 판정이 세 번 불렸다
F-21 테스트를 만들다 확인했다. 로드 중 `refreshContinue`는 네 번 불린다(spine.js의 느슨한 문장 두 곳과 설정 패널 초기화의 `refreshContinueStatus`, 그리고 세이브 서비스를 공개하는 구획 안의 호출). 앞의 세 번은 `globalThis.__MANRU_SAVE_SERVICE__`가 아직 공개되기 전이라 `recover()`가 `undefined`이고, 세이브 종류와 상관없이 `계속`에 `noSave`를 붙인다. 네 번째(세이브 서비스 공개 뒤)가 실제 판정이다. V40도 같다. 화면에는 부팅이 끝난 뒤의 결과만 보이므로 사용자에게 보이는 차이는 없다. 선택지: (1) 앞의 세 호출을 지운다(같은 판정의 무의미한 사전 호출), (2) 그대로 둔다. 그 세 호출은 `continueBtn.onclick`도 설정하지만 네 번째 호출이 같은 값으로 다시 설정한다.

**수정(사용자 결정, 2026-10-11)**: 앞의 세 호출을 지웠다. spine.js의 느슨한 문장 두 곳(`RunLifecycle.refreshContinue();`)과 설정 패널 초기화의 `refreshContinueStatus()` 안 호출이다. 그 함수에 남은 일(저장소 영구성 문구)은 이름을 `refreshStorageStatus`로 바꿔 그대로 둔다. 로드 중 판정은 세이브 서비스가 공개된 뒤 한 번만 일어난다.
확인:
- `saves` 시나리오: 이어갈 수 있는 세이브(진행·분기·전설)는 부팅 중 `계속` 클래스가 한 번도 바뀌지 않는다(바뀌면 실패). 사망 기록 세이브는 `noSave`가 한 번 붙는다. 수정 전 빌드는 `the continue button changed while the progress save booted: continueBtn -> continueBtn noSave`로 실패한다. 기준선 `saves.progress/branch/legend.boot`가 이에 맞게 바뀌었다.
- `tests/title-frames.mjs`(타이틀 스크린캐스트, PC·모바일, `--storage`로 세이브 지정): 세이브 있음(진행·분기)에서는 첫 프레임 전후 모두 클래스 변화 0, 세이브 없음·사망 기록에서는 첫 표시 프레임 전에 `noSave`가 한 번 붙고 그 뒤 변화 0. 모든 경우 표시된 모든 프레임에서 버튼 영역이 최종 타이틀과 같다. 수정 전 빌드는 진행 세이브에서 첫 프레임 전에 두 번 바뀌었다(`noSave` 붙었다 떨어짐). 화면에 보이는 차이는 수정 전에도 없었다(모든 변화가 첫 표시 프레임 전).

## F-23 (회귀 수정) 이전 분할 커밋 3개가 V40 값 세 개를 바꿔 놓았다
모든 최상위 값의 로드 끝 값을 분할 전 빌드(`12a8032^`)와 비교해서 찾았다(`tools/refactor/load-reads.mjs --snapshot`, 이름은 `docs/NAMING.tsv`로 대응; 4,284개 비교). 셋 다 move-to에 "객체 채우기(T)" 검사가 생기기 전의 분할에서 생겼다. 선언이 자기가 담는 값을 채우는 문장보다 앞으로 옮겨진 경우다.
- `RECIPE`(부적 융합표, items 분할 `b87a1fd`): `RECIPES`를 채우는 `addFusionRecipe(...)` 호출들보다 먼저 만들어져 **빈 Map**이 됐다. 그 사이 빌드에서는 부적 융합 화면(`fuse74`, `compatible74`)이 맞는 짝을 하나도 찾지 못했다. 이 경우는 T 검사도 못 잡는다(채우기가 함수 호출 안의 `push`).
- `ASURA_HAZ`(monsters 분할 `c2a2e8e`): `TT.CRUMBLE=42` 할당보다 앞으로 가서 42 대신 `undefined`를 담았다. 이 값을 읽는 곳은 QA 코드(`qa.js`의 `asuraSafeLand61`)뿐이라 출시 게임 동작에는 영향이 없었다.
- `CITADEL_PROP_TILES`(render 분할 `75ce46e`): `Object.assign(TT,{STONE_PILLAR:44,…})`보다 앞으로 가서 소품 타일 ID 21개가 `undefined`였다. 흑성채 소품 그리기(`CITADEL_PROP_TILES[prop]`)가 그 소품들의 타일을 찾지 못했다.
수정: 세 선언을 각자 채우기 문장 바로 뒤(spine.js)로 되돌렸다. 되돌린 뒤 분할 전 빌드와 다른 값은 의도한 둘뿐이다(`RunLifecycle` 구조, F-21의 `TERRAIN_LAYER_CACHE58`). 재발 방지: `values` 시나리오가 빈 저장소와 분기 세이브로 부팅해 클로저의 모든 최상위 값(614개)을 로드 끝에 직렬화하고 기준선과 비교한다(`tools/lib/load-probe.mjs`). 수정 전 빌드에서는 위 세 값이 다르게 나온다.

**F-23 후속 확인(2026-10-11)**
- 기능 시나리오 `features`(QA 훅 `__MANRU_QA_FEATURES__`가 실제 코드 경로를 돈다): 부적 융합표의 41개 짝마다 두 부적을 들고 융합 화면을 열어 결과가 제시되는지, 흑성채 1층의 소품 칸 1,112개를 지도 칸 그리기(`drawBranchCell`)에 넣어 전경 그리기 목록에 타일로 들어가는지 확인한다. 현재: 41/41 제시, 1,112/1,112 그려짐. F-23 수정 전 빌드(`13d737a`): 융합 0/41, 소품 799칸이 `Unknown citadel furnishing …` 오류를 던졌다(침대·벤치·책 등 15종). 즉 그 사이 빌드에서는 흑성채에서 그 소품들이 보이는 칸을 그릴 때 오류가 났다.
- 분할 전(`12a8032^`)과 현재 비교:
  - 최상위 값(이름은 NAMING.tsv로 대응, 4,284개 × 7 부팅 상황): 다른 것은 의도한 변경뿐이다 — `RunLifecycle`(단계 등록 구조 제거), `TERRAIN_LAYER_CACHE58`(분기 세이브, F-21), `TEMP_TERRAIN_IMMUTABLE57`·`RUNTIME_ENTRY_REACTIVE57`(F-24).
  - `TT.*` 읽기: 분할 전 5,593곳(로드 중 실행 388), 현재 5,552곳(368). 로드 중에 할당 전 ID를 읽는 곳: 분할 전 7곳(`TEMP_TERRAIN_IMMUTABLE57`, `RUNTIME_ENTRY_REACTIVE57`, 그리고 쓰이지 않아 삭제된 `LAVA_STAND_TILES57`), 현재 0곳.
  - Map/Set 크기(최상위 값과 그 안의 Map/Set): 빈 저장소 96개 대 93개 중 이름이 맞는 93개 비교, 다른 것은 F-24의 두 집합(7→8, 10→12)뿐. 분할 전에만 있는 3개는 삭제한 미사용 선언(`LAVA_STAND_TILES57`, `SILENT_DECOR88`, `SPECIAL_KEY94`). 분기 세이브에서는 F-21의 지형 캐시 집합 3개가 더 있다.
  - DOM 구조(요소 순서·id·클래스): 빈 저장소·분기 세이브 모두 745개 요소가 같다.

## F-24 (수정, 동작 변경) V40부터 있던, 할당 전 타일 ID를 담는 집합 두 개
같은 계산(로드 중 `TT.X`를 읽는데 `X`가 더 뒤에서 할당됨)에서 V40 원래 순서에서도 그런 값이 둘 있다. 지금 동작은 V40과 같다.
- `TEMP_TERRAIN_IMMUTABLE57`: `TT.PORTAL`(68, 뒤의 `Object.assign(TT,{PORTAL:68})`에서 할당)을 담으려 했지만 `undefined`가 들어 있다. 임시 지형 변경에서 포탈이 보호되지 않는다.
- `RUNTIME_ENTRY_REACTIVE57`: `TT.CRUMBLE`과 `TT.PORTAL`이 아직 없어서 `filter(Number.isFinite)`로 빠진다. 진입 반응 지형에 무너지는 바닥과 포탈이 없다.
선택지: (1) 의도대로 고친다(할당을 kernel의 `TT` 정의로 옮기면 두 집합이 값을 담게 된다; 동작 변경 커밋), (2) 그대로 둔다.

**수정(사용자 결정, 2026-10-11)**: 타일 ID 할당을 소유자인 kernel의 `TT` 정의로 옮겼다. spine.js에 흩어져 있던 고정 할당 세 개(`TT.HIDDEN_BRIDGE=40`…`TT.LIGHT_GRASS=43`, `Object.assign(TT,{STONE_PILLAR:44,…})`, `Object.assign(TT,{PORTAL:68})`)를 같은 순서로 `TT` 리터럴 끝에 넣었으므로 `Object.keys(TT)` 순서는 그대로다. 각 할당 뒤의 `TERRAIN_LAYER_CACHE58=null`(새 타일이 생겼으니 캐시를 버리던 문장)도 같이 지웠다. 전설 타일(`TT['LEGEND_'+…]`)은 branches.js 표에서 계산되므로 그대로 둔다.
- 두 집합은 이제 의도한 ID를 담는다: `TEMP_TERRAIN_IMMUTABLE57`에 포탈(68), `RUNTIME_ENTRY_REACTIVE57`에 무너지는 바닥(42)·포탈(68). 누락을 숨기던 `.filter(v=>Number.isFinite(v))`도 지웠다(모든 ID가 정의되어 있음을 확인).
- 사용처에서 누락을 보완하던 직접 비교 4곳을 지웠다: `palaceRootFloor`의 `top!==TT.PORTAL`, 용궁 뿌리 패턴 검사의 `!==TT.PORTAL`(branches.js), 지형 변경 뒤 진입 반응의 `||tile===TT.PORTAL||tile===TT.CRUMBLE`, 임시 지형 변경 거부의 `||old===TT.PORTAL`(monsters.js). 이 네 곳은 원래 직접 비교가 빠진 ID를 채우고 있었으므로, 사용처에서의 판정 결과는 수정 전과 같다.
- 확인: `values` 시나리오에서 바뀐 값은 이 두 집합뿐이다(기준선 `values.empty`/`values.branch` 갱신). `npm test` 나머지 항목은 그대로다.
- 부수 효과: 이 할당을 기다리느라 spine.js에 묶여 있던 `ASURA_HAZ`, `CITADEL_PROP_TILES`(F-23) 등은 이제 순서 제약이 없다.

## F-25 (해결) `replaceViewerQuickButton` 삭제
`replaceViewerQuickButton('inv'|'skill')`(boot.js 호출, input.js 정의)는 모바일 빠른 버튼을 `cloneNode(true)`로 바꿔 끼워 옛 리스너를 떼고 `pointerup`/`click`/`touchend` 처리기를 따로 붙였다. 그러나 두 버튼의 실제 동작은 이미 뒤이은 `rebindControls`(전체 컨트롤 복제 후 `ClientEnvironment.emit` 연결)와 `bindSkillButton`(짧게=기술창, 길게=무술창)이 정한다. 모바일 세션에서 `inv`·`skill` 버튼을 탭해 삭제 전 빌드와 삭제 후 빌드를 비교했다: 소지품 탭은 둘 다 `#inventory.open`+`ux-modal-open`, 기술 탭은 둘 다 `#skillQuick991.open`으로 같았다. 함수와 호출 두 줄을 지웠다. 달라진 것은 두 버튼에서 사라진 `pointerup`/`click`/`touchend` 리스너 3개씩이라 `input.listeners.*` 기준선 여섯 개를 의도적으로 갱신했다(데스크톱 포함, 버튼은 숨겨져 있어도 DOM에 있다).

## F-26 (미수정) `TYPED_KEYS96` 상수 이름은 읽히지 않지만 문장을 못 지운다
`const TYPED_KEYS96=globalThis.__MANRU_TYPED_KEYS__={…}`의 상수 이름은 아무도 읽지 않는다(읽는 곳은 모두 전역 `__MANRU_TYPED_KEYS__`). 이름만 떼어 보았더니 선언이 느슨한 문장이 되어 `spineLooseStatements`가 늘어 게이트가 막았다(되돌림). 이 문장을 special.js로 옮기려면 `let typedKeyMeta96`(문장 안의 함수가 다시 할당)도 같이 옮겨야 한다. 공개 전역을 직접 호출로 바꾸는 별도 정리(P9)에서 함께 본다.

## F-27 (미수정) 분기 지형 소품 그림 `sack`·`well`·`wheel`·`jar`·`brazier`·`banner`가 그려지지만 배치하는 곳이 없다
`drawBranchCell`(render.js)의 `prop` 분기에 항아리·자루·우물·물레·화로·깃발 그림이 있으나, `branchTerrain105.props`에 이 이름을 넣는 코드는 branches.js에 없다(배치는 `rack`·`pillar`·`tree`·`deadTree`·citadel 소품 이름·`handle`뿐). 도장의 `rack`/`pillar`도 이 분기가 아니라 도장 전용 그림을 거친다. 가구 입체감 조사(2026-10-28) 중 모든 분기를 들어가 확인했다. 지우기 전에 저장된 옛 분기 페이지에 이 이름이 남아 있는지 확인이 필요하다.


## F-28 (해결 · 2026-11-18) 테스트 기준선: 적 개편이 만든 세 건만 반영, 나머지는 환경 불일치

**반영한 기준선 항목(의도한 변화) 세 개**: `crossfireCannon.floor16`(16층 적 구성: 피뢰 갑병이 14~20층 풀에 들어오고 층별 개체 수가 늘었다), `floorsind.25`(25층: 파성 갑병이 19~25층 풀에 들어왔다), `duelrules.blow`(낡은 테스트를 프레임 뒤에 피격 줄을 읽도록 고친 결과).

**환경 불일치는 반영하지 않았다.** 개편 전 코드(7e9b121)를 같은 환경에서 돌려도 `newgame`·`walk`·`screens.*` 등 203건이 `CHANGED`로 나온다(타이틀 화면 CSS 해시까지 달라진다). 기준선을 만든 환경(브라우저·글꼴)과 달라서다. 이 환경에서 `npm run test:update-baseline`을 그대로 돌리면 환경 차이까지 기준선에 박히므로, 전체 갱신 결과에서 개편 전 코드에서도 달라지던 203건을 빼고 위 세 건만 원본 서식 그대로 반영했다. 화면 기준 이미지(`screens/*.png`)는 바꾸지 않았다.

남은 일: 원래 기준선을 만든 환경(CI)에서 `npm run test:update-baseline`으로 전체를 한 번 갱신하면 203건의 환경 차이도 해소된다.

참고: 같은 환경에서 `sealingWard`·`charcoalFood`·`duelrules` 세 시나리오는 개편 전에도 실패했다. 테스트가 낡았던 것이라 테스트만 고쳤다(코드 변경 없음). 러너는 첫 실패에서 멈추므로 이런 낡은 테스트가 뒤 시나리오를 가린다.

## F-29 (해결) 가시숲의 다른 소환 경로도 소환몹 약화를 받는다 (monsters.js `summonAround`, `mantisEggBurst`)
`summonAround`(벌레덤불·모기 무리 부르기·개미굴·말벌나무의 말벌)와 알 부화(`mantisEggBurst`: 알벌레의 벌레 알 → 쐐기벌레, 사마귀 알 → 독거미)가 별도 생성 경로 대신 공용 소환 경로 `summonNear`를 지난다. 약화(`applySummonSpec`: 체력 ×0.65, 공격 −2)·전투 편 상속(`adoptBossChild57`)·도착 연출이 거기서 한 번만 적용된다. 가시숲 고유 처리(`summonKin105` 무리 상한, `alerted`, `branch105`)만 호출부에 남았다. 이전의 시선 확인(`lineClear`)은 공용 경로에 없어 빠졌고, 후보 칸은 무작위가 아니라 가까운 칸부터 정해진다.
**사용자 결정**: 독거미와 쐐기벌레(가시 돋친 애벌레; 요청의 "가시벌레"로 해석)는 약화된 수치 그대로 둔다. 나머지 소환몹은 약화 뒤 수치가 이전과 거의 같아지도록 카탈로그 기본 스펙을 올렸다.
| 몹 | 이전 (HP/ATK) | 새 기본 (HP/ATK) |
|---|---|---|
| 모기 | 11/5 | 17/7 |
| 개미 | 13/5 | 20/7 |
| 불개미 | 14/6 | 21/8 |
| 독개미 | 14/5 | 21/7 |
| 말벌 | 13/7 | 20/8 |
층 배율이 정수 반올림이라 12~14층에서 약화 뒤 수치가 이전과 HP·ATK 합계 1~3 이내로 맞는다(완전히 같지는 않다). 부수 효과: 모기·쐐기벌레는 소환 전용이 아니라 가시숲 자연 출현도 있어 모기의 기본 스펙이 오른 만큼 자연 출현 모기도 강해진다. 벌레덤불의 `bushReinforce`는 일반 풀의 자연 재진입(소환이 아님)이라 손대지 않았다. 설계상 다르게 처리하는 `벌떼`(벌집나무)도 그대로다.
