# Continuidade
Branch preview/arena-pve. Base imutável: 1b473ba42ae673ced60da2a83d7c54b0ef159bd4.
Decisão aprovada: excluir castelos; somente criaturas sem habilidades e características.
Proposta pendente: derrota por ausência de criaturas no campo, mão e deck; verificar impasses, empate e esgotamento. Não tratar como regra oficial.
A00 iniciado: branch isolada e documentação. Próximo: verificar fontes normativas, inventariar seletores e funções de #tdBattle em index.html, registrar baseline e testes; depois extrair módulos sem mudança visual.
Não alterar Forja, Gerenciador ou outras seções. Preservar combatFX, combatSound, flutuação, rastros, tremor, pouso, compra e invocação.
Testes de navegador ainda não realizados.

## Checkpoint A00 — controller extraction
Controller moved verbatim to assets/js/arena-controller.js; index.html loads it synchronously at original location. Exact reconstruction verified against baseline. Implementation commit 3ead5cc6f82a1129eeef021a958cc228602373e0. No browser execution yet. Next: regression checklist and independent PvE state module; do not integrate until baseline tests pass. Victory and positional simplifications pending.

## A01 isolated foundation
Created assets/js/arena-state.js and tests/arena-state.test.cjs. State factory and event bus only; no integration or rule resolution. Run node tests/arena-state.test.cjs before integration. Tests authored, execution pending. A00 browser regression remains open. Next: initial hand and turn/supply commands after checking manual; victory policy remains pending. Numeric validation is provisional pending card schema confirmation.

## A02 turn foundation
Implemented startMatch/endTurn, initial five cards, normal draw at own turn start (including first round, provisional timing), hand cap ten, empty deck skip, supplies min(round,10), first player configurable. Printed attributes capped at ten; life zero rejected for PE. Tests authored in tests/arena-turns.test.cjs, not executed. Deck order supplied by caller; shuffle and automatic pass pending. No integration. Next: summon, instance identity, action readiness and movement. A00 browser regression remains open.

## A03 summon and movement
Unique instance IDs per participant/deck index, summon validates turn, hand, slot and supplies before mutation; units start unready and refresh next own turn; movement to empty slot consumes action. Tests in tests/arena-summon.test.cjs authored, not run. Occupied-slot swap and positional constraints pending. Next: validate swap and combat targeting against manual, implement attack/retaliation/destruction. No integration; A00 browser gate remains open.

## A04 combat resolution
Manual V4.5 R03.05 checked directly. Attack validates active actor, ready source, occupied enemy target and explicit target policy before mutation. Damage then retaliation even if lethal, then destruction and graveyard; ordered events returned. No default targeting policy: R03.02/R05.01–02 positional protections pending PE confirmation. Swap remains pending. tests/arena-combat.test.cjs authored, not executed. Next: establish target policy, expand combat tests, execute suite before integration, then AI. A00 browser gate open. No castles or printed abilities.

## A04/A05 approved positional rules and AI
User approved official positional rules. R02.05, R03.02, R05.01–02: rear slots 5–9, front 0–4 (adapter mapping to verify), natural shadows until own turn, front ally protection, swap consumes both actions. Attack enforces official targeting even with custom predicate. AI chooses legal summons and positive-score attacks or pass; deterministic heuristic, movement strategy pending. Tests authored, not executed. No integration. Next: victory/draw policy approval, run all tests, refine AI to avoid stalemates, browser gate. No castles.

## A06 hybrid victory
User approved hybrid PE-only victory. Explicit maxRounds enables elimination and round cap; omitted config retains legacy test sandbox. Elimination checks after setup and complete combat (including retaliation); simultaneous elimination is draw. Round cap checked after both turns; provisional score one point per enemy creature in graveyard, equal score draw. No default round cap selected. Finished phase rejects further actions. Tests authored in tests/arena-victory.test.cjs, not executed. Round cap bounds completed rounds, not idle time; AI movement and automatic pass still pending. Next: test suite and integration gate, tutorial observer. No castles.

## A07 checkpoint
User approved 15 rounds, scoring and draws. Default 15; explicit null for isolated sandbox. Turn tests updated accordingly. GitHub Actions workflow .github/workflows/arena-pve-tests.yml created; no run confirmed at checkpoint. Existing controller inspected: mission gates draw/pass/attack. New arena-tutorial.js observes player events in any order, five objectives, independent per match; inspection event requires UI adapter. Tests authored. No controller integration until tests and browser gate. Next: verify CI, fix failures, then adapter and visual regression.

CI verification: run 48563723384, job 149212653910 completed successfully, including node --test tests/arena-*.test.cjs. Browser regression and UI integration still pending.

## A07.2 session bridge
arena-session.js maps commands to rules/AI and tutorial, serializes animation lifecycle, renders authoritative snapshots even on animation failure, closes session. index loads four modules before unchanged legacy controller. No DOM commands wired; card catalog mapping and browser regression remain pending. Added arena-session.test.cjs. Next verify CI, inspect real card schema, wire opt-in controller and browser tests. Main unchanged.

## A07.3 catalog checkpoint
PE index public cards contain name/image/faction/rarity only. Inspected PE assets and gallery and manager data directories; manager drafts not authoritative published library. Strict arena-catalog.js resolves exact image keys against verified creature records, rejects missing attributes/noncreatures, preserves copies. Loaded before session; legacy controller unchanged. Need authoritative published library export with image mapping before wiring live commands. Tests authored; CI pending.

