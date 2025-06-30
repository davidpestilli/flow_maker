import { ApiConfig } from '../config/apiConfig';
import { FlowPrompts } from '../prompts/flowPrompts';
import { FlowFallbacks } from '../fallbacks/flowFallbacks';
import { FlowchartValidator } from '../../utils/flowchartValidator';
import type { OpenAIResponse, FlowSchema, FlowGenerationResult } from '../types/flowTypes';

export class OpenAIClient {
  // ✅ TEMPO 1: Gerar esquema textual com OpenAI
  static async generateFlowSchema(prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal'): Promise<FlowSchema> {
    const systemPrompt = FlowPrompts.generateSchemaPrompt(direction);

    try {
      const response = await fetch(ApiConfig.getBaseUrl(), {
        method: 'POST',
        headers: ApiConfig.getDefaultHeaders(),
        body: JSON.stringify({
          model: 'gpt-4o-mini', // ✅ Modelo otimizado para JSON estruturado
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.1, // ✅ Baixa para consistência
          response_format: { type: "json_object" }, // ✅ FORÇA resposta em JSON válido
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erro na API OpenAI: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      const data: OpenAIResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API OpenAI');
      }

      console.log('🔍 Resposta da OpenAI:', content);

      try {
        const schema = JSON.parse(content);
        
        // ✅ Validação rigorosa da estrutura
        if (!schema.title || !schema.steps || !Array.isArray(schema.steps)) {
          throw new Error('Estrutura JSON inválida - campos obrigatórios ausentes');
        }

        // ✅ Validação de cada step
        for (const step of schema.steps) {
          if (!step.id || !step.type || !step.shape || !step.text) {
            throw new Error(`Step inválido: ${JSON.stringify(step)}`);
          }
        }
        
        // ✅ Garantir direção correta
        schema.direction = direction;
        
        // ✅ NOVA VALIDAÇÃO: Verificar e corrigir conectividade
        console.log('🔍 Validando schema com FlowchartValidator...');
        const schemaValidation = FlowchartValidator.validateAndFixSchema(schema);
        
        if (schemaValidation.warnings.length > 0) {
          console.warn('⚠️ Avisos no schema:', schemaValidation.warnings);
        }
        
        if (schemaValidation.errors.length > 0) {
          console.error('❌ Erros no schema:', schemaValidation.errors);
        }
        
        // Usar schema corrigido se houver correções
        const finalSchema = schemaValidation.correctedSchema || schema;
        
        console.log('✅ Schema OpenAI validado e corrigido:', finalSchema);
        return finalSchema;
        
      } catch (parseError) {
        console.error('❌ Erro ao fazer parse do JSON OpenAI:', parseError);
        console.error('📝 Conteúdo recebido:', content);
        
        // Se chegou aqui com response_format: json_object, algo está muito errado
        throw new Error('OpenAI retornou JSON inválido mesmo com response_format configurado');
      }
      
    } catch (error) {
      console.error('❌ Erro na requisição OpenAI:', error);
      
      // ✅ Fallback apenas em caso de erro de rede/API
      console.log('🔄 Usando fallback devido a erro de API');
      return FlowFallbacks.createFallbackSchema(prompt, direction);
    }
  }

  // ✅ TEMPO 2: Gerar fluxograma baseado no esquema com OpenAI
  static async generateFlowchart(schema: FlowSchema): Promise<FlowGenerationResult> {
    const systemPrompt = FlowPrompts.generateFlowchartPrompt(schema);

    try {
      const response = await fetch(ApiConfig.getBaseUrl(), {
        method: 'POST',
        headers: ApiConfig.getDefaultHeaders(),
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: JSON.stringify(schema) }
          ],
          temperature: 0.1,
          response_format: { type: "json_object" }, // ✅ JSON garantido
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erro na API OpenAI: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      const data: OpenAIResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API OpenAI');
      }

      console.log('🔍 Resposta do fluxograma OpenAI:', content);

      try {
        const flowchart = JSON.parse(content);
        
        // ✅ Validação rigorosa
        if (!flowchart.nodes || !flowchart.edges || !Array.isArray(flowchart.nodes) || !Array.isArray(flowchart.edges)) {
          throw new Error('Estrutura de fluxograma inválida');
        }

        // ✅ Validação dos nós
        for (const node of flowchart.nodes) {
          if (!node.id || !node.type || !node.position || !node.data) {
            throw new Error(`Nó inválido: ${JSON.stringify(node)}`);
          }
        }

        // ✅ Validação das edges
        for (const edge of flowchart.edges) {
          if (!edge.id || !edge.source || !edge.target) {
            throw new Error(`Edge inválida: ${JSON.stringify(edge)}`);
          }
        }
        
        // ✅ NOVA VALIDAÇÃO: Verificar e corrigir conectividade do fluxograma
        console.log('🔍 Validando fluxograma com FlowchartValidator...');
        const flowchartValidation = FlowchartValidator.validateAndFixFlowchart(flowchart, schema);
        
        if (flowchartValidation.warnings.length > 0) {
          console.warn('⚠️ Avisos no fluxograma:', flowchartValidation.warnings);
        }
        
        if (flowchartValidation.errors.length > 0) {
          console.error('❌ Erros no fluxograma:', flowchartValidation.errors);
        }
        
        // Usar fluxograma corrigido se houver correções
        const finalFlowchart = flowchartValidation.correctedFlowchart || flowchart;
        
        console.log('✅ Fluxograma OpenAI validado e corrigido:', finalFlowchart);
        return finalFlowchart;
        
      } catch (parseError) {
        console.error('❌ Erro ao fazer parse do fluxograma OpenAI:', parseError);
        console.error('📝 Conteúdo recebido:', content);
        throw new Error('OpenAI retornou JSON de fluxograma inválido');
      }
      
    } catch (error) {
      console.error('❌ Erro na requisição do fluxograma OpenAI:', error);
      
      // ✅ Fallback em caso de erro
      console.log('🔄 Usando fallback de fluxograma');
      return FlowFallbacks.createFallbackFlowchart(schema);
    }
  }
}