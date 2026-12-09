# Publicando uma página

Como manter esta wiki alinhada ao modelo ShadowFlow: edição na interface GitHub ou **git push** em lote.

## Pela interface GitHub

1. Abra [Wiki do repositório](https://github.com/davidpestilli/flow_maker/wiki).
2. **New page** ou edite uma existente.
3. Markdown + **Preview**.
4. **Save page**.

`_Sidebar.md` e `_Footer.md` não listam na UI, mas valem globalmente.

## Pelo git (recomendado para várias páginas)

```powershell
git clone https://github.com/davidpestilli/flow_maker.wiki.git
cd flow_maker.wiki
notepad Home.md
git add -A
git commit -m "wiki: descreve alteração"
git push
```

### Trabalho a partir deste projeto

Na raiz de `flow_maker`:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/publicar_wiki.ps1
```

Edita os arquivos em `docs/wiki/` (exceto `README.md` do índice), copia para `.wiki/` e faz push.

## Convenções

| Regra | Motivo |
|-------|--------|
| Nome de arquivo sem acento | URLs previsíveis |
| Links internos absolutos para `github.com/davidpestilli/flow_maker/wiki/...` | Sidebar |
| Links ao código em `blob/main/...` | Leitores web |
| Mensagem de commit `wiki: ...` | Histórico claro |

## Checklist

- [ ] `_Sidebar.md` atualizado se página de primeiro nível
- [ ] Links testados
- [ ] Conteúdo técnico conferido com arquivos na raiz do repo