# Ecossistema ShadowFlow

Flow Maker compartilha convenções de documentação e stack visual com outros repositórios do ecossistema **ShadowFlow** / operação TJSP.

## Central NAPE

[github.com/davidpestilli/central_nape](https://github.com/davidpestilli/central_nape)

- Governança local do bot **NAPE** (`nape-api` no Azure DevOps).
- Aba **Regras do robô** guarda fluxogramas **versionados** por `version_id` e `flow_key` (endereços/óbitos) — store Django + Supabase ou espelho local.
- Wiki: [Fluxogramas (Regras do robô)](https://github.com/davidpestilli/central_nape/wiki/Fluxogramas-Regras-do-Robo).
- Página dedicada: [Flow Maker (editor web)](https://github.com/davidpestilli/central_nape/wiki/Flow-Maker-Editor-Web).

**Relação:** Flow Maker é o editor React Flow **standalone** para diagramas gerais e documentação; a central NAPE tem pipeline próprio de definição/layout/publicação por versão do código. Scripts em `flow_maker/scripts/test-layout-nape.mjs` espelham decisões de diagrama do domínio NAPE.

## Gerenciador de Chamados

[github.com/davidpestilli/gerenciador-chamados](https://github.com/davidpestilli/gerenciador-chamados)

- SPA React + Supabase para **SMAX**, Distribuidor, Oráculo, robôs Playwright.
- Wiki extensa: [Home](https://github.com/davidpestilli/gerenciador-chamados/wiki).
- Página: [Flow Maker e documentação visual](https://github.com/davidpestilli/gerenciador-chamados/wiki/Flow-Maker-e-Documentacao).

**Relação:** mesma identidade ShadowFlow; Flow Maker não substitui módulos operacionais do gerenciador — serve para fluxogramas e docs HTML compartilháveis.

## Elfio

[github.com/davidpestilli/elfio](https://github.com/davidpestilli/elfio)

- Plataforma **RPA** .NET 8: grafo executável, Elfio Studio (WPF + React Flow no WebView2).
- Wiki: [Home](https://github.com/davidpestilli/elfio/wiki).
- Docs técnicas: [docs/README.md](https://github.com/davidpestilli/elfio/blob/main/docs/README.md).

**Relação:** ambos usam **React Flow** no editor, mas Elfio persiste `flow.json` em projetos locais e **executa** ações; Flow Maker persiste no **Supabase** e foca documentação/visualização interativa sem runtime RPA.

## Modelo de wiki GitHub

Os quatro repositórios usam:

1. Pasta `docs/wiki/` versionada no repo principal
2. Script `publicar_wiki.ps1` → push para `*.wiki.git`
3. Páginas `Home`, `Comecando`, `Arquitetura`, `Recursos-da-Wiki`, `Publicando-uma-Pagina`
4. `_Sidebar.md` e `_Footer.md`

Referência de recursos suportados: [Recursos da wiki](https://github.com/davidpestilli/flow_maker/wiki/Recursos-da-Wiki) (padrão Elfio/NAPE).