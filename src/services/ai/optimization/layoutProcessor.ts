// services/ai/optimization/layoutProcessor.ts - Processamento e Otimização de Layout

import type { GenerationOptions, ReactFlowResult } from '../types';
import { LayoutEngine } from '../layoutEngine';
import { FlowConverter } from '../flowConverter';

/**
 * Componente especializado no processamento e otimização completa de layouts
 */
export class LayoutProcessor {
  
  /**
   * Processa com otimização completa quando necessário
   * ✅ VERIFICADO: options.direction está sendo passado corretamente
   */
  static async processWithFullOptimization(
    aiResponse: any, 
    prompt: string, 
    options: GenerationOptions
  ): Promise<ReactFlowResult> {
    
    console.log('🔧 Aplicando pós-processamento completo...');
    
    // ✅ VERIFICADO: direction está sendo passado corretamente
    const layoutResult = LayoutEngine.organizeFlowLayout(
      aiResponse.nodes, 
      aiResponse.edges, 
      options.direction || 'vertical'
    );
    console.log(`🎯 Layout aplicado: ${layoutResult.layoutType}`, layoutResult.metrics);
    
    // Otimizar posições
    const optimizedNodes = LayoutEngine.optimizePositions(
      layoutResult.nodes, 
      aiResponse.edges || []
    );
    
    // Validar layout
    const layoutValidation = LayoutEngine.validateLayout(optimizedNodes);
    if (!layoutValidation.isValid) {
      console.warn('⚠️ Problemas no layout:', layoutValidation.issues);
    }
    
    // Converter para formato ReactFlow
    const conversionResult = FlowConverter.convertWithValidation({
      ...aiResponse,
      nodes: optimizedNodes
    });
    
    if (!conversionResult.result) {
      throw new Error(`Falha na conversão: ${conversionResult.validation.errors.join(', ')}`);
    }
    
    // Gerar estatísticas completas
    const stats = FlowConverter.generateStats(conversionResult.result);
    console.log('📊 Estatísticas completas:', stats);
    
    const enhancedResult: ReactFlowResult = {
      ...conversionResult.result,
      metadata: {
        layoutType: layoutResult.layoutType,
        processed: true, // Indica que foi pós-processado
        layoutMetrics: layoutResult.metrics,
        generationStats: stats,
        prompt: prompt.slice(0, 100),
        options: options,
        processingTime: 'full' // Indica processamento completo
      }
    };
    
    console.log('🎉 Fluxograma gerado com pós-processamento completo!');
    return enhancedResult;
  }

  /**
   * Gera template básico como último recurso
   */
  static generateBasicTemplate(prompt: string, options: GenerationOptions): ReactFlowResult {
    console.log('🆘 Gerando template básico de emergência...');
    
    return {
      nodes: [
        {
          id: 'start',
          type: 'input',
          position: { x: 400, y: 100 },
          data: { label: 'Início' }
        },
        {
          id: 'process',
          type: 'default',
          position: { x: 400, y: 400 },
          data: { label: 'Processo Principal' }
        },
        {
          id: 'end',
          type: 'output',
          position: { x: 400, y: 700 },
          data: { label: 'Fim' }
        }
      ],
      edges: [
        { id: 'e1', source: 'start', target: 'process' },
        { id: 'e2', source: 'process', target: 'end' }
      ],
      title: 'Fluxograma Básico',
      metadata: {
        layoutType: 'emergency_template',
        processed: false,
        generationMode: 'emergency'
      }
    };
  }
}