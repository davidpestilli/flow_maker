import { buildDeepSeekRequestBody, DEEPSEEK_API_URL } from '../../../config/deepseekConfig';
import {
  FLOW_REFINE_SYSTEM_PROMPT,
  FLOW_REVISE_SYSTEM_PROMPT,
  MERMAID_GENERATE_SYSTEM_PROMPT,
} from './mermaidPromptTemplates';

interface DeepSeekResponse {
  choices: Array<{ message: { content: string } }>;
}

export class MermaidPromptService {
  private static getApiKey(): string {
    const fromVite = import.meta.env?.VITE_DEEPSEEK_API_KEY as string | undefined;
    const fromNode =
      typeof process !== 'undefined'
        ? (process.env.VITE_DEEPSEEK_API_KEY as string | undefined)
        : undefined;
    return fromVite ?? fromNode ?? '';
  }

  private static async chat(
    systemPrompt: string,
    userPrompt: string,
    options: { temperature?: number; max_tokens?: number } = {}
  ): Promise<string> {
    if (!this.getApiKey()) {
      throw new Error('VITE_DEEPSEEK_API_KEY não configurada no arquivo .env');
    }

    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.getApiKey()}`,
      },
      body: JSON.stringify(
        buildDeepSeekRequestBody(
          [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          options
        )
      ),
    });

    if (!response.ok) {
      const err = await response.text().catch(() => '');
      throw new Error(`Erro na API DeepSeek: ${response.status} ${err.slice(0, 200)}`);
    }

    const data: DeepSeekResponse = await response.json();
    const content = data.choices[0]?.message?.content?.trim();
    if (!content) throw new Error('Resposta vazia da API DeepSeek');
    return content;
  }

  /** Etapa 1: estruturar descrição inicial */
  static async refineFlowDescription(userInput: string): Promise<string> {
    return this.chat(
      FLOW_REFINE_SYSTEM_PROMPT,
      `Descrição do usuário:\n\n${userInput.trim()}`,
      { temperature: 0.2, max_tokens: 2500 }
    );
  }

  /** Revisão iterativa após feedback do usuário */
  static async reviseFlowDescription(
    currentText: string,
    userFeedback: string,
    originalInput?: string
  ): Promise<string> {
    const context = originalInput
      ? `Descrição original do usuário:\n${originalInput.trim()}\n\n`
      : '';

    return this.chat(
      FLOW_REVISE_SYSTEM_PROMPT,
      `${context}Texto estruturado atual:\n${currentText.trim()}\n\nFeedback do usuário (o que precisa mudar):\n${userFeedback.trim()}`,
      { temperature: 0.2, max_tokens: 2500 }
    );
  }

  /** Etapa 2: gerar código Mermaid a partir do texto aprovado */
  static async generateMermaidCode(approvedText: string): Promise<string> {
    const raw = await this.chat(
      MERMAID_GENERATE_SYSTEM_PROMPT,
      `Converta em Mermaid flowchart TD:\n\n${approvedText.trim()}`,
      { temperature: 0.05, max_tokens: 4000 }
    );
    return this.extractMermaid(raw);
  }

  static extractMermaid(content: string): string {
    let text = content.trim();

    const fenced = text.match(/```(?:mermaid)?\s*([\s\S]*?)```/i);
    if (fenced) text = fenced[1].trim();

    const start = text.search(/^(flowchart|graph)\s+(TD|TB|BT|RL|LR)/im);
    if (start > 0) text = text.slice(start);

    if (!/^(flowchart|graph)\s+(TD|TB)/im.test(text)) {
      text = `flowchart TD\n${text}`;
    }

    return text.replace(/\r\n/g, '\n').trim();
  }
}
