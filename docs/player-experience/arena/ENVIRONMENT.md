# B01.1 — Auditoria estática do ambiente
Branch preview/arena-pve. Escopo: somente Arena, sem alterar regras ou artes.
## Inventário vigente
- Cenário: assets/arena-cenario-medieval-v5.webp, aplicado em tdArenaV5 e sobrescrito por tdArenaV7 (center/100% 100%).
- Layout: tdArenaV4 limita largura/altura à proporção aproximada 1.776; tabuleiro inset 13% 18% 14% 18%, z-index 1; duas faixas com cinco colunas e duas linhas.
- Slots: tdArenaMinimalSlotsFinal, borda discreta e proporção 889/1770.
- Pilhas: arena-deck-v8.webp e arena-cemiterio-v8.webp; tdArenaPilesV7.
- Perfis: arena-perfil-oponente-v6.webp e arena-perfil-jogador-v6.webp; tdArenaComponentsV6 e tdArenaPolishV9.
- Efeitos ambientais: td-v6-effects, z-index 3, pointer-events none, overflow hidden; linha arcana, gema, fogo e bandeiras. tdArenaBeamBoundsV10 limita feixe; tdArenaPolishV9 usa recorte da arte do cenário nas bandeiras.
- Suprimentos: tdArenaHandsSuppliesV11, z-index 9; mãos tdArenaHandMirrorV12.
## Riscos e critérios
Sobreposições CSS com !important e fundos antigos: não remover sem regressão. Preservar proporções, coordenadas, alvos, legibilidade, cliques e ordem de camadas. Efeitos ambientais não podem bloquear comandos, alterar estado ou sobreviver indevidamente ao encerramento. Movimento reduzido e qualidade gráfica devem ser testados. Não substituir cenário aprovado sem revisão visual.
## Plano
B01.2 profundidade/composição; B01.3 iluminação; B01.4 partículas; B01.5 integração; B01.6 qualidade gráfica; B01.7 homologação. Preferir camadas CSS isoladas, sem novas artes até avaliação. Capturas em resoluções distintas e comparação visual manual pendentes. Auditoria de código, não inspeção visual renderizada.
## Referência B00
Chromium 48576257853, job 149257491922, commit 5811215cd9b46006cfda411e0cf77db8e7c3d131, 11/11; motor 48576257697, 18/18.
Velocidade | duração observada ms | impacto ms | FPS | maior intervalo ms | quadros
0.5 | 5030 | 315.5 | 59.8 | 16.8 | 301
1 | 2531 | 157.1 | 59.7 | 16.8 | 151
2 | 1281 | 78.6 | 59.3 | 16.8 | 76
AudioContext running/closed aprovado. Chromium headless Ubuntu 22.04; não comprova latência acústica ou desempenho doméstico.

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
