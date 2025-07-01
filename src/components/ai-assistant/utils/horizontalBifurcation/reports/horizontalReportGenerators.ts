// ai-assistant/utils/horizontalBifurcation/reports/horizontalReportGenerators.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';
import type { HorizontalBifurcationFix } from '../types/horizontalValidationTypes';
import { HorizontalValidationHelpers } from '../helpers/horizontalValidationHelpers';

/**
 * Classe responsável pela geração de relatórios específicos para correções horizontais
 * Foca em métricas e análises relacionadas a offsets verticais (Y)
 */
export class HorizontalReportGenerators {
  
  /**
   * Gera relatório detalhado das correções aplicadas em fluxos horizontais
   * Inclui estatísticas específicas de offsets verticais
   */
  static generateCorrectionReport(fix: HorizontalBifurcationFix): string {
    let report = '📋 RELATÓRIO DE CORREÇÃO DE BIFURCAÇÕES HORIZONTAIS\n\n';
    
    report += `📊 ESTATÍSTICAS:\n`;
    report += `  • Posições atualizadas: ${fix.nodePositionUpdates.length}\n`;
    report += `  • Estilos atualizados: ${fix.edgeStyleUpdates.length}\n`;
    report += `  • Warnings: ${fix.warnings.length}\n\n`;
    
    if (fix.nodePositionUpdates.length > 0) {
      report += `📍 POSIÇÕES ATUALIZADAS (Y):\n`;
      fix.nodePositionUpdates.forEach((update, index) => {
        report += `  ${index + 1}. ${update.nodeId}: Y → ${update.newPosition.y} - ${update.reason}\n`;
      });
      report += '\n';
    }
    
    if (fix.edgeStyleUpdates.length > 0) {
      report += `🎨 ESTILOS ATUALIZADOS:\n`;
      fix.edgeStyleUpdates.forEach((update, index) => {
        report += `  ${index + 1}. ${update.edgeId}: ${update.reason}\n`;
      });
      report += '\n';
    }
    
    if (fix.warnings.length > 0) {
      report += `⚠️ WARNINGS:\n`;
      fix.warnings.forEach((warning, index) => {
        report += `  ${index + 1}. ${warning}\n`;
      });
      report += '\n';
    }
    
    if (fix.logs.length > 0) {
      report += `📝 LOGS DETALHADOS:\n`;
      fix.logs.forEach((log, index) => {
        report += `  ${log}\n`;
      });
    }
    
    return report;
  }

  /**
   * Gera relatório de análise comparativa antes/depois para horizontais
   * Foca especificamente nas mudanças de posição Y
   */
  static generateComparisonReport(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: HorizontalBifurcationFix
  ): string {
    let report = '📊 RELATÓRIO COMPARATIVO DE CORREÇÃO HORIZONTAL\n\n';
    
    // Comparação de posições Y
    report += `📍 COMPARAÇÃO DE POSIÇÕES Y:\n`;
    report += `  ANTES → DEPOIS\n`;
    
    fix.nodePositionUpdates.forEach(update => {
      const originalNode = originalFlowchart.nodes.find(n => n.id === update.nodeId);
      if (originalNode) {
        report += `  ${update.nodeId}: Y ${originalNode.position.y} → ${update.newPosition.y}\n`;
      }
    });
    
    // Análise de sobreposições horizontais
    const originalOverlaps = HorizontalValidationHelpers.detectHorizontalOverlappingEdges(originalFlowchart);
    const correctedOverlaps = HorizontalValidationHelpers.detectHorizontalOverlappingEdges(correctedFlowchart);
    
    report += `\n🔍 ANÁLISE DE SOBREPOSIÇÕES HORIZONTAIS:\n`;
    report += `  • Antes: ${originalOverlaps.length} sobreposições detectadas\n`;
    report += `  • Depois: ${correctedOverlaps.length} sobreposições detectadas\n`;
    report += `  • Melhoria: ${originalOverlaps.length - correctedOverlaps.length} sobreposições eliminadas\n`;
    
    return report;
  }

