# Fase 2 — Imersão cinematográfica
Base V18: 0427fdd25af768f1c840bdda5303d5e91bdb68dc. Branch exclusiva preview/abertura-cinematografica; main original intocada. Beta experimental separada.
Critérios: composição preservada, 60 FPS como meta, fallback Canvas, movimento reduzido, áudio opt-in, evidência visual e testes por módulo. Pendências V18: bandeira cortada, extensão água experimental, articulação anatômica dragão.

## C00 — Infraestrutura
Checkpoint: 8ad48cdaec0a985fddf30e7b3a1badc2326eb0b0. Estado: implementação inicial, validação pendente.
- [ ] C00.01 Inventário V18
- [ ] C00.02 Detecção WebGL2
- [ ] C00.03 Limites GPU
- [ ] C00.04 Protótipo shader
- [ ] C00.05 Comparativo Canvas
- [ ] C00.06 Fallback e decisão

## C01 — Céu
Checkpoint: f2fa24b1627057235c843042a0c7d75f3266aef1. Estado: raios experimentais; validação pendente.
- [ ] C01.01 Máscaras nuvens
- [ ] C01.02 Camadas nuvens
- [ ] C01.03 Vento
- [ ] C01.04 Raios
- [ ] C01.05 Sol
- [ ] C01.06 Validação

## C02 — Meredith
Checkpoint: f2fa24b1627057235c843042a0c7d75f3266aef1. Estado: amplitude cabelo refinada; validação pendente.
- [ ] C02.01 Máscara corpo
- [ ] C02.02 Respiração
- [ ] C02.03 Recorte cabelo
- [ ] C02.04 Vento cabelo
- [ ] C02.05 Recorte capa
- [ ] C02.06 Vento capa
- [ ] C02.07 Reflexos armadura
- [ ] C02.08 Validação

## C03 — Dragão
Checkpoint: f2fa24b1627057235c843042a0c7d75f3266aef1. Estado: trajetória experimental; validação pendente.
- [ ] C03.01 Recorte corpo
- [ ] C03.02 Asa esquerda
- [ ] C03.03 Asa direita
- [ ] C03.04 Pivôs
- [ ] C03.05 Trajetória
- [ ] C03.06 Validação

## C04 — Água
Checkpoint: f2fa24b1627057235c843042a0c7d75f3266aef1. Estado: gotículas de impacto; validação pendente.
- [ ] C04.01 Recortes completos
- [ ] C04.02 Fluxo
- [ ] C04.03 Espuma
- [ ] C04.04 Gotículas
- [ ] C04.05 Névoa
- [ ] C04.06 Correnteza
- [ ] C04.07 Reflexos
- [ ] C04.08 Validação

## C05 — Ambiente
Checkpoint: 1924210f8d627c67d2a867b05761fdb8668bda50. Estado: névoa do vale experimental; validação pendente.
- [ ] C05.01 Máscara vale
- [ ] C05.02 Névoa
- [ ] C05.03 Vegetação
- [ ] C05.04 Vento
- [ ] C05.05 Partículas
- [ ] C05.06 Validação

## C06 — Profundidade
Checkpoint: 1924210f8d627c67d2a867b05761fdb8668bda50. Estado: parallax discreto de camadas; validação pendente.
- [ ] C06.01 Planos
- [ ] C06.02 Máscaras
- [ ] C06.03 Parallax
- [ ] C06.04 Mobile
- [ ] C06.05 Validação

## C07 — Interface
Checkpoint: 8ad48cdaec0a985fddf30e7b3a1badc2326eb0b0. Estado: iluminação reativa implementada, validação pendente.
- [ ] C07.01 Máscara logo
- [ ] C07.02 Reflexo logo
- [ ] C07.03 Cursor botões
- [ ] C07.04 Acessibilidade
- [ ] C07.05 Validação

## C08 — Áudio
Checkpoint: 1924210f8d627c67d2a867b05761fdb8668bda50. Estado: água filtrada com panorama estéreo; validação pendente.
- [ ] C08.01 Fontes
- [ ] C08.02 Vento
- [ ] C08.03 Água
- [ ] C08.04 Dragão
- [ ] C08.05 Mix espacial
- [ ] C08.06 Validação

## C09 — Homologação
Checkpoint: pendente. Estado: planejado.
- [ ] C09.01 Desktop
- [ ] C09.02 Mobile
- [ ] C09.03 Reduced motion
- [ ] C09.04 FPS
- [ ] C09.05 Memória
- [ ] C09.06 Navegação
- [ ] C09.07 Vídeos
- [ ] C09.08 Publicação
Lote de testes C00/C07: 3f0921372d06fbf1819f083dfd5220ba923bea14. Recortes completos e anatomia ainda pendentes; raios e gotículas com coordenadas experimentais. Não homologado.

Execução 48650053719: artwork, dragon-layers, browser e beta-package concluídos com sucesso. C00/C07 testes automatizados aprovados; homologação integral pendente. Recortes gráficos não reconstruídos neste lote; C01–C04 mantidos no checkpoint anterior. C05/C06/C08 protótipos sujeitos a validação.

Recortes originais: 27f31994cef18e59d68d5ae57033c9b46f26567e; geração CI 5a7b343ed917689d3b34219b6671429fac6e47ad; integração C01/C04 44f727b95798ec7a87e9c10bf5a4eab4ef1d3012. Inspeção local do PNG original e montagem de seis recortes: três primeiras quedas selecionadas experimentalmente; quarta contém capa, quinta rocha, bandeira incompleta por oclusão. Estes três não integrados. Asas e personagem pendentes. Sol corrigido para (1186,282). Validação de composição em navegador pendente.

Beta anterior publicada: 48656926330. Oito protótipos locais inspecionados; água 04/05 com máscara cromática refinada, integração experimental f9f09499caf209c4f2a52dec4b87e8c4d485fb0c; geração 56573559b8a9f8922102a039a6d6660368012fcf. Bandeira com artefatos de reconstrução, cabelo/capa e asas/corpo ainda sem composição homologada; não integrados. Testes novos pendentes.

Execução 48658793598: browser/artwork/beta-package aprovados; dragon-layers gerou e enviou artifact 16460103477, mas push rejeitado por corrida de refs. Seis PNGs e manifesto presentes na branch; versão exata dos binários refinados não comparada. Correção de concorrência e retry: dc514ee2d3150f9bb7007b8a90771c8d787dd452. Beta solicitada em 93db23980744740bdfec77f70c14f0fb3509bb2a. Bandeira e anatomia não homologadas nem integradas neste lote.
