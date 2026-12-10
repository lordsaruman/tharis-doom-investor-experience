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
