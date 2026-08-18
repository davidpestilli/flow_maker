/** Configuração compartilhada da API DeepSeek (V4) */
export const DEEPSEEK_MODEL = 'deepseek-v4-flash';

export const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

export function buildDeepSeekRequestBody(
  messages: Array<{ role: string; content: string }>,
  options: { temperature?: number; max_tokens?: number } = {}
) {
  return {
    model: DEEPSEEK_MODEL,
    messages,
    temperature: options.temperature ?? 0.1,
    max_tokens: options.max_tokens ?? 2000,
    thinking: { type: 'disabled' as const },
  };
}

export function hasDeepSeekApiKey(): boolean {
  return Boolean(import.meta.env.VITE_DEEPSEEK_API_KEY);
}
