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
