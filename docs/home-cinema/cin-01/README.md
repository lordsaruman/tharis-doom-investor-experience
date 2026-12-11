# CIN-01 — revisão dos recortes anatômicos

Protótipo isolado sobre `d802c1600a2d188b309429c0ee60aa24296d41cf`. O céu segue a direção diagonal das nuvens, com relaxamento dentro da máscara e transferência de textura de trechos vizinhos. Os pixels fora da máscara são comparados byte a byte com o PNG original. As raízes das asas e da cauda têm maior sobreposição e os contornos usam 16 amostras por pixel para suavizar as bordas.

| Evidência | Leitura |
| --- | --- |
| [Céu a 100%](evidence/sky-100.png) e [close a 200%](evidence/sky-200.png) | Original à esquerda, reconstrução à direita. |
| [Articulações a 400%](evidence/joints-extremes.png) | Original, extremo do quadro 04 e extremo do quadro 10. Inspecione halos nas duas raízes das asas e na saída da cauda à direita do torso. |
| [GIF de inspeção](evidence/inspection.gif) e [folha de quadros](evidence/inspection.png) | Loop de 12 quadros. Na folha, a primeira linha mostra original, céu e recortes. |
| [Demonstração](index.html) | Reprodução a 100%, zoom a 200% limitado à largura da tela e quadro estático com movimento reduzido. |
| [Manifesto](evidence/manifest.json) | Origem, pivôs relativos ao recorte de 250 × 150, hashes e diferenças médias de RGB entre quadros adjacentes, incluindo o fechamento do loop. |

A inspeção em escala nativa e ampliada mostra continuidade da diagonal atrás da asa direita e juntas ligadas nos extremos. O céu reconstruído ainda apresenta textura desigual visível na ampliação. A cobertura automatizada verifica três pixels por junta em cada quadro, além de margem geométrica, integridade do original e pixels fora da máscara. A análise de pixels complementa a revisão visual dos contornos e do loop.

## Reprodução

Instale as dependências na raiz do repositório com `npm install --no-save --no-package-lock pngjs@7.0.0 gifenc@1.0.3 playwright@1.66.0`. Rode `node docs/home-cinema/cin-01/build.cjs` e compare os arquivos gerados com o manifesto. Sirva a raiz em HTTP na porta 8080, instale o Chromium do Playwright ou selecione o Chrome local com a variável de ambiente `CIN_CHROME_CHANNEL=chrome` e rode `node docs/home-cinema/cin-01/browser-test.cjs`.

[Gerador](evidence/build.txt), [teste do protótipo](evidence/browser-prototype.txt) e [regressão do Cinema](evidence/browser-regression.txt) passaram localmente com Node v26.14.0 e Chrome. A regressão existente rodou em uma cópia temporária que seleciona o canal Chrome, sem gravação de vídeo. Desktop, mobile e movimento reduzido passaram em ambas as suítes. As evidências correspondem ao conteúdo desta revisão. A execução em runner independente permanece pendente.

A revisão do PR localizou `/mnt/data/recut13.zip` em outra sessão, com 23 entradas, incluindo `inspection.png` e `test.py`. O caminho não estava acessível no checkout Windows. Nenhum arquivo existente da abertura ou do recut13 foi substituído. A reconciliação do ZIP continua pendente antes de qualquer integração.
