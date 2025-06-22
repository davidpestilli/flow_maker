// services/ai/generation/variationGenerator.ts - Geração de Variações e Testes

import type { GenerationOptions, ReactFlowResult } from '../types';

/**
 * Componente especializado na geração de variações e testes de configurações
 */
export class VariationGenerator {
  
  /**
   * Gera múltiplas variações com otimização de velocidade
   */
  static async generateVariations(
    prompt: string,
    baseOptions: GenerationOptions,
    variationCount: number = 3,
    generateFlowchartFn: (prompt: string, options: GenerationOptions) => Promise<ReactFlowResult>
  ): Promise<ReactFlowResult[]> {
    
    console.log(`🔄 Gerando ${variationCount} variações com otimização...`);
    
    const variations: ReactFlowResult[] = [];
    const optionVariations: GenerationOptions[] = [
      { ...baseOptions }, // Original
      { ...baseOptions, style: 'creative', useThematicColors: true },
      { ...baseOptions, complexity: 'simple', includeDecisions: false } // Versão simplificada para velocidade
    ];
    
    // Gerar variações em paralelo para maior velocidade
    const promises = optionVariations.slice(0, variationCount).map(async (options, index) => {
      try {
        console.log(`🎨 Gerando variação ${index + 1}...`);
        return await generateFlowchartFn(prompt, options);
      } catch (error) {
        console.warn(`⚠️ Falha na variação ${index + 1}:`, error);
        return null;
      }
    });
    
    const results = await Promise.allSettled(promises);
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value) {
        const variation = {
          ...result.value,
          title: `${result.value.title} - Variação ${index + 1}`
        };
        variations.push(variation);
      }
    });
    
    console.log(`✅ ${variations.length} variações geradas com sucesso!`);
    return variations;
  }

  /**
   * Método utilitário para testar diferentes configurações de layout
   */
  static async testLayoutConfigurations(
    prompt: string,
    baseOptions: GenerationOptions,
    generateFlowchartFn: (prompt: string, options: GenerationOptions) => Promise<ReactFlowResult>
  ): Promise<{
    vertical: ReactFlowResult;
    horizontal: ReactFlowResult;
    performance: {
      verticalTime: number;
      horizontalTime: number;
      comparison: string;
    };
  }> {
    console.log('🧪 Testando configurações de layout (vertical vs horizontal)...');
    
    // Testar layout vertical
    const verticalStart = Date.now();
    const verticalResult = await generateFlowchartFn(prompt, {
      ...baseOptions,
      direction: 'vertical'
    });
    const verticalTime = Date.now() - verticalStart;
    
    // Testar layout horizontal
    const horizontalStart = Date.now();
    const horizontalResult = await generateFlowchartFn(prompt, {
      ...baseOptions,
      direction: 'horizontal'
    });
    const horizontalTime = Date.now() - horizontalStart;
    
    // Análise de performance
    const timeDiff = Math.abs(horizontalTime - verticalTime);
    let comparison = '';
    if (timeDiff < 100) {
      comparison = 'Tempos similares';
    } else if (horizontalTime > verticalTime) {
      comparison = `Horizontal ${Math.round((horizontalTime - verticalTime) / 1000 * 100) / 100}s mais lento`;
    } else {
      comparison = `Vertical ${Math.round((verticalTime - horizontalTime) / 1000 * 100) / 100}s mais lento`;
    }
    
    console.log(`📊 Teste concluído - Vertical: ${verticalTime}ms, Horizontal: ${horizontalTime}ms`);
    
    return {
      vertical: verticalResult,
      horizontal: horizontalResult,
      performance: {
        verticalTime,
        horizontalTime,
        comparison
      }
    };
  }
}