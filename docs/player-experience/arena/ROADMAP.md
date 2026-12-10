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
- A06: encerramento sem castelos; condição de vitória pendente de homologação.
- A07: missões observam eventos, sem bloquear ações legais.
- A08: reinício, estatísticas e batalha livre (modo a homologar).
- B00–B09: laboratório, ambiente, física das cartas, combate, partículas, áudio, interface, ilustrações, cinematografia, otimização.
## Critérios
Nenhuma regressão visual; ações inválidas não alteram estado; animações não determinam resultados; IA usa mesmas regras; reinício cancela efeitos; testes de resolução e movimento reduzido. Validar regras na documentação oficial antes de implementar. Não publicar em main sem homologação.
