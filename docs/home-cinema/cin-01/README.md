# CIN-01 — recortes anatômicos do dragão

Protótipo isolado sobre d802c1600a2d188b309429c0ee60aa24296d41cf.
Os quatro recortes RGBA preservam os pixels RGB do PNG original na área visível. As juntas têm sobreposição para o movimento de asas e cauda. A reconstrução interpola pixels de céu a partir da vizinhança.

- [Folha de inspeção](evidence/inspection.png). Primeira linha: original, céu reconstruído e camadas sobre branco. As quatro linhas seguintes mostram os quadros 01–12 em ordem.
- [Manifesto com pivôs, origem e SHA-256](evidence/manifest.json). Os pivôs usam pixels relativos ao recorte de 250 × 150, com origem no canto superior esquerdo.
- [Protótipo animado](index.html). Sirva a raiz do repositório em HTTP local para abrir o protótipo e navegar até a abertura.
- [Regressão do protótipo](evidence/browser-prototype.txt) e [regressão existente](evidence/browser-regression.txt). Ambas terminaram com código 0 em Chrome local e Node v26.14.0. A suíte existente rodou em cópia temporária com apenas o seletor do executável alterado para o canal Chrome, sem gravação de vídeo.

Para reproduzir, instale pngjs (7.0.0) e playwright localmente com npm install --no-save --no-package-lock pngjs@7.0.0 playwright. Na raiz do repositório, rode node docs/home-cinema/cin-01/build.cjs. Com o servidor na porta 8080, rode node docs/home-cinema/cin-01/browser-test.cjs. A geração verifica o SHA-256 do original, 12 hashes de quadros distintos e margem geométrica para os quatro recortes em todos os quadros.

Na inspeção da folha, a forma original do dragão não aparece sobre o céu reconstruído e as articulações permanecem ligadas na escala nativa. A interpolação suaviza a textura sob a asa direita e deixa faixas tênues no céu isolado. A qualidade das junções e da reconstrução ainda depende de revisão visual independente antes da integração. A referência recut13 não foi localizada como arquivo no checkout ou nas pastas locais pesquisadas. A alteração está limitada a esta pasta e não regrava assets existentes.
