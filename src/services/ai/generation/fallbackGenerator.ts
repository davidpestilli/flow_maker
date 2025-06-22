// services/ai/generation/fallbackGenerator.ts - Gerador de Fallback

import type { GenerationOptions, ReactFlowResult } from '../types';
import { APIClient } from '../apiClient';
import { LayoutEngine } from '../layoutEngine';
import { FlowConverter } from '../flowConverter';
import { LayoutProcessor } from '../optimization/layoutProcessor';

/**
 * Componente especializado na geração de fallback quando a API falha
 */
export class FallbackGenerator {
  
  /**
   * Gera fluxograma fallback com otimização local
   * MODIFICADO: Adicionar parâmetro startTime e função emitProgress
   */
  static async generateFallbackFlowchart(
    prompt: string, 
    options: GenerationOptions,
    startTime?: number,
    emitProgressFn?: (step: string, status: string, message: string, data?: any) => void
  ): Promise<ReactFlowResult> {
    
    const fallbackStartTime = startTime || Date.now();
    console.log('🔄 Iniciando geração fallback local...');
    
    try {
      // Usar resposta mock otimizada
      const mockResponse = APIClient.generateMockResponse(prompt, options);
      
      // Aplicar pós-processamento mínimo necessário
      const layoutResult = LayoutEngine.organizeFlowLayout(
        mockResponse.nodes, 
        mockResponse.edges, 
        options.direction || 'vertical'
      );
      
      // Conversão para ReactFlow
      const conversionResult = FlowConverter.convertWithValidation({
        ...mockResponse,
        nodes: layoutResult.nodes
      });
      
      if (!conversionResult.result) {
        throw new Error('Falha na conversão do fallback');
      }
      
      const fallbackResult: ReactFlowResult = {
        ...conversionResult.result,
        title: `${conversionResult.result.title} (Local)`,
        metadata: {
          layoutType: 'fallback_local',
          processed: true,
          generationMode: 'local_fallback',
          prompt: prompt.slice(0, 100),
          options: options
        }
      };
      
      console.log('✅ Fluxograma fallback gerado com sucesso!');

      // ✅ ADICIONAR estas linhas:
      await new Promise(resolve => setTimeout(resolve, 300));

      // ADICIONAR evento final no fallback:
      if (emitProgressFn) {
        emitProgressFn('conversion', 'completed', '✅ Geração fallback concluída!', {
          finalStats: {
            totalTime: Date.now() - fallbackStartTime,
            generationType: 'fallback',
            nodeCount: fallbackResult.nodes.length,
            edgeCount: fallbackResult.edges.length
          }
        });
      }

      await new Promise(resolve => setTimeout(resolve, 200));
      
      return fallbackResult;
      
    } catch (error) {
      console.error('❌ Erro no fallback:', error);
      
      // Último recurso: template básico
      return LayoutProcessor.generateBasicTemplate(prompt, options);
    }
  }
}