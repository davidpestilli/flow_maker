# Recursos da wiki

O que o **GitHub Wiki** suporta neste projeto e o que foi testado em repositórios públicos (modelo alinhado ao [Elfio](https://github.com/davidpestilli/elfio/wiki/Recursos-da-Wiki), [Central NAPE](https://github.com/davidpestilli/central_nape/wiki/Recursos-da-Wiki) e [Gerenciador de Chamados](https://github.com/davidpestilli/gerenciador-chamados/wiki/Recursos-da-Wiki)).

> A wiki é um **repositório git** (`flow_maker.wiki.git`): cada edição salva é um commit.

## 1. Estrutura: sidebar, footer e Home

| Recurso | Arquivo | Efeito |
|---------|---------|--------|
| **Sidebar** | `_Sidebar.md` | Navegação em todas as páginas |
| **Footer** | `_Footer.md` | Rodapé global |
| **Home** | `Home.md` | Página inicial (`/wiki`) |

## 2. Markdown suportado

Títulos com âncoras, ênfases, listas, **task lists** interativas, tabelas, citações, blocos de código com linguagem e `diff`, alerts `> [!NOTE]`, `<details>` / `<summary>`, `<kbd>`.

## 3. Imagens

Arquivos em `images/` no repositório da wiki, referenciados por URL `raw` (repositório **público**).

## 4. Histórico e edição local

```powershell
git clone https://github.com/davidpestilli/flow_maker.wiki.git
# editar
git commit -am "wiki: atualiza guia"
git push
```

Ou: `scripts/publicar_wiki.ps1` a partir da raiz do projeto (copia `docs/wiki/*.md` para `.wiki/` e faz push).

## 5. O que **não** funciona

- **Mermaid** — bloco vazio na UI da wiki
- **LaTeX** — aparece literal
- **Notas de rodapé** `[^1]`
- **Emoji** `:rocket:` — use unicode
- **Subpáginas** — namespace plano; use hífen no nome
- **Links relativos na sidebar** — use URL absoluta `https://github.com/.../wiki/Pagina`

## 6. Wiki vs documentos no repositório

| usar **wiki** | usar **repo** `flow_maker` |
|---------------|----------------------------|
| Onboarding e operação | `CHANGELOG.md`, notas `CORRECAO_*.md` |
| Visão por módulo | `HTMLDOCUMENT_STUDIO_DOCUMENTATION.md` |
| Integração ecossistema | Wikis dos outros projetos |

Publicação em lote: [Publicando uma página](https://github.com/davidpestilli/flow_maker/wiki/Publicando-uma-Pagina).