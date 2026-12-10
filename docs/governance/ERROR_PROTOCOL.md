# Protocolo permanente de erros e recorrências

Aplica-se a todos os módulos atuais e futuros. Antes de cada retomada e ao detectar erro, consultar `docs/governance/ERROR_REGISTRY.json` e registros específicos do módulo. Buscar código, sintoma e componente; priorizar soluções validadas; não repetir tentativas ineficazes. Investigar progressivamente, registrar causa confirmada ou hipótese, tentativas, solução, evidência, recorrências observadas e estado. Atualizar o registro junto aos commits, sem autorização adicional para correções rotineiras no escopo aprovado. Continuar tarefas independentes. Não declarar indisponibilidade sem evidência nem homologação sem testes. Preservar main e restrições vigentes. Compartilhar soluções reutilizáveis entre repositórios Tharis Doom; manter registros locais sincronizados quando pertinentes.

## Recuperação ERR-003
Quando a execução encerrar sem operação concreta, não presumir falha de conexão. Na retomada, iniciar por leitura real do checkpoint e CI usando schema conhecido; agrupar operações dependentes em lotes pequenos, confirmar SHA e conteúdo após escrita. Registrar erros retornados literalmente, separar hipótese de causa confirmada. Uma leitura e escrita bem-sucedidas comprovam recuperação pontual, não eliminação definitiva da recorrência. Não alterar credenciais ou código funcional sem evidência de necessidade.

## ERR-003 — procedimento operacional v2 (2026-12-10)
1. Primeira operação: leitura concreta pequena com schema conhecido (checkpoint ou CI por SHA). Não começar por auditoria ampla nem resposta de encerramento. Se schema desconhecido, descobrir somente a ação necessária e invocá-la.
2. Classificar evidência: A = nenhuma chamada observada (falha de execução, origem interna desconhecida); B = chamada com erro explícito (registrar código e mensagem); C = chamada bem-sucedida (acesso pontualmente confirmado). Nunca converter A em diagnóstico de indisponibilidade.
3. Se A, na próxima retomada usar uma única leitura de controle, sem outras tarefas. Controle validado: fetch_commit_workflow_runs para c0f97be5af4d644749a33d32763080083edbbbeb, evento push, run 48663870666, completed/success. Depois retomar a tarefa real, sem repetir indefinidamente o controle.
4. Limitar retornos a campos necessários, ler documentos extensos por trechos, evitar despejar diffs e STATUS completos. Truncamento é hipótese de agravamento, não causa comprovada.
5. Cada lote: ler estado vigente, editar somente branch autorizada, verificar SHA/conteúdo, consultar CI, registrar pendências. Não declarar publicação ou homologação sem evidência. Se CI em andamento, registrar ID e estado real.
6. Se B, distinguir 401/403, 404, 429, 5xx e timeout; consultar registro antes de repetir. Não alterar credenciais, forçar refs ou tocar main como tentativa de recuperação. Se duas retomadas pequenas falharem, recomendar escalonamento ao suporte ChatGPT com horário, conversa, operação, erro observado e exemplo de sucesso; não incluir segredos.
7. Se a ferramenta não for invocada, não alegar que o registro remoto foi atualizado. Registrar a ocorrência na primeira recuperação efetiva. O protocolo não garante execução quando o próprio ambiente não permite chamadas.
8. Manter checkpoint durável no GitHub e instrução de retomada curta. Nova conversa é contingência, não solução comprovada. Não exigir nova autorização para tarefas já autorizadas.

Controle validado no gerenciador; usar SHA e CI locais para retomadas neste repositório.
