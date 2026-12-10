# Abertura cinematográfica — continuidade

Escopo aprovado: somente #inicio e aparência do cabeçalho/barra de pilares enquanto #inicio estiver visível. Preservar navegação, textos, arte original e demais sistemas. Não integrar main sem homologação.

Base main: 1b473ba42ae673ced60da2a83d7c54b0ef159bd4. Implementação inicial: ce0ba06eae308b495acc7aec9580ac8015350f16. Branch preview/abertura-cinematografica.

## 12 etapas
1. Refinamento visual: implementado, validação estática aprovada, visual pendente.
2. Separação de arte: pendente; cenário composto assets/inicio/inicio-cenario-meredith-v3.png.
3. Parallax: pendente, depende das camadas.
4. Personagem: pendente.
5. Dragão: pendente.
6. Cachoeiras: pendente.
7. Bandeiras: pendente.
8. Atmosfera: efeitos existentes preservados; aprimoramento pendente.
9. Logotipo e botões: refinamento parcial implementado, brilho existente preservado; entrada cinematográfica pendente.
10. Áudio: pendente, opt-in e restrito à abertura.
11. Otimização: pendente; preservar reduced motion e mobile.
12. Testes e homologação: pendente.

## Validação realizada
Leitura pós-commit: removendo apenas style#tdHomeCinemaV1, index.html é idêntico ao main consultado. Compare GitHub confirmou apenas index.html alterado antes deste documento. Não houve teste em navegador. Nenhuma publicação em main.

## Próxima ação
Inventariar arquivos gráficos e dimensões, preparar camadas sem alterar composição; validar visualmente desktop/mobile, foco, reduced motion e navegação para todas as seções. Não simular animações independentes como concluídas. Manter fallback original. Antes de integrar, reaplicar sobre main atualizado e executar regressão.

## Atualização 02
Commit 039cad7155b98afad41dabc0bc77701538d7fc76. Inventário confirmado via API: cenário v2 2758948 bytes, v3 3011267 bytes, logo 1929295 bytes; README. Sem recortes independentes na pasta. Implementado parallax atmosférico parcial: ar, névoa, partículas e luz solar com profundidades diferentes; arte original e interface fixas; limites 8px/5px, requestAnimationFrame, reset ao sair/ocultar, desativação para toque e reduced motion. Etapas 2 e 3 parciais; 8 parcial. Comparação exata após remover os dois blocos V2 confirmou preservação do checkpoint anterior. Main permanece 1b473ba42ae673ced60da2a83d7c54b0ef159bd4. Não houve teste de navegador nem inspeção de pixels dos PNGs; não homologado. Próximo: executar testes de navegador, obter PNG original para recorte e reconstrução das áreas ocultas, preparar camadas reais e só então animar personagem, dragão, água e bandeiras. Não confundir sobreposições atmosféricas com recortes da arte.

## Atualização 03
Workflow bc06da2efe8516d225792167232cd82011fbeea0 e teste 65fceb7bea404e4beb165cabce6a17a06db9bd6e. Run 48606964287 em andamento na última consulta. Chromium desktop/mobile/reduced motion, decode das artes, limites de parallax, navegação Sandbox, screenshots e exportação do PNG original em home-cinema-results. Acesso direto ao raw falhou por DNS no ambiente local. Nenhum recorte ou animação individual foi produzido nesta atualização; aguardar resultado e inspecionar arte antes de recortar. Main confirmada no mesmo SHA; index.html não modificado nesta atualização. Próximo: consultar run, corrigir falhas, obter artefato e inspecionar pixels; preparar máscaras e camadas reais. Não homologar sem resultados.

## Atualização 04
Run 48606964287: checkout, Node e npm aprovados; instalação Chromium em andamento; nenhum artefato disponível na consulta. Commit 95a6167a040a220527f4647bdbc2dca00e1e22fe separa exportação original em job artwork (home-original-art), independente do browser, adiciona espera HTTP e timeout de 15 minutos. Nenhuma falha de teste confirmada, nenhuma camada física criada; não alterar arte sem inspeção. Próximo: consultar runs do commit 95a6167a040a220527f4647bdbc2dca00e1e22fe e deste checkpoint, recuperar artefato, validar screenshots e preparar recortes. Sem alterações funcionais nesta atualização.

## Atualização 05
Run 48606964287 aprovado (job browser success); artefatos 16432947952 e 16433574812 disponíveis. Original recuperado e aberto localmente, 1672x941, composição inspecionada. Commit abbaa225ad3d4367513ab13cb107f2b57ec21931 cria máscaras SVG de quatro regiões de água e duas bandeiras, reutilizando pixels do PNG original e animando luminosidade, alinhamento responsivo via ResizeObserver; sem reconstrução de fundo ou movimento geométrico. Commit 13bbc0da463afb481a822f04b159730233dd72a2 amplia testes de máscaras e reduced motion. Nova regressão ainda não homologada; verificar alinhamento visual e ajustar contornos. Personagem e dragão pendentes; água e bandeiras parciais. Não confundir máscaras de iluminação com recortes completos. Main não deve ser integrada.

