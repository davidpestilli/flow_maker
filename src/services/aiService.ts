// services/aiService.ts - Orquestrador Otimizado com Redução de Pós-processamento

import type { GenerationOptions, ReactFlowResult } from './ai/types';
import { APIClient } from './ai/apiClient';
import { FlowAnalyzer } from './ai/flowAnalyzer';
import { LayoutEngine } from './ai/layoutEngine';
import { TemplateGenerator } from './ai/templateGenerator';
import { FlowConverter } from './ai/flowConverter';

// Importar módulos especializados
import { ProgressManager, type ProgressEvent, type ProgressCallback } from './ai/events/progressManager';
import { LayoutAssessment } from './ai/quality/layoutAssessment';
import { LayoutProcessor } from './ai/optimization/layoutProcessor';
import { PromptAnalyzer } from './ai/analysis/promptAnalyzer';
import { VariationGenerator } from './ai/generation/variationGenerator';
import { FallbackGenerator } from './ai/generation/fallbackGenerator';
import { Statistics } from './ai/utils/statistics';
import { FlowchartUtilities } from './ai/utils/utilities';

/**
 * Serviço principal de geração de fluxogramas com IA
 * Otimizado para reduzir pós-processamento quando IA retorna layout final
 */
export class AIFlowchartService {

  // ================== MÉTODOS DE CONFIGURAÇÃO ==================
  static setProgressCallback(callback: ProgressCallback) {
    ProgressManager.setProgressCallback(callback);
  }

  static removeProgressCallback() {
    ProgressManager.removeProgressCallback();
  }

  // ================== MÉTODO PRINCIPAL DE GERAÇÃO ==================
  static async generateFlowchart(
    prompt: string, 
    options: GenerationOptions
  ): Promise<ReactFlowResult> {
    
    const startTime = Date.now();
    
    ProgressManager.emitProgress('analysis', 'started', '🚀 Iniciando geração OTIMIZADA de fluxograma com IA...');
    console.log('📝 Prompt:', prompt);
    console.log('⚙️ Opções:', options);
    
    ProgressManager.emitProgress('analysis', 'started', 'Analisando prompt e opções de geração...');
    
    try {
      ProgressManager.emitProgress('generation', 'started', 'Comunicando com API DeepSeek...');
      // 1. Tentar gerar via API com layout final otimizado
      const aiResponse = await APIClient.generateWithRetry(prompt, options, 2);
      ProgressManager.emitProgress('generation', 'completed', '✅ Resposta da API recebida');
      
      ProgressManager.emitProgress('quality', 'started', 'Avaliando qualidade do layout...');
      // 2. NOVA LÓGICA: Verificar se IA retornou layout otimizado
      const layoutQuality = LayoutAssessment.assessLayoutQuality(aiResponse.nodes);
      ProgressManager.emitProgress('quality', 'completed', `📊 Qualidade do layout da IA: ${layoutQuality.score}/100`, layoutQuality);
      
      // ✅ CORREÇÃO: Modificar condição para considerar direção horizontal
      if (layoutQuality.score >= 85 && layoutQuality.isOptimal && options.direction !== 'horizontal') {
        ProgressManager.emitProgress('optimization', 'completed', '🎯 Layout da IA está EXCELENTE - PULANDO pós-processamento!', { skipped: true });
        
        ProgressManager.emitProgress('conversion', 'started', 'Convertendo para formato ReactFlow...');
        // Conversão direta para ReactFlow (etapa mínima necessária)
        const conversionResult = FlowConverter.convertWithValidation(aiResponse);
        
        if (!conversionResult.result) {
          throw new Error(`Falha na conversão: ${conversionResult.validation.errors.join(', ')}`);
        }
        
        // Estatísticas rápidas
        const stats = LayoutAssessment.generateQuickStats(conversionResult.result);
        console.log('📊 Estatísticas rápidas:', stats);
        
        const optimizedResult: ReactFlowResult = {
          ...conversionResult.result,
          metadata: {
            layoutType: 'ai_optimized',
            processed: false, // Indica que não foi pós-processado
            aiQualityScore: layoutQuality.score,
            generationStats: stats,
            prompt: prompt.slice(0, 100),
            options: options,
            processingTime: 'fast' // Indica geração rápida
          }
        };
        
        ProgressManager.emitProgress('conversion', 'completed', '🚀 Fluxograma gerado RAPIDAMENTE - layout direto da IA!');

        // ✅ ADICIONAR estas linhas:
        // Aguardar um pouco para garantir que todos os logs sejam processados
        await new Promise(resolve => setTimeout(resolve, 300));

        // ADICIONAR evento final ANTES do return:
        ProgressManager.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: layoutQuality.score,
            nodeCount: optimizedResult.nodes.length,
            edgeCount: optimizedResult.edges.length,
            generationType: 'api_success'
          }
        });

