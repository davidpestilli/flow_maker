# Fonte da wiki GitHub

Markdown desta pasta é a **fonte versionada** da [wiki do repositório](https://github.com/davidpestilli/flow_maker/wiki).

## Publicar

```powershell
powershell -ExecutionPolicy Bypass -File scripts/publicar_wiki.ps1
```

O clone git de trabalho fica em `.wiki/` (gitignored). Modelo e convenções alinhados ao [Central NAPE](https://github.com/davidpestilli/central_nape/wiki), ao [Gerenciador de Chamados](https://github.com/davidpestilli/gerenciador-chamados/wiki) e ao [Elfio](https://github.com/davidpestilli/elfio/wiki).

## Páginas

| Arquivo | Tópico |
|---------|--------|
| `Home.md` | Índice e visão geral |
| `Comecando.md` | Clone, `.env`, dev, deploy |
| `Arquitetura.md` | Camadas, rotas, Supabase |
| `Canvas-e-SmartEdge.md` | Editor e sistema de arestas |
| `Pastas-e-Fluxos.md` | Publisher, folders, sync |
| `Publisher-e-Publicacao.md` | Compartilhamento e viewers |
| `HtmlDocument-Studio.md` | Documentos HTML ricos |
| `Assistente-IA.md` | Mermaid, DeepSeek |
| `Supabase-e-Deploy.md` | Tabelas, CI, GitHub Pages |
| `Ecossistema-ShadowFlow.md` | NAPE, Gerenciador, Elfio |
| `Recursos-da-Wiki.md` | Limites do GitHub Wiki |
| `Publicando-uma-Pagina.md` | Como editar/publicar |