# Arena — logotipo metálico aprovado (N1)

## Identidade e escopo
- Arte aprovada pelo usuário; cinco PNGs originais com fundo transparente.
- Base da Beta: `a1d89bd9dc964f01c5c63236067387a18a2866b5`.
- Branch de preparação: `preview/arena-metal-logo-staging`.
- Objetivo: substituir visualmente, na entrada cinematográfica, o logotipo dourado incorporado ao bitmap, preservando a imagem original, os botões, a lógica, a Arena, main e Effekseer.

## Integração
- PNGs em `assets/arena/logo-metalico/`, composição `02_tharis_doom.png` + `03_tcg_e_ornamentos.png` + `01_coroa_e_rubi.png`, reflexo separado `04_reflexo_movel.png`.
- `00_logo_completo.png` é somente referência, não sobreposto às camadas.
- `index.html` adiciona somente o CSS e o contêiner visual sob `#tdCinematicEntrance`.
- `assets/arena-logo-metalico.css` adiciona máscara suave opaca da área do logo antigo, brilho e micromovimento de coroa; `prefers-reduced-motion` desativa animações. O bitmap `assets/arena-portal-cinematic.png` permanece inalterado.

## Evidências N1
- Cinco blobs Git conferidos com SHA-1 Git dos arquivos no pacote aprovado; tamanho, 1918×623 e RGBA verificados localmente.
- Verificação estrutural da branch: CSS vinculado uma vez, contêiner e máscara únicos, cada um dos quatro PNGs referenciado uma vez, chaves CSS balanceadas e seletor de redução de movimento presente: aprovado.
- Comparação Git `a1d89bd..631ace0`: somente `index.html` (duas linhas modificadas), um CSS novo, PNGs e documentação; sem alterações de motor, eventos ou regras.
- **Não executado:** regressão Chromium completa e testes do motor (N1 visual, sem mudança comportamental).
- **Ainda pendente:** inspeção visual manual no navegador em resolução desktop e móvel; CSS de ocultação do logo embutido é uma aproximação por preenchimento suave, não uma restauração do cenário.
- Publicação Beta deve ser confirmada por workflow GitHub Pages depois de promoção CAS. Não confundir CI com homologação humana.

## Controle de alterações
- Não modificar branch `main`, recursos do Effekseer, regras, biblioteca ou trabalho de Codex.
- Antes da promoção Beta, comparar HEAD e promover por atualização condicionada, somente se fast-forward; se divergente, reconciliar sem force push.
