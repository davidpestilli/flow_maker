# Comecando

Do clone ao primeiro fluxo salvo e à app publicada no GitHub Pages.

## Pré-requisitos

| Requisito | Observação |
|-----------|------------|
| **Node.js 20+** | npm |
| **Conta Supabase** | URL e chave **anon** no `.env` |
| **Usuário no Supabase Auth** | Login na aplicação |
| **DeepSeek** (opcional) | `VITE_DEEPSEEK_API_KEY` para IA |

## Clonar e instalar

```powershell
git clone https://github.com/davidpestilli/flow_maker.git
cd flow_maker
npm install
```

Crie `.env` na raiz:

```env
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_DEEPSEEK_API_KEY=sk-...   # opcional
```

> [!WARNING]
> Não commite `.env`. Para CI no GitHub, configure **Secrets** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e chaves de IA usadas no workflow.

## Desenvolvimento

```powershell
npm run dev
```

Abra **http://localhost:3000/flow_maker/** — faça login com usuário Supabase.

| Comando | Função |
|---------|--------|
| `npm run build` | Typecheck + bundle em `dist/` |
| `npm run preview` | Servir `dist/` (porta 4173) |
| `npm run lint` | ESLint |
| `npm run deploy` | `gh-pages` manual (além do Actions na `main`) |

## Primeiro uso

1. **Login** na tela inicial.
2. Aba **Publisher** — explore pastas ou crie fluxo novo.
3. Abra um fluxo → entra em **Criação** (canvas).
4. Adicione formas pela sidebar; ligue nós pelos **handles** (verde/vermelho na validação).
5. **Salvar** persiste nós e arestas no Supabase.
6. Use **Compartilhar** para obter link público `#/view/...`.

## Publicação da wiki deste projeto

Na raiz do repositório:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/publicar_wiki.ps1
```

Requer `gh auth login` ou credencial git para GitHub. Na primeira vez, pode ser necessário criar a página **Home** na interface web — o script abre o link.

## Troubleshooting rápido

| Sintoma | Verificar |
|---------|-----------|
| Tela branca em Pages | URL com `/flow_maker/`; build com `base` correto |
| Login falha / 400 em token | Limpar `localStorage` `sb-*` ou sair e entrar de novo |
| IA não responde | `VITE_DEEPSEEK_API_KEY` no `.env` e reinício do `npm run dev` |
| Pastas não carregam | RLS e tabelas `folders` / `flows` no Supabase — [Supabase e deploy](https://github.com/davidpestilli/flow_maker/wiki/Supabase-e-Deploy) |