## Domestic catalog recovery
Manager HANDOFF identifies GET http://127.0.0.1:8080/api/cards, SQLite domestic host. Recovered manager data/balance/library-local-snapshot.json blob ca00f43c33dd748efa98c876dfe0718939460541 (48 records). Exact UUID.webp join to 30 PE public images produced 19 approved creatures with valid numeric stats; 9 approved creatures missing public image match. Published historical projection assets/arena-creature-catalog.snapshot.json commit 06d53a2aa33e5b2fb90529ba8b0c9f1da7b6de63. Fresh local export required to confirm currency. No DB writes, no live controller changes. Previous CI run 48564816879 job success.

## A07.3 fresh domestic export
User supplied biblioteca-local.json SHA256 2eb68fc2b7adbb0f59a10543e3b6d2d73dd3da84efa7de92c9aa74c7615f0e1a: 48 cards, 28 approved creatures, 19 approved spells, 1 pending test creature. Exact UUID.webp join yielded 19 approved creatures; numeric records identical to historical projection. Catalog refreshed commit b70d0972a41c6ec12094c17a27bb95d2a097abb9. Nine unmatched creatures excluded. Only minimal public combat attributes published, no raw export or creator IDs. Next wire session to DOM; no live integration or regression execution in this checkpoint.

## A07.3 DOM integration
Controller commits c45ca825e025552259b87b15d1552f1f2d21a0fb and 7cacaae9b362214064822f90f050b7080b319b8c wire verified creature subset, hand, field, supply, graveyard, AI, commands, tutorial and result. Enemy uses independently shuffled copy of player creature deck provisionally; player first. Enemy DOM rows reversed to map front/rear. Existing combat FX/audio reused, summon flight recreated with existing timing; automatic draw flight pending. No art files changed. Controller syntax/wiring smoke test added; browser validation pending. Next verify CI and browser, improve lifecycle cancellation, inspection and draw animation, remove remaining demo labels, confirm deck policy.

## A07.4 stabilization
Controller commit 335d95743a278018145deac67686d33e9aed4ea1 restores 620ms automatic draw flights for both sides, registers summon flight for cancellation, improves insufficient supplies/protected target feedback, inspection and demo labels. Full-match test commit b10ede708314a4fb486619769d4f1766ef122671 simulates 100 seeded matches with 40-card decks from verified catalog and checks conservation, life, hand/supply limits, scores and 15-round cap. CI pending at checkpoint; browser validation remains required. Mirrored deck and player-first live policy still provisional. No art changes.

## A07.5
100 full-match simulations passed CI run 48567194915 job 149225098353. Added Playwright Chromium smoke test and separate browser workflow, first run 48567842719 pending. Keyboard enemy targeting and preview feedback improved. PLAYTEST.md documents isolated local preview. No public deployment or browser approval yet. Next inspect browser CI logs and correct failures before visual approval.

Browser run 48567842719 failed before tests: Playwright 1.51.1 does not support Ubuntu 26.04 runner. Retry configuration pins Ubuntu 22.04 and removes system dependency installation (commit bf4793377e637ed4403ebebfc126bdc352e48cd1). Retry not yet validated; no browser homologation.

## A07.6
Chromium retry 48567969648 succeeded (job 149227864922), initial smoke only. Controller c914f13846fcb0f0c831450e13ff071027faeb3e guards concurrent inspection/commands and settles cancelled combat; DOM state markers for regression. Expanded browser test cfc306a74a5d762954a88e1fa9226c17bb7ba486 covers combat flight, damage, cleanup and reopen; execution pending. Audio perception, visual quality, cancellation mid-flight and full browser match still need validation. No main merge or art changes.

## A07.7
Motor run 48568462985 passed. Browser run 48568462990: 1 pass, 1 failure waiting for combat FX. Suspected invalid target selection; no confirmed root cause yet. Controller commit 319a247d7f5283a501e55bf9d4388924da449f5c exposes official targetability and marks legal targets. Test commit d009c8edf5ac0017460aaa388e067625ad729de2 selects legal target and adds full 15-round browser match via UI with reduced motion. Rerun pending. No art/audio changes or main merge. Manual audiovisual review and mid-flight cancellation remain open.

## A07.8
Browser run 48568761127: 2 passed, 1 failed. Full match via UI passed. Combat failed with no legal target. Source inspection: cheapest card costs 2, enemy first summons rear in round 2; shadows expire at enemy round 3, not player round 3. Test commit b7f5bf8a52f2d5d76c14b0c69313fa0c6106ce3e asserts no legal target before expiry and advances one round; adds exit during summon flight and clean reopen. No runtime or art changes. Rerun pending; combat cancellation and audiovisual manual approval remain open.

## A07.9
Run 48569173388: 3 passed, 1 failed. Summon cancellation and full match passed. Combat reached FX and cleanup assertions, then timed out reading a dynamic targetable locator after attack. Test commit 467b9a05860676fb5b612fd58ae7f16afe5bdda4 tracks stable slot index and adds mid-combat close/reopen regression. No runtime changes. New CI pending; manual audiovisual approval remains open.

## A07 automated acceptance / A08 opening
Run 48570341351 job 149236333675: 5 passed in 51.8s, including persistent damage and combat cancellation/reopen. Engine run 48570341016 job 149236332529 passed. A07 automated gate accepted under user authorization; manual audiovisual review remains pending. A08.1 begins isolated match statistics; no main merge.

## A08.1
Published isolated arena-statistics.js (de0d2d8aedd56f3408807177c9b17a7026d8c7cd) and test (4c005ab72138754f7128a9d504b31daf64cd2d0b). Summary derives winner, reason, rounds, scores, destroyed/lost and remaining zones from finished authoritative state; no persistence or UI wiring yet. Next verify CI, integrate result panel and free battle/restart without changing existing FX. Local-only statistics proposed; no backend changes.

