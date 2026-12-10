# Arena PvE — Player Experience
Base: 1b473ba42ae673ced60da2a83d7c54b0ef159bd4.
Escopo aprovado: criaturas sem habilidades ou características especiais; sem castelos. Preservar cenário, artes, proporções, efeitos e tutorial. Não alterar outras áreas.
## Entregas
- A00: inventário, referência visual, isolamento de código, testes de regressão.
- A01: estado independente das missões, comandos validados, eventos e resolução determinística.
- A02: rodadas, turnos e suprimentos conforme manual vigente.
- A03: deck, mão, compra, custos e posições.
- A04: ataque, retaliação, vida, destruição e cemitério.
- A05: adversário automatizado com ações legais e animações sequenciais.
- A06: encerramento sem castelos; vitória híbrida aprovada, 15 rodadas.
- A07: missões observam eventos, sem bloquear ações legais.
- A08: reinício, estatísticas e batalha livre (homologação automatizada concluída).
- B00–B09: laboratório, ambiente, física das cartas, combate, partículas, áudio, interface, ilustrações, cinematografia, otimização.
## Critérios
Nenhuma regressão visual; ações inválidas não alteram estado; animações não determinam resultados; IA usa mesmas regras; reinício cancela efeitos; testes de resolução e movimento reduzido. Validar regras na documentação oficial antes de implementar. Não publicar em main sem homologação.

## B00 — Laboratório
- B00.1: página isolada, reprodução, cancelamento, velocidade, movimento reduzido e medição de duração.
- B00.2: testes específicos, comparação com efeitos reais, áudio e diagnóstico de desempenho.
- B00.3: homologação do laboratório antes de B01.

## B01 — Ambiente
B00 homologado automaticamente. B01.1 auditoria estática concluída (ENVIRONMENT.md); B01.2 profundidade, B01.3 iluminação, B01.4 partículas, B01.5 integração, B01.6 qualidade, B01.7 homologação.

## Entregas jogáveis (aprovadas)
As cinco entregas agrupam, sem substituir ou renumerar, todas as etapas, subetapas, decisões e checkpoints anteriores. Os testes continuam internos; avaliação do usuário por entrega jogável.
- Beta 1: A00–A08, B00–B01, incluindo pendências de homologação e revisão manual explicitadas em STATUS.json.
- Beta 2: B02–B03 (física e combate). B02.1 auditoria; .2 peso; .3 mão; .4 compra; .5 invocação; .6 flutuação; .7 inércia; .8 movimentação e troca; .9 testes.
- Beta 3: B04–B05 (partículas e áudio).
- Beta 4: B06–B08 (interface, ilustrações, cinematografia).
- Beta 5: B09 (otimização e homologação final), incluindo pendências transversais.
As subdivisões futuras ainda não definidas permanecem abertas. Nenhuma pendência é descartada. B00.4 e B00.5 permanecem registradas em CONTINUITY.md.
## Publicação experimental
Branch exclusiva preview/arena-pve; main preservada. Hospedagem independente proposta via projeto Vercel separado, com integração Git e branch de produção preview/arena-pve, sem alterar a hospedagem oficial. Publicação automática a cada push relevante após configuração do provedor. Não há URL beta verificada ainda; conexão/configuração externa pendente. Beta 1 é experimental e não implica homologação B01.
