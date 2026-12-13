# Arena — logotipo metálico, integração isolada
Branch: `preview/arena-metal-logo-staging`
Baseline: `a1d89bd9dc964f01c5c63236067387a18a2866b5`
Status: **staging, NÃO publicado na Beta**

## Escopo aprovado
Adicionar logotipo metálico (quatro camadas RGBA 1918x623), animar de forma sutil, preservar toda a Arena e aplicar N1. Nenhum motor de jogo, main, Effekseer ou outras interfaces será alterado.

## Arquivos binários pendentes
Enviar os seguintes PNGs previamente aprovados a `assets/arena/logo-metalico/`:
- `01_coroa_e_rubi.png`
- `02_tharis_doom.png`
- `03_tcg_e_ornamentos.png`
- `04_reflexo_movel.png`

O pacote contém também `00_logo_completo.png` para conferência e fallback; **não deve ser desenhado simultaneamente às três camadas**, para não duplicar o logotipo.

## Integração posterior à transferência
O CSS isolado está em `assets/arena-logo-metalico.css`. Criar um contêiner absoluto `.td-metal-logo` na entrada cinematográfica com as quatro imagens e classes `.td-metal-crown`, `.td-metal-letters`, `.td-metal-bottom` e `.td-metal-reflex`. Conferir se o background está livre de logotipo antigo antes de sobrepor, e se necessário substituir somente a região de marca, sem reconstruir o panorama. Ajustar posicionamento exclusivamente com captura visual; o CSS de staging tem valores iniciais não homologados.

Antes de promover à branch Beta, verificar transparência RGBA, integridade visual e mobile, ausência de logotipo duplicado e comportamento de `prefers-reduced-motion`. Não repetir motor/Chromium completo para alteração N1. Promover por CAS com HEAD revisitado e registrar workflow de publicação; homologação visual permanece humana.