## A08.2
Result panel module defced3ca5fa6b709ed4b2143e78040a705b9971, scoped CSS 21fcb9688323b95ab4c8d70939251d98a72d4e53, index wiring 5714add04818f78736ca56bcb297dbb90931a13e, controller 55fbbea665796ac6a9ab82abe2391cb2aaa0e552, browser assertions 3b0e4b48b1dcb131c8c214cf61fa9bede94b4b06. Panel derives all values from finished state, resets on close/start, focuses heading, offers exit. Reuses existing stone texture; no art or combat FX changes. Engine CI 48571030045 success; browser 48571030107 pending. Manual visual approval pending. Next verify browser, then A08.3 free battle mode.

## A08.3
A08.2 browser run 48571030107 job 149238788108 passed. Portal selector db8f24cfbeb8435ecf6caa604352e9342d488efe; independent session modes c99cde1c62b42c2e4039875bfbdfe84c9df346d0; controller 0a1a5fd06d7021a5ed97ce46abe0ee6c72460e01. Default tutorial retained; free mode has no tutorial observer, same engine and results. Tests fe8cee6c5a257280ee60c78abd5c63c763c8d935 and 8fec9dac9e70668f611190d53210ea9b3b529ca0. CI pending. Existing 10-card portal limit, mirrored decks and player-first unchanged. Browser test uses entry API, not full portal click flow. No art changes or main merge. Next verify CI and A08.4 rematch.

## A08.4
A08.3 browser 48571527969 and engine 48571527997 passed. Rematch results module 711dc9d95ad043f05734dda7e48d9a7c1a0ace69, controller 5f68e9fa43ef59beae1acf5983837bae2e93476e, CSS fc304fd808367713058e0c733d701006a6a17280. Rematch reuses copied deck/profile/mode and existing entry path with new shuffle, generation and session; no close/reopen race introduced. Browser test c547dc6325de9dc47cf12353b89935cec7085191 checks tutorial rematch, round 1, empty field, hand, pass, no flight. CI pending. Free-mode rematch and failed catalog reload recovery not specifically tested; manual visual review pending. No main merge or art/audio changes. Next verify CI and A08.5 history.

## A08.5
A08.4 browser 48572002162 and engine 48572002134 passed. Free rematch test 29769be63ba99ccd73b9ac9a7323ccb994ca93b1 added. History module f972bc4b233275369600e8fe7df7045a835cbac4, unit tests e5cc6438fbdb0c91fbc0e633cbc0593453e2be84, index a2ad5c0611de6100bdc4eacf0679b837c8b4b5a6, controller 8211c5c6786724a512fd2f976d1a36d8ed008cb8, browser tests 1ae17bf07ac48c5259d827270b6e25cba115e992. LocalStorage versioned key, unique match ID, finished matches only, no backend. CI pending. No history viewing UI yet; concurrent tabs not transaction-safe; storage errors preserve gameplay. Manual audiovisual approval pending. Next verify CI and add history UI/aggregate stats.

## A08.5.2
GitHub restored. Run 48572467797: 6/7 passed, free rematch and persistence passed; combat reopen hand 8 instead of 6. Hypothesis delayed close event/startup race; guard and busy fix b41fc5ad60f32af31e6fb6caab25cc7cced5aa91. Web Locks exclusive writes e49f4c289075febd7a682fd9dc77e5a2704b9f1a, controller async save 93f90d0cebec3180dfb0fb1337597c1d1910ce56. Chronicles UI 8efc4d3511bb4cf456d5148173f86081f8e96d51, portal a6b86e8cd8826299fd346a2486e9ae732bdc9062, CSS 2d0d1a0869063966371976f077dc84393d2c6c4e, two-tab/filter test 5c2f743db32cea009f12a631b858eb895f772468. No unsafe fallback when Web Locks absent; history unavailable then, gameplay preserved. CI pending; manual visual review pending. No main merge.

## A08.6
A08.5.2 accepted: engine 48573143039 and browser 48573143101 successful. CI path filters and per-workflow concurrency cancellation e7d427ffc21d59f1bf20089ff5f130da1876bbe6 / c38f30f5f64254ff5f7a7974fcef22206d36c7c2; manual dispatch configured (availability depends on default branch). Relevant individual commits still trigger runs; no tests removed. Aggregate module be305e8dabfa4980619a720c6c3ae2982599c78a, unit tests 15f894a58e5468a97b3b203435c1cc0e24981053, history view aa709f9a1fcb0912ed8013efd29284d81f73c691; browser assertions 7258942395bb8daffb49659d7bd0a877e68d32c7. Metrics global, mode and deck name, recent ten, streaks; filters affect list only. CI pending. Manual visual review pending; main untouched.

## A08.7
A08.6 engine 48574125222 success; Chromium 48574125145 status at checkpoint: in_progress / null. Visual dashboard commit 8e26e3c0fc63e5cf1ed25afa3797509ddf2be748 groups metrics, outcome bar, counts, recent results, empty state; existing browser assertions preserved. Single runtime commit to minimize CI; documentation-only commits excluded. Consolidated acceptance pending both workflows and manual visual review. No rules, art or main changes. Next verify exact commit runs, investigate failures and record final acceptance before B00.

## A08 automated acceptance / B00
Engine 48574432470 job 149251002108 and Chromium 48574432526 job 149251143109 completed successfully. A08 automated gate accepted. B00.1 isolated assets/arena-lab.html commit b4c993d0b2da515fd481cc804dd274a6e5912968: illustrative attack/summon/draw, speed, reduced motion, cancel, elapsed time; uses existing card back, no engine or history writes. Lab approximates existing timing, not shared production FX; no audio or dedicated browser tests yet. Next B00.2 add tests and baseline comparison/audio/performance. Manual audiovisual review, AI movement strategy, final normative confirmation remain open. No main merge. One runtime commit; docs excluded from CI.