        // ✅ Aguardar mais um pouco para garantir que o evento seja processado
        await new Promise(resolve => setTimeout(resolve, 200));
        
        return optimizedResult;
      } else if (options.direction === 'horizontal') {
        // ✅ ADICIONADO: Log explicativo para horizontal
        console.log(`📐 Layout horizontal solicitado - forçando pós-processamento mesmo com qualidade ${layoutQuality.score}/100`);
        ProgressManager.emitProgress('optimization', 'started', `📐 Layout horizontal detectado - aplicando pós-processamento obrigatório`);
        
        const result = await LayoutProcessor.processWithFullOptimization(aiResponse, prompt, options);
        
        // ✅ ADICIONAR antes do return result:
        await new Promise(resolve => setTimeout(resolve, 300));

        // ADICIONAR evento final para horizontal:
        ProgressManager.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: layoutQuality.score,
            nodeCount: result.nodes.length,
            edgeCount: result.edges.length,
            generationType: 'horizontal_forced'
          }
        });

        await new Promise(resolve => setTimeout(resolve, 200));
        
        return result;
      } else {
        console.log(`⚠️ Layout da IA precisa de otimização (${layoutQuality.score}/100) - aplicando pós-processamento...`);
        const result = await LayoutProcessor.processWithFullOptimization(aiResponse, prompt, options);
        
        // ✅ ADICIONAR antes do return result:
        await new Promise(resolve => setTimeout(resolve, 300));

        // ADICIONAR evento final para path de otimização:
        ProgressManager.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: layoutQuality.score,
            nodeCount: result.nodes.length,
            edgeCount: result.edges.length,
            generationType: 'api_optimized'
          }
        });

        await new Promise(resolve => setTimeout(resolve, 200));
        
        return result;
      }

    } catch (error) {
      console.error('❌ Erro na geração otimizada:', error);
      console.log('🔄 Tentando fallback com pós-processamento completo...');
      
      try {
        const fallbackResult = await this.generateFallbackFlowchart(prompt, options, startTime);
        
        // ADICIONAR evento final para fallback:
        ProgressManager.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: 'N/A',
            nodeCount: fallbackResult.nodes.length,
            edgeCount: fallbackResult.edges.length,
            generationType: 'fallback'
          }
        });
        
        return fallbackResult;
      } catch (fallbackError) {
        // ADICIONAR evento de erro final:
        ProgressManager.emitProgress('error', 'error', '❌ Falha completa na geração', {
          finalStats: {
            totalTime: Date.now() - startTime,
            generationType: 'error'
          }
        });
        
        throw new Error(`Falha completa na geração: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    }
  }
  
  // ================== MÉTODOS DELEGADOS PARA MÓDULOS ESPECIALIZADOS ==================
  
  /**
   * Gera fluxograma fallback com otimização local
   */
  static async generateFallbackFlowchart(
    prompt: string, 
    options: GenerationOptions,
    startTime?: number
  ): Promise<ReactFlowResult> {
    return await FallbackGenerator.generateFallbackFlowchart(
      prompt, 
      options, 
      startTime, 
      (step: string, status: string, message: string, data?: any) => 
        ProgressManager.emitProgress(step as any, status as any, message, data)
    );
  }
  /**
   * Analisa prompt e sugere otimizações
   */
  static analyzePrompt(prompt: string): {
    score: number;
    suggestions: string[];
    estimatedComplexity: 'simple' | 'medium' | 'complex';
    detectedKeywords: string[];
    speedOptimizations: string[];
  } {
    return PromptAnalyzer.analyzePrompt(prompt);
  }

  /**
   * Gera múltiplas variações com otimização de velocidade
   */
  static async generateVariations(
    prompt: string,
    baseOptions: GenerationOptions,
    variationCount: number = 3
  ): Promise<ReactFlowResult[]> {
    return await VariationGenerator.generateVariations(
      prompt, 
      baseOptions, 
      variationCount, 
      this.generateFlowchart.bind(this)
    );
  }

  /**
   * Método utilitário para testar diferentes configurações de layout
   */
  static async testLayoutConfigurations(
    prompt: string,
    baseOptions: GenerationOptions
  ): Promise<{
    vertical: ReactFlowResult;
    horizontal: ReactFlowResult;
    performance: {
      verticalTime: number;
      horizontalTime: number;
      comparison: string;
    };
  }> {
    return await VariationGenerator.testLayoutConfigurations(
      prompt, 
      baseOptions, 
      this.generateFlowchart.bind(this)
    );
  }

  /**
   * Método para diagnóstico de problemas de layout
   */
  static diagnoseLayoutIssues(nodes: any[]): {
    issues: string[];
    recommendations: string[];
    severity: 'low' | 'medium' | 'high';
    autoFixable: boolean;
  } {
    return LayoutAssessment.diagnoseLayoutIssues(nodes);
  }

  /**
   * Método para obter estatísticas detalhadas do serviço
   */
  static getServiceStatistics(): {
    totalGenerations: number;
    successRate: number;
    averageTime: number;
    layoutDistribution: Record<string, number>;
    optimizationStats: {
      directFromAI: number;
      withPostProcessing: number;
      fallbackUsed: number;
    };
  } {
    return Statistics.getServiceStatistics();
  }
}

// ================== FUNÇÕES UTILITÁRIAS EXPORTADAS ==================

// Função utilitária para uso simples com otimização automática
export async function generateAIFlowchart(
  prompt: string, 
  options: GenerationOptions,
  useFallback: boolean = true
): Promise<ReactFlowResult> {
  return await FlowchartUtilities.generateAIFlowchart(
    prompt, 
    options, 
    useFallback, 
    AIFlowchartService.generateFlowchart.bind(AIFlowchartService),
    AIFlowchartService.generateFallbackFlowchart.bind(AIFlowchartService)
  );
}

// Função utilitária específica para layouts horizontais
export async function generateHorizontalFlowchart(
  prompt: string, 
  options: Omit<GenerationOptions, 'direction'>
): Promise<ReactFlowResult> {
  return await FlowchartUtilities.generateHorizontalFlowchart(
    prompt, 
    options, 
    AIFlowchartService.generateFlowchart.bind(AIFlowchartService)
  );
}

// Função utilitária para geração rápida com otimizações
export async function generateQuickFlowchart(
  prompt: string,
  options: Partial<GenerationOptions> = {}
): Promise<ReactFlowResult> {
  return await FlowchartUtilities.generateQuickFlowchart(
    prompt, 
    options, 
    AIFlowchartService.generateFlowchart.bind(AIFlowchartService)
  );
}

// Função utilitária para análise de prompt antes da geração
export function analyzePromptBeforeGeneration(prompt: string): {
  isOptimal: boolean;
  suggestions: string[];
  estimatedTime: string;
  recommendedOptions: Partial<GenerationOptions>;
} {
  return FlowchartUtilities.analyzePromptBeforeGeneration(prompt);
}

// ================== EXPORTAÇÕES MANTIDAS PARA COMPATIBILIDADE ==================

// Exportar todos os tipos e componentes
export * from './ai/types';
export { APIClient } from './ai/apiClient';
export { FlowAnalyzer } from './ai/flowAnalyzer';
export { LayoutEngine } from './ai/layoutEngine';
export { TemplateGenerator } from './ai/templateGenerator';
export { FlowConverter } from './ai/flowConverter';

// Exportar tipos de eventos para compatibilidade
export type { ProgressEvent, ProgressCallback };