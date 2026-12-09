# Flow Maker

Editor web de **fluxogramas interativos** e **documentos HTML**, com pastas no Supabase, publicação pública e conexões **SmartEdge**. Parte do ecossistema **ShadowFlow** (operação TJSP).

[![Repo](https://img.shields.io/badge/reposit%C3%B3rio-davidpestilli%2Fflow__maker-0969da?logo=github&logoColor=white)](https://github.com/davidpestilli/flow_maker)
[![App](https://img.shields.io/badge/app-GitHub_Pages-0969da)](https://davidpestilli.github.io/flow_maker/)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ecf8e?logo=supabase&logoColor=white)

## Por onde começar

| Página | Para quê |
|--------|----------|
| **[Começando](https://github.com/davidpestilli/flow_maker/wiki/Comecando)** | Instalação, variáveis de ambiente, primeiro login |
| **[Arquitetura](https://github.com/davidpestilli/flow_maker/wiki/Arquitetura)** | Módulos, rotas hash, serviços |
| **[Canvas e SmartEdge](https://github.com/davidpestilli/flow_maker/wiki/Canvas-e-SmartEdge)** | Criação, nós, arestas, atalhos |
| **[Pastas e fluxos](https://github.com/davidpestilli/flow_maker/wiki/Pastas-e-Fluxos)** | Biblioteca Publisher e hierarquia |
| **[Publisher e publicação](https://github.com/davidpestilli/flow_maker/wiki/Publisher-e-Publicacao)** | Compartilhar fluxos e links públicos |
| **[HtmlDocument Studio](https://github.com/davidpestilli/flow_maker/wiki/HtmlDocument-Studio)** | Documentos ricos e viewer |
| **[Assistente IA](https://github.com/davidpestilli/flow_maker/wiki/Assistente-IA)** | Mermaid e DeepSeek |
| **[Supabase e deploy](https://github.com/davidpestilli/flow_maker/wiki/Supabase-e-Deploy)** | Persistência e GitHub Pages |
| **[Ecossistema ShadowFlow](https://github.com/davidpestilli/flow_maker/wiki/Ecossistema-ShadowFlow)** | Central NAPE, Gerenciador, Elfio |
| **[Recursos da wiki](https://github.com/davidpestilli/flow_maker/wiki/Recursos-da-Wiki)** | O que o GitHub Wiki oferece |

Manutenção: [Publicando uma página](https://github.com/davidpestilli/flow_maker/wiki/Publicando-uma-Pagina).

## As peças

| Peça | O que é |
|------|---------|
| **Criação** | Canvas React Flow — edição de um fluxo aberto |
| **Publisher** | Navegação por pastas, lista de fluxos, abrir/duplicar/mover |
| **SmartEdge** | Tipo único de aresta com roteamento e 3 pontos de controle |
| **HtmlDocument** | Editor Tiptap + publicação de páginas HTML |
| **Supabase** | `flows`, pastas, documentos HTML, auth |
| **CI** | Workflow GitHub Actions → Pages em `/flow_maker/` |

## URLs

| Ambiente | URL |
|----------|-----|
| Produção (Pages) | `https://davidpestilli.github.io/flow_maker/` |
| Dev local | `http://localhost:3000/flow_maker/` |
| Fluxo público | `.../flow_maker/#/view/<uuid>` |
| Documento público | `.../flow_maker/#/view-document/<uuid>` |

> [!NOTE]
> O Vite usa `base: '/flow_maker/'`. Em dev e produção os links devem incluir esse prefixo no path.

## Estado documental

- [x] SmartEdge como único tipo de aresta (v2.0)
- [x] Pastas sincronizadas com Supabase
- [x] HtmlDocument Studio e viewers públicos
- [x] Deploy automático na `main`
- [ ] Especificação SQL completa no repo — ver migrations manuais na raiz (`supabase_*.sql`)

---

*Última revisão: dezembro de 2026.*