## B00.2
B00.1 engine 48575055368 and Chromium 48575055337 passed. Lab commit 088449c3a5c0014253ca060022f86983facaceab copies production combatSound synthesis with opt-in volume and closes AudioContext on cancellation; adds production-derived impact flash/shake and landing keyframes, rAF average FPS and maximum frame gap. Production controller untouched; effects are adapted copies, not shared runtime; audio uses original timing regardless of speed, no audio in reduced motion. Dedicated browser test 3555f7f3ded10441a67ebbc3ad425bb802412100 covers replay, cancellation, draw/summon, reduced motion and diagnostics, not audible quality. CI pending. Two relevant commits; existing concurrency cancellation retained. Next verify CI, test audio lifecycle and compare actual visual baseline before B00.3. Prior manual/AI/normative pending retained.

## B00.3
B00.2 engine 48575529803 passed; browser 48575529935 was running at inspection. Lab e680515f76fcda50448fcf3ee2769653f0c12301 scales audio envelope timing and adds eight trails at 17ms intervals, 320ms fade, scaled by speed; frame count added. Browser test fb3369ee899cfed6eec213296e2b13fabf5321b0 checks audio lifecycle markers and trail cleanup. Markers do not prove actual audible output or completed AudioContext.close; manual listening and actual timing measurement pending. Reference targets: 60 FPS / 16.7ms, 30 FPS / 33.3ms fallback diagnostic only, not measured acceptance. Production untouched; two relevant commits, concurrency retained. Verify latest CI before B01; preserve AI/manual/normative pending.

## B00.4
B00.3 engine 48575933274 passed; browser 48575933130 running at inspection. Commit f5745862869eb83016b71f971f4d0d2913a1f0a7 observes actual resume/close completion and visual impact elapsed time. Test 5811215cd9b46006cfda411e0cf77db8e7c3d131 instruments real AudioContext states at 0.5x, 1x, 2x, logs LAB_MEASUREMENT with FPS and impact delay; provisional 150ms CI scheduling tolerance, not an audiovisual latency acceptance threshold. Actual acoustic output and synchronization not yet measured. Verify CI logs before accepting B00 or starting B01. Production unchanged; manual review and prior pending items retained.

## B00.5 / B01.1
B00 automated acceptance passed: engine 48576257697 18/18, Chromium 48576257853 job 149257491922 11/11 in 1.5m. Measurements recorded in ENVIRONMENT.md and STATUS.json. B01.1 static audit complete; next B01.2 depth/composition. No runtime changes or redundant CI. Manual acoustic/visual review and AI/normative pending preserved. Main untouched.

## B01.2
Static vignette (24% edge opacity), subtle board inset shadow and warm central gradient, occupied slot contact shadow excluding hover/focus. Scoped CSS tdArenaDepthB01 after legacy cascade; original image and geometry preserved by design. Browser test compares geometry with stylesheet enabled/disabled at 1280x720, 1024x768, 1920x1080, checks background and pointer events, summons and exits. Final runtime commit 0c2d70a80ebe55871bb44873d0d4a2c33418dac1. CI pending; rendered visual review pending. Three relevant commits required for cascade correction; concurrency policy retained. No engine or art changes, main untouched.

## B01.3
B01.2 accepted: Chromium 48577289144 12/12, engine 48577288744 success. Lab FPS 59.8/59.6/59.3 at .5/1/2x; impact 309.3/153.8/77.3ms. B01.3 adds two pointer-transparent pseudo-elements on existing effects layer, warm and arcane gradients, opacity-only animation 5.7s/4.8s, open-dialog gating and reduced-motion override. Existing flames/gem and artwork unchanged. Test commit 9c92c75938d84ae8ba6e257ed1a5df0c6da0640d verifies computed animations, pointer transparency, reduced motion, pass and close. CI pending; visual review and actual arena GPU/frame measurements pending. Main untouched.

## B01.4
B01.3 engine 48578091426 18/18; Chromium 48578091476 still running at inspection; consolidated suite retains lighting test. Added 18 fixed CSS particles (6 embers, 8 dust, 4 arcane), 2px, opacity peaks .48/.24/.4, transform and opacity only, no timers, pointer-transparent and aria-hidden, disabled on close and reduced motion. Runtime 360fd7ef5bf787c48f838a98bce182b154c4f6d3; test e8bb5200558a14a32dd40f6dc699e232edcce67e checks counts, computed opacity, motion preference, pass and close. New CI pending; previous run may be canceled by concurrency. Visual review and full arena performance measurement remain pending. Main and engine untouched.

B01.3 final browser result 48578091476: success. B01.4 engine 48578595936 success; browser 48578595889 in progress. Await consolidated browser acceptance before marking B01.4 complete.

## B01.5
B01.4 engine 18/18; browser 48578595889 in_progress. Localized ambient response on existing impact timer (150ms) and successful summon landing (650ms). One transient element max, opacity/transform WAAPI 420/520ms, pointer-transparent, reduced motion guard, cleanup on cancellation and animation finish. Existing sound, combat timings and engine unchanged. Runtime 4e21338f84c9ffee6ee3fea4f011606a3321550e; test 2e9d6e099132af1c772510d470277e21d27c3da2 extends actual combat scenario. CI and visual/performance review pending. Main untouched.

## B01.6
B01.4/5 consolidated acceptance: Chromium 48579025574 14/14; engine 48579025910 success. Earlier 48578595889 canceled by concurrency. Added accessible quality selector, high default, localStorage tharis-arena-quality-v1, low static new lighting and zero particles, medium nine, high eighteen; low response opacity capped. Legacy animations and sound unchanged. Runtime d74f8386602b9fb35a441033fb67a0180c32faf2; tests 53cabef34360775f6323bb63f5d6a81036113561. CI and visual/performance review pending; main untouched.

