// ai-assistant/utils/verticalBifurcation/utils/utilityFunctions.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';
import type { VerticalBifurcationFix } from '../types/validationTypes';

/**
 * Classe com funções utilitárias para manipulação e cálculos relacionados às correções
 */
export class UtilityFunctions {
  
  /**
   * Aplica correções manuais para casos específicos
   * Permite ajustes precisos de posicionamento quando necessário
   */
  static applyManualCorrection(
    flowchart: FlowGenerationResult,
    corrections: Array<{
      nodeId: string;
      newPosition: { x: number; y: number };
    }>
  ): FlowGenerationResult {
    const corrected = JSON.parse(JSON.stringify(flowchart));
    
    corrections.forEach(correction => {
      const node = corrected.nodes.find((n: any) => n.id === correction.nodeId);
      if (node) {
        node.position = correction.newPosition;
        console.log(`🔧 Correção manual aplicada: ${correction.nodeId} → (${correction.newPosition.x}, ${correction.newPosition.y})`);
      }
    });
    
    return corrected;
  }

  /**
   * Calcula estatísticas das correções aplicadas
   * Fornece métricas úteis para análise de performance e qualidade
   */
  static calculateCorrectionStats(fix: VerticalBifurcationFix): {
    totalCorrections: number;
    positionCorrections: number;
    styleCorrections: number;
    avgOffsetDistance: number;
    processingTime: number;
  } {
    const totalCorrections = fix.nodePositionUpdates.length + fix.edgeStyleUpdates.length;
    const positionCorrections = fix.nodePositionUpdates.length;
    const styleCorrections = fix.edgeStyleUpdates.length;
    
    // Calcular distância média de offset
    const offsets = fix.nodePositionUpdates.map(update => {
      const baseX = 200;
      return Math.abs(update.newPosition.x - baseX);
    });
    
    const avgOffsetDistance = offsets.length > 0 
      ? offsets.reduce((a, b) => a + b, 0) / offsets.length 
      : 0;
    
    // Extrair tempo de processamento dos logs (se disponível)
    const timeLog = fix.logs.find(log => log.includes('concluída em'));
    const processingTime = timeLog 
      ? parseFloat(timeLog.match(/(\d+\.?\d*)ms/)?.[1] || '0')
      : 0;
    
    return {
      totalCorrections,
      positionCorrections,
      styleCorrections,
      avgOffsetDistance,
      processingTime
    };
  }

  /**
   * Cria uma cópia profunda de um fluxograma
   */
  static deepCloneFlowchart(flowchart: FlowGenerationResult): FlowGenerationResult {
    return JSON.parse(JSON.stringify(flowchart));
  }

  /**
   * Calcula a distância entre dois pontos
   */
  static calculateDistance(point1: { x: number; y: number }, point2: { x: number; y: number }): number {
    const dx = point2.x - point1.x;
    const dy = point2.y - point1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Gera um ID único para edges
   */
  static generateEdgeId(sourceId: string, targetId: string, suffix?: string): string {
    const baseSuffix = suffix ? `-${suffix}` : '';
    return `edge-${sourceId}-${targetId}${baseSuffix}`;
  }

  /**
   * Extrai métricas de tempo dos logs
   */
  static extractTimeMetrics(logs: string[]): {
    totalTime: number;
    stepTimes: Array<{ step: string; time: number }>;
  } {
    const timeRegex = /(\d+\.?\d*)ms/;
    const stepTimes: Array<{ step: string; time: number }> = [];
    let totalTime = 0;

    logs.forEach(log => {
      const match = log.match(timeRegex);
      if (match) {
        const time = parseFloat(match[1]);
        const step = log.split(' ')[0]; // Primeira palavra como identificador do step
        stepTimes.push({ step, time });
        totalTime += time;
      }
    });

    return { totalTime, stepTimes };
  }

  /**
   * Formata estatísticas para exibição
   */
  static formatStats(stats: ReturnType<typeof UtilityFunctions.calculateCorrectionStats>): string {
    return `
📊 ESTATÍSTICAS DE CORREÇÃO:
  • Total de correções: ${stats.totalCorrections}
  • Posições atualizadas: ${stats.positionCorrections}
  • Estilos atualizados: ${stats.styleCorrections}
  • Distância média de offset: ${stats.avgOffsetDistance.toFixed(0)}px
  • Tempo de processamento: ${stats.processingTime.toFixed(1)}ms
    `.trim();
  }
}