# Flow Maker

Editor web de **fluxogramas interativos** e **documentos HTML ricos**, com pastas hierárquicas, publicação pública e persistência em **Supabase**. Desenvolvido em **React 19**, **TypeScript**, **Vite** e **React Flow**, com conexões **SmartEdge** (roteamento com pontos de controle), assistente de IA (Mermaid / texto) e **HtmlDocument Studio** integrado ao mesmo ecossistema ShadowFlow.

Repositório: [github.com/davidpestilli/flow_maker](https://github.com/davidpestilli/flow_maker)

[![Wiki](https://img.shields.io/badge/wiki-documenta%C3%A7%C3%A3o-1a7f37)](https://github.com/davidpestilli/flow_maker/wiki)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow-11-ff0072)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase&logoColor=white)
![Deploy](https://img.shields.io/badge/GitHub_Pages-flow__maker-0969da?logo=github&logoColor=white)

**App publicada:** [davidpestilli.github.io/flow_maker/](https://davidpestilli.github.io/flow_maker/)

## O que você encontra aqui

| Peça | Descrição |
|------|-----------|
| **Criação** | Canvas de fluxogramas: nós, formas, containers, histórico (undo), seleção por área, atalhos de teclado |
| **SmartEdge** | Arestas com roteamento automático e três pontos de controle arrastáveis; reconexão de handles |
| **Publisher** | Biblioteca de fluxos e pastas sincronizadas com Supabase; navegação, duplicar, mover, compartilhar |
| **HtmlDocument Studio** | Editor Tiptap com templates, mídia, publicação e visualização pública (`#/view-document/...`) |
| **Visualização pública** | URLs `#/view/<flowId>` para fluxos compartilhados |
| **Assistente IA** | Geração / refinamento de diagramas (Mermaid) e texto (DeepSeek), quando configurado |

Documentação operacional completa na **[Wiki](https://github.com/davidpestilli/flow_maker/wiki)**. Fonte versionada em [`docs/wiki/`](docs/wiki/) — publicar com `scripts\publicar_wiki.ps1` (modelo alinhado a [Central NAPE](https://github.com/davidpestilli/central_nape/wiki), [Gerenciador de Chamados](https://github.com/davidpestilli/gerenciador-chamados/wiki) e [Elfio](https://github.com/davidpestilli/elfio/wiki)).

## Pré-requisitos

| Requisito | Observação |
|-----------|------------|
| **Node.js 20+** | npm |
| **Projeto Supabase** | `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `.env` (não commitar) |
| **DeepSeek** (opcional) | `VITE_DEEPSEEK_API_KEY` para assistente de IA e HtmlDocument |
| **GitHub CLI** (opcional) | `gh auth login` — script de publicação da wiki |

## Início rápido

```powershell
git clone https://github.com/davidpestilli/flow_maker.git
cd flow_maker
npm install
```

Crie `.env` na raiz (use `.env.example` como modelo):

```env
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_DEEPSEEK_API_KEY=sk-...   # opcional
```

```powershell
npm run dev
```

Abra **http://localhost:3000/flow_maker/** (o `base` do Vite é `/flow_maker/`).

| Comando | Função |
|---------|--------|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Preview do build |
| `npm run lint` | ESLint |
| `npm run deploy` | Build + GitHub Pages (`gh-pages`) |

Deploy contínuo na branch `main` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) (secrets `VITE_*` no repositório).

## Documentação

| Onde | Conteúdo |
|------|----------|
| **[Wiki](https://github.com/davidpestilli/flow_maker/wiki)** | Onboarding, arquitetura, SmartEdge, Publisher, Supabase, deploy |
| [`docs/wiki/`](docs/wiki/) | Fonte Markdown da wiki |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de versões (SmartEdge 2.0, etc.) |
| [`HTMLDOCUMENT_STUDIO_DOCUMENTATION.md`](HTMLDOCUMENT_STUDIO_DOCUMENTATION.md) | Especificação técnica do HtmlDocument |
| [`public/sandbox-edge-v2/README.md`](public/sandbox-edge-v2/README.md) | Laboratório de arestas (protótipo SmartEdge) |

## Ecossistema relacionado

| Projeto | Relação |
|---------|---------|
| [Central NAPE](https://github.com/davidpestilli/central_nape) | Fluxogramas versionados do robô NAPE (aba Regras); ver [wiki NAPE → Fluxogramas](https://github.com/davidpestilli/central_nape/wiki/Fluxogramas-Regras-do-Robo) |
| [Gerenciador de Chamados](https://github.com/davidpestilli/gerenciador-chamados) | Mesma linha ShadowFlow; operação SMAX/TJSP |
| [Elfio](https://github.com/davidpestilli/elfio) | RPA .NET com canvas React Flow no Studio — outro tipo de grafo (execução), conceitos de editor semelhantes |

## Estrutura resumida

```
src/
  pages/           Criacao, Publisher, HtmlDocument, visualizadores públicos
  components/      Nós, SmartEdge, sidebar, Navbar, assistente IA
  hooks/           Estado do app, pastas, histórico, teclado
  services/        Supabase, documentos HTML, pastas
  utils/edge/      Cálculo de caminhos e handles (SmartEdge)
docs/wiki/         Fonte da wiki GitHub
scripts/           publicar_wiki.ps1, utilitários de layout/Mermaid
```

## Licença e uso

Projeto privado de uso interno ShadowFlow / TJSP. Consulte o mantenedor antes de redistribuir credenciais ou dados de fluxos.

---

Passo a passo completo: [Wiki → Começando](https://github.com/davidpestilli/flow_maker/wiki/Comecando).