## B01.7
Engine 48582542598 passed 18/18 including 100 matches; browser 48582542358 returned no jobs at inspection. Comparative Chromium benchmark 1fedb250e36daeae8b4a623af8f305d7403ae552: six 2-second idle arena samples, low/medium/high/high/medium/low, 250ms settling, rAF FPS, p95/max frame interval and animated particle count. No GPU or acoustic measurement; no arbitrary FPS acceptance threshold. Await actual B01_MEASUREMENT logs and consolidated browser success before B01 acceptance or B02 runtime work. Main untouched.

### B01.7 follow-up
Confirmed browser 48582542358 cancelled and 48582802667 pending without jobs via commit workflow metadata. Engine 48582802830 passed 18/18. No B01_MEASUREMENT logs available. No runtime changes or new CI triggers; B02 remains gated on consolidated browser acceptance.

## Beta 1 online
Vercel project tharis-doom-player-beta (prj_t25scTttxKTF7BPzmOJfcEo3b81v), deployment dpl_AjqgAqaKfq7TgXZysBwP5AJsVuAp READY, source preview/arena-pve at 60c6f10cb6720173ad588856f2dbed8d7306d991. Verified domain https://tharis-doom-player-beta.vercel.app; authenticated HTTP 200 for index, catalog and controller, graphics selector and ambientResponse present. Git integration requested with build ignore for all other branches; automatic push deployment not yet independently verified. Default Vercel authentication retained. Main untouched. Browser gameplay and B01 acceptance remain pending.

## Functional-first priority — user decision
Effekseer integration on standby; preserve all assets, tests and measurements in STATUS.json. Resume only after functional Arena stabilization and explicit authorization. Original active checkpoint B02.2 retained. Prioritize unresolved gameplay, AI movement, portal-to-match flow, normative confirmation and functional regressions. Defer complex visual polish; preserve existing animations. No roadmap renumbering or main merge.

## Functional Beta 2 — tactical AI increment
Baseline 68f47d3: engine 48591782796 and browser 48591782697 success; earlier browser 48591408492 cancelled. AI commit 6a7fcfe71e1d3030a6993f9cca9b074da797137f adds legal defensive swap and offensive follow-up/threat scoring; tests dfd0a2902729f90b75b0d09a353c3f041b46df4b. Heuristic weights experimental. New CI and browser swap rendering and Beta deployment verification pending. Effekseer remains standby; main untouched.

## Functional Beta 2 — board reposition and combined offense
Engine 48593361858 passed; prior browser 48593361885 last observed in progress. Controller 405ebc193e934889d368d776209eeafc0b3d0995 exposes instance IDs and reposition events, no complex animation. AI a12a131b3da6c0ec1d21502cfc0c144d4f4788ff scores combined ready attackers; experimental heuristic. Browser test 3af1f8436a82e1ce4a8ea991cbe36b51f26edd0e exercises player swap via UI, identities and both action costs. Grouped CI pending; enemy swap browser-specific coverage pending. Vercel preview dpl_GcVaYTJFJqwg2smr7EctmmABSoSM READY for runtime commit; stable alias not verified. Main untouched; Effekseer standby.

## Enemy swap browser coverage
Test commit 63460382b4d6e3e2759d12dd8aa46beb2f5add50 uses deterministic session fixture with real AI, rules and controller. Runs 48594265984 and 48594265973 pending. Prior Chromium 48593760967 still at HTTP server startup. Permanent Beta alias resolves to old production commit 60c6f10cb6720173ad588856f2dbed8d7306d991; promotion deferred until browser acceptance. No runtime changes. Main untouched; Effekseer standby.

## Chromium diagnostics checkpoint
Engine 48594265973 success; Chromium 48594265984 in progress at combined HTTP/test step; logs returned BlobNotFound. Workflow 07c789e8e7a9e1fb47cfd472753f187adbc1e1ed separates bounded HTTP readiness from grouped Playwright tests and failure diagnostics. Root cause not proven. New runs: [{"id":48594561063,"status":"in_progress","conclusion":null},{"id":48594561058,"status":"pending","conclusion":null}]. Stable Beta promotion gated on browser success. Main untouched; Effekseer standby.

## HTTP readiness verified
48594561063 engine completed successfully. Chromium 48594561058 step 6 HTTP readiness passed; step 7 grouped tests in progress. No confirmed browser failure or acceptance yet. No runtime changes or new CI triggers. Stable Beta promotion remains gated. Main untouched; Effekseer standby.

