# CIN-02 — água da abertura cinematográfica

Protótipo Canvas2D independente, sobre o checkpoint d802c1600a2d188b309429c0ee60aa24296d41cf. Fonte de 1672 × 941, PNG original com SHA-256 6426e319ce5c35a4a19701e70ef498e2da2433680bf7ea2e5777179ec5094329. Os limites históricos foram usados como referência e os contornos foram traçados nas ampliações da arte original. O rio acompanha o trecho frontal visível, com oclusões na margem.

## Inspeção

- [Protótipo](index.html). Alterna original e composto, fundo reconstruído, água, espuma, névoa, pausa e zoom. O zoom em telas estreitas tem rolagem dentro do painel. Carga incompleta ou movimento reduzido mantém a arte estática.
- [Folha geral](evidence/inspection.png), [100%](evidence/close-100.png), [200%](evidence/close-200.png) e [400%](evidence/close-400.png). Em cada faixa, original, quadro inicial e meio do ciclo.
- [Ciclo GIF](evidence/inspection.gif), [manifesto SHA-256](evidence/manifest.json) e [métricas do navegador](evidence/metrics.json).
- [Desktop](evidence/desktop.png), [mobile](evidence/mobile.png) e [movimento reduzido](evidence/reduced.png).

## Checkpoint por etapa

| Etapa | Evidência |
| --- | --- |
| 02.01 | Reserva no commit de governança 1ee6087d314bcbc5049742f2309b2deeb7245499. Base remota e HEAD da worktree conferidos. |
| 02.02 | Seis recortes RGBA em evidence/layers, máscaras binárias de proteção e máscaras de impacto em evidence/masks. Contornos subpixel com exclusão cromática de capa, vegetação e rocha escura. |
| 02.03 | Patches locais em evidence/patches. A fonte é a vizinhança seca transversal ao fluxo. A visualização do fundo expõe o resultado isolado. |
| 02.04 | Mapas tangentes em evidence/flow. Duas amostras de textura original usam advecção com transição contínua. A intensidade cai nos extremos do percurso. |
| 02.05 | Turbulência e partículas com seed 2902, moduladas pela máscara de impacto e dissipação contínua. |
| 02.06 | Névoa de baixa opacidade restrita ao entorno imediato dos impactos e aos pixels de água elegíveis. |
| 02.07 | Atlases de 24 quadros carregados uma vez. Canvas com DPR limitado, pausa por visibilidade e retorno à abertura. |
| 02.08 | [Geração e integridade](evidence/build.txt), [protótipo](evidence/browser.txt) e [regressão da abertura](evidence/regression.txt). |
| 02.09 | Evidências, hashes, inspeção e checkpoint consolidados nesta pasta. Próximo marco é revisão independente antes de qualquer integração. |

## Reprodução

Na raiz do checkout, instale `pngjs@7.0.0 gifenc@1.0.3 playwright@1.66.0` com `npm install --no-save --no-package-lock`. Rode `node docs/home-cinema/cin-02/build.cjs`. Sirva a raiz na porta 8080. Use o Chromium instalado por Playwright ou selecione o Chrome do sistema com `CIN_CHROME_CHANNEL=chrome`. Rode `node docs/home-cinema/cin-02/browser-test.cjs`. O teste grava 30 segundos por modo e perfil, após aquecimento, sem vídeo. Para a regressão existente rode `node docs/home-cinema/browser-test.cjs` com o diretório home-results criado. Nesta execução em Windows, a regressão usou uma cópia temporária que seleciona o Chrome local.

## Limitações para revisão

Os patches são estimativas do fundo oculto. A arte achatada não contém os pixels reais por trás da água translúcida. A composição usa uma única contribuição opaca de água por pixel elegível para evitar duplicação com a imagem estática, mesclando a textura advectada com a cor original junto às bordas. O fundo reconstruído é inspecionável separadamente. A prova byte a byte cobre os pixels fora da união das máscaras. A classificação visual dos contornos e das aproximações de rocha e névoa ainda requer revisão. O alvo de 60 FPS depende do hardware, e as métricas do processo são amostras do heap JavaScript.

Reprodução dos hashes em isolamento local. Runner em outro ambiente permanece pendente sob a restrição de não iniciar automações. Sem alteração do index funcional, arte original ou assets existentes. Sem integração, deploy ou merge.

## Resultados desta execução

Chrome 158.0.8127.108 e Node v26.14.0 no Windows. Gerador, protótipo e regressão da abertura retornaram código 0. Os 53 arquivos do manifesto conferiram após regeneração, incluindo os contornos e o GIF. O manifesto original e o regenerado tiveram SHA-256 cef88ea037d78408d4c7448a7b68633a6a1db49dcd38a6e6e5100063005ba173.

Desktop e mobile tiveram mediana de 16,7 ms e p95 de 16,8 ms tanto no original quanto na composição, em quatro amostras de 30 segundos. O teste mobile usou emulação de viewport e toque. O heap JS amostrado foi de 2,77 a 3,27 MB no desktop e de 2,82 a 3,32 MB em mobile, do original para a composição. Sem overflow do documento. Pausa, visibilidade simulada, resize, movimento reduzido, retorno à abertura e falha induzida de atlas passaram. A falha de atlas acionou o fallback esperado. Nenhum erro espontâneo de decodificação foi observado.
