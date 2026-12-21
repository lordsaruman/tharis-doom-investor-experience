# Encontro PvP de teste

Execute `node lobby/server.cjs` na raiz do Player Experience com Node 26.
Abra http://127.0.0.1:8787/ e use o link de segundo jogador ou outro navegador.
Duplicar a aba pode copiar a identidade temporária. Atualizar a página conserva a sessão.
Para testar com duas máquinas em rede privada confiável, configure HOST com o IP local
da máquina que serve a página e abra o mesmo endereço nos dois dispositivos.
O padrão é somente loopback. Não exponha este servidor de teste à internet.

Cada aba independente representa uma identidade de teste. Apelidos não comprovam
titularidade de contas. A sala privada aceita um convidado com o código de seis
caracteres. A fila casual segue a ordem de chegada. Se alguém recusar, o outro
volta com a prioridade anterior. Em 30 segundos sem as duas confirmações,
só quem confirmou volta à fila. A presença expira em 45 segundos sem contato.
Esses tempos são parâmetros de simulação. Abas suspensas podem perder a presença.

A página consulta POST /session a cada 1,5 s. O identificador temporário segue
em X-Player. Ações sync, create, join, queue, accept e leave. As duas últimas
exigem o id atual. A resposta confirmed traz o mesmo id e mode aos participantes
e encerra o fluxo. Sair desfaz o encontro. Não há criação de partida, decks,
persistência, autenticação ou alteração da Arena publicada. Reiniciar limpa tudo.

Testes locais com `node --test lobby/service.test.cjs` e, com Playwright e Chrome
instalados, `node --test lobby/browser.test.cjs`.
