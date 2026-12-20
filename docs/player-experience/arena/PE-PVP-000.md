# PE-PVP-000 · Contrato de duelo privado v1

Base d1e6780. Execute na raiz do Player Experience com Node 26.

```sh
node tests/private-duel.cjs
node --test "tests/arena*.test.cjs" tests/private-duel.test.cjs
```

Um processo em memória representa o servidor. Cada createRoom(host) devolve ao
controlador do teste um código hexadecimal de seis caracteres e os métodos
send(id, message) e sync(id). O controlador mantém a referência da sala e
associa a identidade fora do corpo. Em rede, resolver a sala no servidor,
verificar a sessão e fornecer ao cliente somente a sua projeção.
O código serve para ingresso, nunca para autenticação.

## Envelopes

Exemplo de ingresso e seleção subsequente sem mensagens intermediárias.

```json
{"v":1,"requestId":"b1","type":"join","args":{"code":"123ABC"}}
{"v":1,"requestId":"b2","expected":1,"type":"select","args":{"deck":"lua"}}
```

A sala começa em versão 0. Cada escrita aceita incrementa uma vez.
Exceto join, enviar em expected a versão observada. Em STALE, consultar
sync e reavaliar a intenção antes de emitir novo comando. Em resposta perdida,
repetir o mesmo JSON com a mesma ordem de chaves e requestId por jogador.
O servidor devolve a projeção atual sem reaplicar. Um corpo diferente com
o mesmo ID aceito falha com ID_REUSED. Falhas não alteram a versão.

| type | args | Condição e efeito |
|---|---|---|
| join | code | Segundo participante distinto, uma vaga |
| select | deck | sol ou lua, remove prontidão própria |
| ready | vazio | Dois presentes e deck próprio selecionado. A segunda confirmação inicia o combate |
| close | vazio | Só anfitrião na espera, encerra a sala |
| summon | handIndex, slot | Índices inteiros desde zero |
| move, swap, attack | from, to | Posições validadas pelo motor |
| pass | vazio | Passa o turno ao rival |

waiting → playing → finished ou waiting → closed. Ações de combate exigem
o turno do remetente. player identifica o anfitrião e enemy o convidado.
O motor opera sobre uma cópia até aceitar a jogada.

## Leitura e eventos

send e sync retornam {v, version, side, phase, seats, selected}. seats contém
apenas side e ready. selected é privado. Em combate há também active, round,
result, self e opponent. Ambos os lados mostram field, graveyard, supplies,
handCount e deckCount. Só self contém hand. Nenhum inclui a ordem do deck.
result segue o motor e usa os lados absolutos. Em finished, ignorar active.

O simulador consulta sync após alterações. Para transporte futuro, emitir
duel.changed {roomId, version} após confirmar a transação, somente aos
participantes. Ignorar versões antigas e buscar sync em lacunas ou retorno.
Não transmitir os eventos brutos do motor. Persistir estado, versão e recibo
na mesma transação. Nenhum transporte remoto foi implementado.

Erros locais lançam Error com IDENTITY, FORMAT, CODE, FULL, FORBIDDEN,
STALE, ID_REUSED, NOT_READY, DECK, PHASE, TURN ou ENDED. Erros de jogada
do motor permanecem locais. Antes de expor uma API, validar esquema estrito,
mapear esses erros para INVALID_ACTION e limitar tentativas de ingresso.

## Limites do ensaio

Dois decks sintéticos determinísticos de 40 criaturas, sem embaralhamento.
Anfitrião começa para reprodutibilidade. O limite padrão vem do motor.
Essas escolhas não homologam regras. A demonstração invoca e passa turnos.
Os testes também cobrem ataque após recriar o cliente. Encerrar o processo
descarta tudo. Sem contas, rede, Supabase, fila, interface ou coleção real.
