# Publisher e publicação

A aba **Publisher** é a home logística: pastas, miniaturas ou lista de fluxos, abertura para edição e **compartilhamento público**.

## Publisher

Componente principal: [`Publisher.tsx`](https://github.com/davidpestilli/flow_maker/blob/main/src/pages/Publisher.tsx), com módulos em `PublisherFiles/` (estado, Supabase, modais).

| Função | Detalhe |
|--------|---------|
| Galeria | Fluxos da pasta corrente |
| Busca / ordenação | Conforme implementação na UI |
| Criar fluxo | Novo registro ligado à pasta ativa |
| HtmlDocument | Acesso ao estúdio de documentos na mesma shell |

## Compartilhar fluxo

`ShareFlowModal` monta URL pública:

- Em GitHub Pages: `https://<user>.github.io/flow_maker/#/view/<flowId>`
- Detecta path `flow_maker` no `pathname` para montar o link correto

Página de visualização: [`PublicViewerPage.tsx`](https://github.com/davidpestilli/flow_maker/blob/main/src/pages/PublicViewerPage.tsx) — modo leitura do mesmo grafo React Flow.

## Documentos HTML

Compartilhamento análogo em `ShareDocumentModal` com `#/view-document/<id>` e [`PublicDocumentViewerPage.tsx`](https://github.com/davidpestilli/flow_maker/blob/main/src/pages/PublicDocumentViewerPage.tsx).

Ver [HtmlDocument Studio](https://github.com/davidpestilli/flow_maker/wiki/HtmlDocument-Studio).

## Deploy da aplicação

Cada push na `main` dispara [`.github/workflows/deploy.yml`](https://github.com/davidpestilli/flow_maker/blob/main/.github/workflows/deploy.yml):

1. `npm ci` + `npm run build` com secrets `VITE_*`
2. Upload artifact → GitHub Pages

Configuração do repositório: **Settings → Pages → Source: GitHub Actions**.

## Boas práticas

- Revise se o fluxo deve ser público antes de copiar o link (dados sensíveis no texto dos nós).
- Após mudar variáveis `VITE_*`, rode novo deploy — são embutidas no build, não lidas em runtime no servidor.