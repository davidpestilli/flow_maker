// ai-assistant/services/openAIService.ts
import { OpenAIClient } from './api/openAIClient';
import type { FlowSchema, FlowGenerationResult, OpenAIResponse } from './types/flowTypes';

export class OpenAIService {
  // ✅ TEMPO 1: Gerar esquema textual com OpenAI
  static async generateFlowSchema(prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal'): Promise<FlowSchema> {
    return OpenAIClient.generateFlowSchema(prompt, direction);
  }

  // ✅ TEMPO 2: Gerar fluxograma baseado no esquema com OpenAI
  static async generateFlowchart(schema: FlowSchema): Promise<FlowGenerationResult> {
    return OpenAIClient.generateFlowchart(schema);
  }
}

export type { FlowSchema, FlowGenerationResult, OpenAIResponse };