## Auxiliary functional branch
preview/arena-functional-next from acffdd5. AI rear opening bonus and zero damage avoidance 7f9b2a1; tests 92660ba; isolated workflow b2017b1. Runs [{"id":48595102941,"name":"Arena auxiliary engine","status":"in_progress","conclusion":null,"run_number":1,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48595102941/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48595102941/logs","workflow_id":448667181}]. Main regression 48594561058 still running at step 7. No integration or promotion until acceptance. Main untouched; Effekseer standby.

## Parallel validation checkpoint
{"mainTest":"b3e9d2049ac0881d2bf6e21194ef5e8e57682475","mainEngine":48595321962,"mainBrowser":48595321934,"mainBrowserStatus":"in_progress","auxFailedRun":48595366660,"auxFix":"696b37bd8c0a2ea348f560c1e4419ee9e12c8534","auxRuns":[{"id":48595538819,"status":"in_progress","conclusion":null}],"integration":"pending"}
Auxiliary syntax regression caused by extra closing brace fixed. Main browser pending; no promotion. Main untouched; Effekseer standby.

## Summon efficiency checkpoint
{"approvedAux":"696b37bd8c0a2ea348f560c1e4419ee9e12c8534","approvedRun":48595538819,"browserRun":48595321934,"browserStatus":"completed","efficiencyCommit":"5899a714ad2f23ee10253402375bb9e0aad01405","testCommit":"c8b91773926b73e6ecd7a67846df6e72a15fae3f","newRuns":[{"id":48595803860,"status":"in_progress","conclusion":null}],"integration":"pending browser gate"}
Bounded efficiency and reserve scoring experimental; no promotion yet. Main untouched; Effekseer standby.

## Integrated AI checkpoint
{"approvedAuxRun":48595803860,"approvedMainEngine":48595929261,"swapBrowserRun":48595929178,"integrated":"c592889096876cfbf930882d995f875cb4e430b9","runs":[],"promotion":"pending integrated browser and engine"}
Approved auxiliary AI and tests integrated into preview only. Main untouched; Effekseer standby.

## Threat evaluation checkpoint
{"integratedEngine":48596093400,"integratedBrowser":48596093810,"previousBrowser":"cancelled","threatImplementation":"a5a8ad26375a9a5dca24fedf49c35ebeee68dda6","threatTest":"c2fb7e27128abd8bdb57fe4b537868f308f27bfa","runs":[],"promotion":"pending"}
Keep preview/arena-pve unchanged while integrated Chromium runs to avoid cancellation. Threat heuristic experimental; main untouched; Effekseer standby.

## Positional threat checkpoint
{"approvedThreatRun":48596354034,"integratedBrowser":48596093810,"browserStatus":"in_progress","browserConclusion":null,"positionFix":"43164e98ebb37c4ef132239907ecd1598b8cd2eb","test":"ea504200f4b4fa84adf610bbfeafb2cf629b90ee","runs":[],"promotion":"pending"}
Official target policy reused for immediate risk. Main untouched; Effekseer standby.

## Production release and guard-loss checkpoint
{"production":{"deployment":"dpl_B9tZqWEV2vAu1T5BNAoDnFeUw9uN","commit":"c592889096876cfbf930882d995f875cb4e430b9","domain":"tharis-doom-player-beta.vercel.app","status":"READY","engine":48596093400,"browser":48596093810},"auxiliary":{"failed":48596564951,"implementation":"0b2912cfbcae44b01d60cb3f49988f443d761f5a","tests":"3302df8823d2ce761662c04838ab6fabdbf53965","runs":[{"id":48596990306,"name":"Arena auxiliary engine","status":"in_progress","conclusion":null,"run_number":24,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48596990306/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48596990306/logs","workflow_id":448667181}]},"main":"untouched","effekseer":"standby"}
Production alias verified via Vercel API; deployed browser smoke test pending. Guard-loss heuristic experimental, not released.

## Next-turn risk checkpoint
{"approvedAuxRun":48596990306,"integrated":"4df97591bf59d21019cb3e4621ff0f8d92ca1c3e","experimental":"b2018e358a58d5c47a8caab6ac4005387736f276","productionHttp":{"root":200,"ai":200,"session":200},"productionBrowser":"pending","promotion":"pending integrated regressions"}
HTTP smoke passed on permanent domain; interactive browser not yet tested. Main untouched; Effekseer standby.

## Isolated next-turn simulation
{"engine":48597313258,"browser":48597314052,"browserStatus":"in_progress","browserConclusion":null,"simulation":"87d4131937620ece0afa34875fd3936915e41a26","tests":"536f31691ef51828781d612538495115e7d80653","runs":[],"productionInteractive":"pending"}
Main untouched; Effekseer standby. Keep arena preview unchanged until Chromium completes.

## Production and sequential response checkpoint
{"production":{"deployment":"dpl_5X2sS1VxM9tRHJtSr4JTvCMNUb7J","commit":"4df97591bf59d21019cb3e4621ff0f8d92ca1c3e","status":"READY"},"approved":[48597313258,48597314052,48597617980,48599186589],"integrated":"62d2a34116fe5eb2de9138eb01a28ff94df2cba0","browser":48599186484,"experimental":"89ea27232091d435bafbd316bad75b9cabe6786a","interactive":"pending"}
Keep preview branch unchanged until browser completes. Main untouched; Effekseer standby.

## Batched release and search optimization
{"approvedAux":48600505367,"integrated":"9cffad44db52b84cf37cf7c7b60bb8dd3f24da69","engine":"success","browser":null,"optimization":"79c0b80c0af813b709fe0e7ccb0fc6036667df6b","optimizationRuns":[{"id":48600676793,"name":"Arena auxiliary engine","status":"queued","conclusion":null,"run_number":41,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48600676793/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48600676793/logs","workflow_id":448667181}],"releasePolicy":"batch approved changes; Vercel quota 402; production remains 4df9759","main":"untouched","effekseer":"standby"}
Do not trigger production deployments until quota clears; group approved changes. Preserve active Chromium run.

## Reposition and benchmark checkpoint
{"browser":48600542664,"browserConclusion":null,"optimization":48600676793,"optimizationConclusion":null,"benchmarkAndReposition":"219adf9d9d3b7c853bf2345524a2a03333b92a4a","runs":[{"id":48600844740,"name":"Arena auxiliary engine","status":"queued","conclusion":null,"run_number":45,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48600844740/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48600844740/logs","workflow_id":448667181}],"release":"batched; no Vercel request","main":"untouched","effekseer":"standby"}
Timing diagnostic not a performance guarantee. Keep principal unchanged until browser concludes.

## Action opportunity cost checkpoint
{"chromium":48600542664,"chromiumSteps":"success; job status in_progress","approvedOptimization":48600676793,"integrated":"0f111ffae790bd96c387b9d94d92def4069da3b0","benchmark":48600844740,"benchmarkStatus":"queued","actionCost":"67a78313b3641d7a883298f4bf935d9074524b5c","release":"batch; no production deployment","main":"untouched","effekseer":"standby"}
Benchmark measurement pending; new cost weights experimental.

## Ranked actions and benchmark
{"benchmark":{"run":48600844740,"totalMs":178.74,"decisions":20,"meanMs":8.937},"costRun":48600983348,"ranking":"dda62c59f76576ba3a1a96df46084a209235959b","rankingRuns":[{"id":48601324935,"name":"Arena auxiliary engine","status":"queued","conclusion":null,"run_number":53,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601324935/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601324935/logs","workflow_id":448667181}],"principal":"c4e81b38932aed0539d9b680715b4aa9f44fe425","release":"batch","main":"untouched","effekseer":"standby"}
Pending final job conclusions before integration; timing is baseline only.

## Same-turn lookahead
{"statuses":[{"id":48600983348,"status":"completed","conclusion":"success"},{"id":48601006922,"status":"completed","conclusion":"success"},{"id":48601007119,"status":"in_progress","conclusion":null},{"id":48601324935,"status":"queued","conclusion":null}],"lookahead":"8c14c1b2a95845d56ca95c18bf4883568eec9d3e","runs":[{"id":48601494418,"name":"Arena auxiliary engine","status":"queued","conclusion":null,"run_number":57,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601494418/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601494418/logs","workflow_id":448667181}],"baselineMs":8.937,"comparison":"pending","principal":"c4e81b38932aed0539d9b680715b4aa9f44fe425","release":"batch","main":"untouched","effekseer":"standby"}
Experimental top-four first actions, two-action horizon, second score weight 0.5. Await regression and benchmark before integration.

## Diversified tactical lookahead
{"statuses":[{"id":48601324935,"status":"queued","conclusion":null},{"id":48601494418,"status":"queued","conclusion":null},{"id":48601561108,"status":"queued","conclusion":null},{"id":48601561083,"status":"queued","conclusion":null}],"integrated":"cde0f4a1f2e26d6df055bb66c7aab2a9313a892a","experimental":"9b1d4c421c512331f250dec12693695be552e234","runs":[{"id":48601699271,"name":"Arena auxiliary engine","status":"queued","conclusion":null,"run_number":61,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601699271/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601699271/logs","workflow_id":448667181}],"baselineMs":[8.937,7.85],"release":"batch","main":"untouched","effekseer":"standby"}
Await benchmark and approval before integrating experimental planner.

## Queue and candidate selection checkpoint
{"statuses":[{"id":48601324935,"status":"queued","conclusion":null},{"id":48601494418,"status":"queued","conclusion":null},{"id":48601561083,"status":"queued","conclusion":null},{"id":48601561108,"status":"queued","conclusion":null},{"id":48601699271,"status":"queued","conclusion":null}],"experimental":"c15c9e5ff557d1bcfd5785feab81ad8c2b6c83ab","runs":[{"id":48601897926,"name":"Arena auxiliary engine","status":"queued","conclusion":null,"run_number":66,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601897926/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48601897926/logs","workflow_id":448667181}],"baselineMs":[8.937,7.85],"queue":"root cause unconfirmed; auxiliary path filter added","release":"batch","main":"untouched","effekseer":"standby"}
No unapproved strategy integrated. Benchmark pending.

## Approved planner and performance checkpoint
{"approvedRuns":[48601324935,48601494418,48601561083,48601561108,48601699271,48601897926],"meanMs":[8.937,7.85,6.6245,18.5025,38.053,36.844,53.3005],"integrated":"982de47ccb6c20adb038836866f6ff3b23956f3b","experimental":"123c320900744ad3bbd13fd1251bd635b2736942","runs":[],"local":"Node 22 available; direct GitHub DNS unavailable","release":"batch","main":"untouched","effekseer":"standby"}
Performance regression observed; no release until reviewed. Local clone blocked by DNS.

## Paired benchmark and portable runner
{"approved":[48602839970,48602840105,48602902951],"meanMs":{"principal":37.3065,"auxiliary":28.607},"approvedSource":"123c320900744ad3bbd13fd1251bd635b2736942","experimental":"4c486fd9dc200dc6966801c26862bfe26a465c4a","localRunner":"scripts/arena-local-regression.cjs; not executed locally","pairedBenchmark":"pending","release":"batch","main":"untouched","effekseer":"standby"}
Run node scripts/arena-local-regression.cjs from a complete checkout. Local execution not verified.

## Mutable board cloning and paired benchmark
{"approved":[48603766743,48603696868],"chromium":[{"status":"in_progress","conclusion":null}],"pairedMs":{"ranking":7.481,"planning":36.747},"experimental":"6711a5d1f787cfb7cef252827f2eda9cf0a3fe05","runs":[{"id":48604148266,"name":"Arena auxiliary engine","status":"in_progress","conclusion":null,"run_number":69,"jobs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48604148266/jobs","logs_url":"https://api.github.com/repos/lordsaruman/tharis-doom-investor-experience/actions/runs/48604148266/logs","workflow_id":448667181}],"local":"Node v22.16.0 verified; connector file reads succeeded; local test execution not completed","release":"batch","main":"untouched","effekseer":"standby"}
Await regression and comparative benchmark before integrating clone optimization. Portable runner now invoked by auxiliary CI.

## Clone equivalence checkpoint
{"approved":[48604148266,48603767031],"pairedMs":[0.714,3.411],"principal":"e18f8eebf5568c830729f3ed179471379cb36759","equivalence":"40 deterministic boards, pending","local":"CI runner passed; independent transfer pending"}

## Equivalence approval and full-match regression
{"approvedRuns":[48604496457,48604559519],"equivalence":40,"meanMs":{"json":3.763,"optimized":0.695},"chromium":48604496551,"chromiumStatus":"in_progress","preview":"dpl_TdndzeE4H2UfoHrZbEu5eQNEL9uU","local":"pending","main":"untouched","effekseer":"standby"}
Full-match tests added on auxiliary branch; promotion awaits Chromium.

## Full-match approval and asymmetric scenarios
{"approvedRuns":[48604983667,48604496551],"engineTests":47,"vercel":{"status":402,"retryAfter":86400,"preview":"dpl_TdndzeE4H2UfoHrZbEu5eQNEL9uU"},"asymmetric":"four scenarios pending","local":"independent execution pending","main":"untouched","effekseer":"standby"}

## Asymmetric approval and AI profiles
{"approved":[48605213167,48605232435],"tests":{"principal":46,"auxiliary":51},"chromium":48605213465,"profiles":"experimental","local":"pending","main":"untouched","effekseer":"standby","release":"batch"}

## Profile benchmark
{"approved":[48605496660,48605521492],"chromium":48605496654,"benchmark":{"environment":"connector JavaScript runtime, actual fetched source","matches":18,"offensive":[3,0,3,101,96,120,120,5,1],"defensive":[3,0,3,102,99,117,120,9,0],"balanced":[3,0,3,101,99,118,120,8,0]},"calibration":"experimental","nativeLocal":"pending","main":"untouched","effekseer":"standby"}

## 72-match benchmark and profile integration
{"matches":72,"columns":["wins","draws","losses","kills","deaths","attack","summon","move","swap"],"original":{"offensive":[2,0,10,184,216,200,240,7,0],"defensive":[5,0,7,190,204,214,240,7,2],"balanced":[3,0,9,192,211,203,240,9,1]},"calibrated":{"offensive":[3,1,8,193,215,211,240,7,1],"defensive":[5,0,7,190,203,214,240,7,1],"balanced":[3,0,9,192,211,203,240,9,1]},"balancedIdenticalTraces":12,"approvedRuns":[48606165154,48606165208,48606191343],"main":"untouched","effekseer":"standby","offensive":"integrated pending combined regression","defensive":"experimental protection gain","selector":"session configuration implemented; UI pending"}

## Visual profile selector
{"approvedRuns":[48607194397,48607194065,48607222785],"selector":"portal free mode only; balanced default; replay preserves profile; pending browser regression","main":"untouched","effekseer":"standby"}

## Protocolo obrigatório de recorrências
Antes de repetir uma operação que falhou, consultar `ERROR_REGISTRY.json`. Buscar por sintomas, código e componente. Aplicar soluções verificadas, registrar tentativas e resultados, atualizar recorrências apenas quando observadas. Se não houver correspondência, investigar causa, registrar evidências e continuar atividades independentes. Não declarar solução homologada sem validação. Ler este protocolo em toda retomada. Preservar main e Effekseer em standby.

## Governança transversal obrigatória
Consultar `docs/governance/ERROR_PROTOCOL.md` e `docs/governance/ERROR_REGISTRY.json` no início de cada retomada e diante de erros; atualizar registros junto aos commits.

Chromium 48609744453: 18 passed, 2 failed. ERR-006/007 candidate fixes; pending grouped regression. No integration yet.

48-match comparative benchmark: defensive 5 wins/7 losses unchanged, deaths 204→203, moves 7→8, swaps 2→3; 12 balanced traces identical. Engine 48612141475 success. Browser in_progress null.

48612141633: 19/20; reopen passed, swap failed despite enemy cost restriction. Instrument actual session dispatch and assert summon immediately; pending CI.

48612891776 Chromium 20/20, keyboard swap trace confirmed. Added identical mouse variant to isolate input modality. Pending grouped validation.

48613729278: 20/21; mouse selection fails before summon. Candidate pointer capture removal and pointerleave cleanup; pending validation.

48614796115: 20/21, pointer capture removal ineffective; reverted. Capture pointer targets and selection indices. Engine 48614796183 passed.

B03 independent functional coverage: simultaneous lethal combat, graveyard identities, ordered events, surviving damage and atomic rejection of repeated attack. Both tests passed against fetched engine in connector runtime; native CI pending. Pointer trace 48618721878 still running.

48619051642 pointerdown DIV, pointerup IMG index 6, click DIV; stabilize button hitbox by moving transforms to image only. Visual and mouse acceptance pending. Principal 48619395926 and 48619395974 passed.

ERR-007 resolved; principal post-integration engine 48646102227 and Chromium 48646102216 passed. Visual review pending.

## B03 combat edge-case regression checkpoint
Commit 0a6be372c653f4a7d5cb7c29aeede708231b9d6c adds zero attack, denied target atomicity and lethal defender retaliation tests. CI validation pending; no new runtime behavior claimed. Main untouched; Effekseer standby.

## B03 combat identity checkpoint
Previous engine 48663438189 passed; browser 48663438244 in progress at inspection. Attack declaration includes sourceInstanceId and targetInstanceId (7b00637b); dedicated test ecd68e2f. New grouped CI pending. Main untouched; Effekseer standby.

## B03 interaction checkpoint
{"implementation":"106e58400845347e81ab7af76266a3990c4828ec","tests":"eb56bf5f049c4e3c493eb8bf1a52e8d45d3116e7","validation":"pending; static smoke checks only, dedicated browser behavior tests required","main":"untouched","effekseer":"standby"}
Selection cancellation, legal reposition highlights and unavailable swap feedback implemented. Visual acceptance pending.

## B03 interaction behavioral regression
{"tests":"61e64f8ae24c55c772edf977f8bfed33ffbc90f0","previousEngine":48664000296,"previousEngineConclusion":"success","engine":48664153090,"browser":48664153123,"validation":"pending","main":"untouched","effekseer":"standby"}
Existing swap fixtures expanded to assert cancellation, legal move/swap highlighting, rejected unavailable swap without dispatch and feedback. Await Chromium before acceptance.
