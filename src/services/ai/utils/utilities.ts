// services/ai/utils/utilities.ts - Funções Utilitárias Exportadas

import type { GenerationOptions, ReactFlowResult } from '../types';
import { PromptAnalyzer } from '../analysis/promptAnalyzer';

/**
 * Funções utilitárias para uso simplificado do sistema de geração de fluxogramas
 */
export class FlowchartUtilities {
  
  /**
   * Função utilitária para uso simples com otimização automática
   */
  static async generateAIFlowchart(
    prompt: string, 
    options: GenerationOptions,
    useFallback: boolean = true,
    generateFlowchartFn: (prompt: string, options: GenerationOptions) => Promise<ReactFlowResult>,
    generateFallbackFn: (prompt: string, options: GenerationOptions, startTime?: number) => Promise<ReactFlowResult>
  ): Promise<ReactFlowResult> {
    
    try {
      return await generateFlowchartFn(prompt, options);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.warn('Geração otimizada falhou:', errorMessage);
      
      if (useFallback) {
        return await generateFallbackFn(prompt, options);
      } else {
        throw error;
      }
    }
  }

  /**
   * Função utilitária específica para layouts horizontais
   */
  static async generateHorizontalFlowchart(
    prompt: string, 
    options: Omit<GenerationOptions, 'direction'>,
    generateFlowchartFn: (prompt: string, options: GenerationOptions) => Promise<ReactFlowResult>
  ): Promise<ReactFlowResult> {
    console.log('📐 Gerando fluxograma com layout horizontal garantido...');
    
    const horizontalOptions: GenerationOptions = {
      ...options,
      direction: 'horizontal'
    };
    
    return await generateFlowchartFn(prompt, horizontalOptions);
  }

  /**
   * Função utilitária para geração rápida com otimizações
   */
  static async generateQuickFlowchart(
    prompt: string,
    options: Partial<GenerationOptions> = {},
    generateFlowchartFn: (prompt: string, options: GenerationOptions) => Promise<ReactFlowResult>
  ): Promise<ReactFlowResult> {
    console.log('⚡ Gerando fluxograma com otimizações de velocidade...');
    
    const optimizedOptions: GenerationOptions = {
      complexity: 'simple',
      includeDecisions: false,
      detectLoops: false,
      useThematicColors: false,
      addIcons: false,
      style: 'professional',
      direction: 'vertical',
      ...options
    };
    
    return await generateFlowchartFn(prompt, optimizedOptions);
  }

  /**
   * Função utilitária para análise de prompt antes da geração
   */
  static analyzePromptBeforeGeneration(prompt: string): {
    isOptimal: boolean;
    suggestions: string[];
    estimatedTime: string;
    recommendedOptions: Partial<GenerationOptions>;
  } {
    const analysis = PromptAnalyzer.analyzePrompt(prompt);
    
    const recommendedOptions: Partial<GenerationOptions> = {
      complexity: analysis.estimatedComplexity,
      includeDecisions: analysis.detectedKeywords.some(k => 
        ['decisão', 'validar', 'aprovar', 'rejeitar'].includes(k)
      )
    };
    
    let estimatedTime = 'rápida (2-5s)';
    if (analysis.estimatedComplexity === 'medium') {
      estimatedTime = 'média (5-10s)';
    } else if (analysis.estimatedComplexity === 'complex') {
      estimatedTime = 'lenta (10-20s)';
    }
    
    return {
      isOptimal: analysis.score >= 70,
      suggestions: analysis.suggestions,
      estimatedTime,
      recommendedOptions
    };
  }
}