  /**
   * Gera relatório executivo para bifurcações horizontais
   * Inclui métricas específicas de separação vertical
   */
  static generateHorizontalExecutiveSummary(
    fix: HorizontalBifurcationFix,
    qualityScore?: number
  ): string {
    let summary = '📋 RESUMO EXECUTIVO - CORREÇÃO DE BIFURCAÇÕES HORIZONTAIS\n\n';
    
    summary += `🎯 RESULTADO GERAL:\n`;
    if (qualityScore) {
      summary += `  • Score de qualidade: ${qualityScore.toFixed(1)}/100\n`;
    }
    summary += `  • Correções Y aplicadas: ${fix.nodePositionUpdates.length}\n`;
    summary += `  • Estilos diferenciados: ${fix.edgeStyleUpdates.length}\n`;
    summary += `  • Status: ${fix.warnings.length === 0 ? '✅ Sucesso' : '⚠️ Com warnings'}\n\n`;
    
    // Calcular offset médio vertical
    const verticalOffsets = fix.nodePositionUpdates.map(update => Math.abs(update.newPosition.y - 200));
    const avgVerticalOffset = verticalOffsets.length > 0 
      ? verticalOffsets.reduce((a, b) => a + b, 0) / verticalOffsets.length 
      : 0;
    
    summary += `📊 IMPACTO VISUAL:\n`;
    summary += `  • Separação vertical média: ${avgVerticalOffset.toFixed(0)}px\n`;
    summary += `  • Nós reposicionados: ${fix.nodePositionUpdates.length}\n`;
    summary += `  • Bifurcações diferenciadas: ${fix.edgeStyleUpdates.length / 2}\n\n`;
    
    if (fix.warnings.length > 0) {
      summary += `⚠️ ATENÇÃO:\n`;
      summary += `  • ${fix.warnings.length} warning(s) em fluxo horizontal\n`;
      summary += `  • Verificar alinhamento vertical das bifurcações\n\n`;
    }
    
    return summary;
  }

  /**
   * Gera relatório técnico específico para bifurcações horizontais
   * Analisa métricas de layout vertical e densidade
   */
  static generateHorizontalTechnicalReport(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: HorizontalBifurcationFix,
    schema: FlowSchema
  ): string {
    let report = '🔧 RELATÓRIO TÉCNICO - CORREÇÃO HORIZONTAL\n\n';
    
    // Análise de separação vertical
    const correctedTriangles = HorizontalValidationHelpers.findHorizontalTriangleNodes(correctedFlowchart);
    
    report += `📊 ANÁLISE DE SEPARAÇÃO VERTICAL:\n`;
    report += `  • Nós triangulares processados: ${correctedTriangles.length}\n`;
    
    correctedTriangles.forEach((triangle, index) => {
      const outgoingEdges = HorizontalValidationHelpers.findOutgoingEdges(triangle.id, correctedFlowchart);
      if (outgoingEdges.length >= 2) {
        const targetNodes = outgoingEdges.map(edge => 
          correctedFlowchart.nodes.find(node => node.id === edge.target)
        ).filter(node => node !== undefined);
        
        const separations = HorizontalValidationHelpers.calculateVerticalSeparation(targetNodes);
        const minSeparation = Math.min(...separations);
        
        report += `    Decisão ${index + 1} (${triangle.id}):\n`;
        report += `      • Separação mínima: ${minSeparation.toFixed(0)}px\n`;
        report += `      • Targets: ${targetNodes.length}\n`;
      }
    });
    
    // Análise de performance horizontal
    const verticalRange = HorizontalValidationHelpers.calculateVerticalRange(correctedFlowchart);
    
    report += `\n⚡ MÉTRICAS DE LAYOUT HORIZONTAL:\n`;
    report += `  • Extensão vertical total: ${verticalRange.range.toFixed(0)}px\n`;
    report += `  • Y mínimo: ${verticalRange.min}px\n`;
    report += `  • Y máximo: ${verticalRange.max}px\n`;
    report += `  • Densidade vertical: ${(correctedFlowchart.nodes.length / verticalRange.range * 1000).toFixed(1)} nós/1000px\n`;
    report += `  • Offsets aplicados: ${fix.nodePositionUpdates.length}\n`;
    
    // Validação de bifurcações
    const bifurcationValidation = HorizontalValidationHelpers.validateBifurcationSeparation(correctedFlowchart);
    
    report += `\n🔍 VALIDAÇÃO DE BIFURCAÇÕES:\n`;
    report += `  • Status geral: ${bifurcationValidation.isValid ? '✅ Válido' : '⚠️ Problemas detectados'}\n`;
    report += `  • Separações inadequadas: ${bifurcationValidation.inadequateSeparations.length}\n`;
    
    if (bifurcationValidation.inadequateSeparations.length > 0) {
      report += `\n  Detalhes dos problemas:\n`;
      bifurcationValidation.inadequateSeparations.forEach((problem, index) => {
        report += `    ${index + 1}. ${problem.sourceId}: separação de ${problem.actualSeparation.toFixed(0)}px entre ${problem.targetIds.join(', ')}\n`;
      });
    }
    
    return report;
  }

