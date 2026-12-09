# Assistente IA

Janela **AI Assistant** e serviços associados para gerar ou refinar **diagramas Mermaid** e texto, usando **DeepSeek** quando configurado.

## Configuração

```env
VITE_DEEPSEEK_API_KEY=sk-...
```

Sem a chave, a UI exibe aviso (`ApiKeyWarning`) e funções de IA falham com mensagem explícita.

Arquivos principais:

- [`deepSeekService.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/components/ai-assistant/services/deepSeekService.ts)
- [`mermaidPromptService.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/components/ai-assistant/services/mermaidPromptService.ts)
- [`deepseekTextService.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/services/deepseekTextService.ts) — HtmlDocument

Config: [`deepseekConfig.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/config/deepseekConfig.ts).

## Fluxo Mermaid → layout

1. Prompt do usuário → resposta Mermaid do modelo.
2. Opcional: scripts em `scripts/test-mermaid-prompt.mjs` e `mermaidFlowLayout.mjs` para validar layout fora da UI.
3. Importação manual ou colagem no canvas conforme fluxo da janela assistente.

Cenário **NAPE**: `scripts/test-layout-nape.mjs` usa diagrama de decisão de lembrete `nape_pe` como referência de teste.

## Custos e boas práticas

- Chamadas vão direto à API DeepSeek a partir do browser — adequado para uso pessoal/interno com chave restrita.
- Para auditoria centralizada de LLM, veja o modelo do [Gerenciador de Chamados](https://github.com/davidpestilli/gerenciador-chamados/wiki/Oraculo-e-IA) (Vault + Edge Function).

## Teste local

```powershell
# Com VITE_DEEPSEEK_API_KEY no .env
node scripts/test-mermaid-prompt.mjs
```