## Atualização 06
Commit 923127e3bd0233fd5ea4212e7b10c7fa272f7d84 refina polígonos de água e bandeiras após inspeção do PNG e move texturas dentro de clips fixos. Não é simulação física de tecido/fluido. Protótipos locais dragon-cut.png e dragon-background.png (227x119, origem x1098 y74 no PNG 1672x941), máscara poligonal dilatada e inpaint Telea; não publicados nem integrados, precisam revisão de bordas e reconstrução. Personagem pendente. Run 48607459041 consultado: [{"name":"browser","status":"completed","conclusion":"success"},{"name":"artwork","status":"completed","conclusion":"success"}]. Próximo: validar regressões e screenshots, refinar e publicar recortes reais, integrar dragão com fallback, separar personagem. Não homologar antes de inspeção visual.

## Atualização 07
Commit 71fc4cdbb92a9f8c4e1bdb3e3f9419561aafa458 adiciona máscaras de cabelo e capa com movimento de textura localizado, sem separar silhueta. Teste atualizado para quatro imagens no commit c5e8edadc40e536be8aada137ccaf17dbd1e7d6d. Run 48607870850 ainda em andamento (artwork success). Dragão: PNGs locais não publicados; conector de criação de blob exige base64 e não possui transferência direta de arquivo local. Voo e asas pendentes. Capturas da nova regressão ainda não inspecionadas. Próximo: validar runs, transferir recortes com mecanismo binário ou gerar no CI, integrar somente após inspeção visual. Main preservada.

## Atualização 08
Runs 48607870850 e 48608156959 falharam por seletor SVG ambíguo; corrigido f88707caa147d719eb677c3aef463b3182eeb122. Script de recorte e inpaint b7879220f867111fb90fa847c4e4ca0e11f9c63f; workflow 613344377eee898992ca2fda8270d10717c10a83 gera e publica protótipos somente na preview. Voo e compressão vertical do sprite inteiro (não asas articuladas) d8d2b7013c9e8c6af63f8fdfb923fc1053d0822c, fallback original se assets ausentes/reduced motion. Testes 34584afc9274459639e1b09aed375b779417efaf e geração antes do browser 2e8980d0eefdebba26197de90fd6be0b7aa49d6e. Aguardar CI, verificar publicação e screenshots; polígono aproximado não homologado. Personagem sem refinamento adicional nesta atualização. Main não integrar.

## Atualização 09
Run 48609129106: PNGs publicados e confirmados via API; browser steps success. Artefatos 16435418001 e 16435911950 baixados e desktop/mobile e recortes inspecionados. Defeito visual: patch retangular no céu e partes do dragão original remanescentes; mobile recorta dragão e cabeçalho na captura. Commit 830a1a8026a0e32756989dab80d8c32428ab7e76 redesenha polígonos de corpo e asas e usa alpha no patch de céu. cc11622e4835c4dbc2cd34bffba5cd97dfcb942c publica novos PNGs; 5e7d9c107baa5ddf5a9f23dbdbaff4a4761486fe integra rotação independente das asas e entrada suave do centro; 00ce0337b7b62f7bab34b874cb313df456c6a487 atualiza teste. Novos recortes aproximados e ainda não homologados; validar screenshots e pivôs. Personagem e atmosfera sem refinamento adicional. Main preservada.

## Atualização 10
Run 48609528768 todos jobs success. Artefatos 16434617775 e 16434597098 recuperados; desktop/mobile e recorte integral inspecionados. Patch retangular menos evidente; mobile corta personagem e cenário. Commit 4e29491f10cf4b4e77470157f890de22034310fc ajusta pivôs aproximados e amplitude das asas, desacelera cabelo/capa e sol, tenta reenquadramento mobile e adiciona som de vento sintetizado opt-in, desligado ao sair/ocultar. Teste de áudio 6c06324c8c1de7ab0f0efbd4a011bb178a625b66. Não houve novo recorte de pixels, nem validação de movimento por vídeo ou escuta; verificar nova regressão e screenshots. Main preservada.

## Atualização 11
Run 48609960249: todos os jobs success, incluindo áudio opt-in e parada na navegação. ebe4266ba416777cf7bca7a0862be2076fb7fb86 grava WebM em três contextos com espera 12.5s; 81bb362af045acf6e3f9438dbf9f7776aff43109 pausa animações ocultas e libera nós de áudio; b4da1d2aede4107f8d52ab136053962414fbb12c cria pacote beta independente (index/assets) após browser success. Beta é artefato local, não deploy público; dependências externas não auditadas. Vídeos ainda não recuperados, qualidade sonora não escutada, desempenho não medido e defeitos gráficos/mobile não corrigidos nesta atualização. Próximo: validar run, baixar vídeos e beta, revisar movimento e responsividade, medir desempenho. Main preservar.