  /**
   * Gera relatório de análise de performance específico para horizontais
   */
  static generatePerformanceAnalysis(
    fix: HorizontalBifurcationFix,
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult
  ): string {
    let report = '📈 ANÁLISE DE PERFORMANCE - CORREÇÃO HORIZONTAL\n\n';
    
    // Análise de tempo de processamento
    const timeMetrics = this.extractTimeFromLogs(fix.logs);
    
    report += `⏱️ MÉTRICAS DE TEMPO:\n`;
    report += `  • Tempo total estimado: ${timeMetrics.totalTime.toFixed(1)}ms\n`;
    report += `  • Tempo por correção: ${timeMetrics.timePerCorrection.toFixed(1)}ms\n`;
    report += `  • Eficiência: ${timeMetrics.efficiency.toFixed(1)}%\n\n`;
    
    // Análise de impacto visual
    const visualImpact = this.calculateVisualImpact(originalFlowchart, correctedFlowchart, fix);
    
    report += `🎨 IMPACTO VISUAL:\n`;
    report += `  • Alteração média Y: ${visualImpact.avgYChange.toFixed(0)}px\n`;
    report += `  • Maior alteração Y: ${visualImpact.maxYChange.toFixed(0)}px\n`;
    report += `  • Nós afetados: ${visualImpact.affectedNodes}%\n`;
    report += `  • Melhoria na clareza: ${visualImpact.clarityImprovement.toFixed(1)}%\n\n`;
    
    // Recomendações de otimização
    report += `💡 RECOMENDAÇÕES:\n`;
    
    if (visualImpact.avgYChange > 200) {
      report += `  • Considerar reduzir offset vertical padrão\n`;
    }
    
    if (fix.warnings.length > 0) {
      report += `  • Revisar ${fix.warnings.length} warning(s) para otimização\n`;
    }
    
    if (timeMetrics.efficiency < 80) {
      report += `  • Otimizar algoritmo de detecção de sobreposições\n`;
    }
    
    report += `  • Testar com diferentes resoluções de tela\n`;
    report += `  • Validar acessibilidade em dispositivos móveis\n`;
    
    return report;
  }

  /**
   * Extrai métricas de tempo dos logs
   */
  private static extractTimeFromLogs(logs: string[]): {
    totalTime: number;
    timePerCorrection: number;
    efficiency: number;
  } {
    // Buscar por padrões de tempo nos logs
    const timePattern = /(\d+\.?\d*)ms/g;
    const times: number[] = [];
    
    logs.forEach(log => {
      const matches = log.matchAll(timePattern);
      for (const match of matches) {
        times.push(parseFloat(match[1]));
      }
    });
    
    const totalTime = times.reduce((sum, time) => sum + time, 0);
    const correctionCount = logs.filter(log => log.includes('APLICANDO OFFSET')).length;
    const timePerCorrection = correctionCount > 0 ? totalTime / correctionCount : 0;
    
    // Calcular eficiência baseada na quantidade de logs vs tempo
    const efficiency = logs.length > 0 ? Math.min(100, (logs.length / (totalTime / 10))) : 100;
    
    return {
      totalTime,
      timePerCorrection,
      efficiency
    };
  }

  /**
   * Calcula o impacto visual das correções
   */
  private static calculateVisualImpact(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: HorizontalBifurcationFix
  ): {
    avgYChange: number;
    maxYChange: number;
    affectedNodes: number;
    clarityImprovement: number;
  } {
    const yChanges: number[] = [];
    
    fix.nodePositionUpdates.forEach(update => {
      const originalNode = originalFlowchart.nodes.find(n => n.id === update.nodeId);
      if (originalNode) {
        const yChange = Math.abs(update.newPosition.y - originalNode.position.y);
        yChanges.push(yChange);
      }
    });
    
    const avgYChange = yChanges.length > 0 ? yChanges.reduce((a, b) => a + b, 0) / yChanges.length : 0;
    const maxYChange = yChanges.length > 0 ? Math.max(...yChanges) : 0;
    const affectedNodes = (fix.nodePositionUpdates.length / correctedFlowchart.nodes.length) * 100;
    
    // Calcular melhoria na clareza baseada na redução de sobreposições
    const originalOverlaps = HorizontalValidationHelpers.detectHorizontalOverlappingEdges(originalFlowchart);
    const correctedOverlaps = HorizontalValidationHelpers.detectHorizontalOverlappingEdges(correctedFlowchart);
    const clarityImprovement = originalOverlaps.length > 0 
      ? ((originalOverlaps.length - correctedOverlaps.length) / originalOverlaps.length) * 100
      : 100;
    
    return {
      avgYChange,
      maxYChange,
      affectedNodes,
      clarityImprovement
    };
  }
}