## Atualização 12
Run 48610217002 consultado; geração gráfica aprovada, browser ainda não confirmado na consulta inicial. dcc9bf692b09edd4abd9a4ebac842325a9df6667 ajusta enquadramento mobile 12%, mantém dragão original estático em telas <=600px e suaviza loop de vento de 12s com fade. b0afca86803ab0107da632833a3923c60330375d instrumenta mediana/p95 de frame, navegação e overflow. Vídeos e beta ainda indisponíveis na consulta de artefatos; não houve escuta, medição efetiva ou homologação. Main preservar. Próximo: recuperar artefatos e validar pacote e correções.

## Atualização 13
Runs 48610217002 e 48610478605 todos jobs success. Beta atualizada artefato 16436481051 (62841064 bytes), ZIP íntegro; resultados 16436421158 recuperados. Métricas desktop mediana 49.9ms p95 50.1ms nav 307.8ms; mobile 16.7/16.7/259.5; reduced 16.7/16.7/311.9; overflow false todos. Medição com gravação, não benchmark isolado. Vídeos WebM sem áudio; primeira versão inspecionada por quadros amostrados, última recuperada. Execução local independente tentada, Chromium bloqueou localhost ERR_BLOCKED_BY_ADMINISTRATOR; não homologada. Beta entregue para revisão visual, sem deploy. Próximo: medir sem gravação, otimizar desktop, revisar última captura e áudio, validar pacote em ambiente permitido. Main preservada.

## Atualização 14
c73c3faaebed9f577dff8b13ea787cb25f038533 separa benchmark sem vídeo; aafff4fbf4be39ada1813ad294616d6a61ccc252 executa ambos. 489b9fb2f8f8b07946213ee6d07a353db02c7f09 remove filtros animados caros, sujeito a revisão visual. Vercel projeto tharis-doom-player-beta existente compartilhado com Arena, último deploy cancelado e SSO ativo; não alterar produção nem proteção. Métricas, áudio por escuta, execução independente e publicação online ainda pendentes.

## Atualização 15
Pages independente lordsaruman/tharis-doom-cinema-beta, workflow f7a675cf7fcb2f8d5a17f4d5dddcf62421fa5f96, run 48613389917 segunda tentativa todos passos success. URL https://lordsaruman.github.io/tharis-doom-cinema-beta/#inicio; acesso HTTP externo não confirmado (ferramenta indisponível). Publicação fixa 489b9fb2f8f8b07946213ee6d07a353db02c7f09. Run 48612022189 todos jobs success; artefato 16436702460 recuperado e JSONs lidos: sem vídeo desktop mediana 16.7ms p95 33.4ms nav 237.8ms; mobile 16.7/16.8/194.8; reduced 16.7/16.8/182.9; overflow false todos. Desktop com vídeo mediana 33.4ms p95 50.1ms. Próximo: validação visual pelo usuário, reduzir p95 desktop, revisar recortes e áudio. Nenhuma alteração na main original.

## Camadas independentes V14
Importação 48628146457 success; 11 PNGs, 10 com alpha, manifesto posicoes.json. Fundo 1671x941 normalizado para 1672x941. Canvas integrado em 24cfc8ba46eed529780b9c34c0d35fb9ed66b2f5; testes adaptados em 11ec5fac864c6c6d71a360013d3f9f770990faa2; deformação aproximada das asas por tiras e ajuste água em 0bcd6cf2e7f9beddedea0d42d4ae3ad700246b36. Pendente regressão e inspeção de vídeos, qualidade dos recortes, publicação Pages somente após aprovação. Main não modificada.

## V15
48628419336: quatro jobs aprovados. Artefato 16446736150: três vídeos examinados por amostragem de 2,4,6,8,10,12s. Mobile com logo sobre rosto; movimento desktop discreto. Commit 3febf946617b2fb18bf98d46548e3eecdceb30ea altera enquadramento mobile para 27%, desloca centro 55px, limita logo e aumenta amplitude de cabelo/bandeiras. Pendente validação visual da nova versão e publicação Beta. Main não alterada.

## V18
0427fdd25af768f1c840bdda5303d5e91bdb68dc: vento com duas ondas, cabelo amplitude reduzida, asas com centro estável, água alongada 4–15 px de referência, brilho descendente restrito ao alpha, buffers reutilizados, névoa reposicionada. Valores experimentais; reconstrução da bandeira e articulação anatômica ainda pendentes. V16/V17 preservados. Publicação experimental separada autorizada; homologação visual e testes pendentes.
