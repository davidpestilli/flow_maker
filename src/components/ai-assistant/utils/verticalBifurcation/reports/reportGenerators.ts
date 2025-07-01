// ai-assistant/utils/verticalBifurcation/reports/reportGenerators.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';
import type { VerticalBifurcationFix } from '../types/validationTypes';
import { ValidationHelpers } from '../helpers/validationHelpers';
import { UtilityFunctions } from '../utils/utilityFunctions';

/**
 * Classe responsável pela geração de relatórios detalhados das correções
 */
export class ReportGenerators {
  
  /**
   * Gera relatório detalhado das correções aplicadas
   * Inclui estatísticas, posições atualizadas, estilos modificados e logs
   */
  static generateCorrectionReport(fix: VerticalBifurcationFix): string {
    let report = '📋 RELATÓRIO DE CORREÇÃO DE BIFURCAÇÕES VERTICAIS\n\n';
    
    report += `📊 ESTATÍSTICAS:\n`;
    report += `  • Posições atualizadas: ${fix.nodePositionUpdates.length}\n`;
    report += `  • Estilos atualizados: ${fix.edgeStyleUpdates.length}\n`;
    report += `  • Warnings: ${fix.warnings.length}\n\n`;
    
    if (fix.nodePositionUpdates.length > 0) {
      report += `📍 POSIÇÕES ATUALIZADAS:\n`;
      fix.nodePositionUpdates.forEach((update, index) => {
        report += `  ${index + 1}. ${update.nodeId}: (${update.newPosition.x}, ${update.newPosition.y}) - ${update.reason}\n`;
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
   * Gera relatório de análise comparativa antes/depois
   * Compara o estado original com o corrigido e apresenta melhorias
   */
  static generateComparisonReport(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: VerticalBifurcationFix
  ): string {
    let report = '📊 RELATÓRIO COMPARATIVO DE CORREÇÃO\n\n';
    
    // Estatísticas gerais
    const stats = UtilityFunctions.calculateCorrectionStats(fix);
    report += `📈 ESTATÍSTICAS GERAIS:\n`;
    report += `  • Total de correções aplicadas: ${stats.totalCorrections}\n`;
    report += `  • Posições atualizadas: ${stats.positionCorrections}\n`;
    report += `  • Estilos atualizados: ${stats.styleCorrections}\n`;
    report += `  • Distância média de offset: ${stats.avgOffsetDistance.toFixed(0)}px\n`;
    report += `  • Tempo de processamento: ${stats.processingTime.toFixed(1)}ms\n\n`;
    
    // Comparação de posições
    report += `📍 COMPARAÇÃO DE POSIÇÕES:\n`;
    report += `  ANTES → DEPOIS\n`;
    
    fix.nodePositionUpdates.forEach(update => {
      const originalNode = originalFlowchart.nodes.find(n => n.id === update.nodeId);
      if (originalNode) {
        report += `  ${update.nodeId}: (${originalNode.position.x}, ${originalNode.position.y}) → (${update.newPosition.x}, ${update.newPosition.y})\n`;
      }
    });
    
    // Análise de sobreposições
    const originalOverlaps = ValidationHelpers.detectOverlappingEdges(originalFlowchart);
    const correctedOverlaps = ValidationHelpers.detectOverlappingEdges(correctedFlowchart);
    
    report += `\n🔍 ANÁLISE DE SOBREPOSIÇÕES:\n`;
    report += `  • Antes: ${originalOverlaps.length} sobreposições detectadas\n`;
    report += `  • Depois: ${correctedOverlaps.length} sobreposições detectadas\n`;
    report += `  • Melhoria: ${originalOverlaps.length - correctedOverlaps.length} sobreposições eliminadas\n`;
    
    if (originalOverlaps.length > 0) {
      report += `\n  Sobreposições originais:\n`;
      originalOverlaps.forEach((overlap, index) => {
        report += `    ${index + 1}. ${overlap}\n`;
      });
    }
    
    if (correctedOverlaps.length > 0) {
      report += `\n  Sobreposições restantes:\n`;
      correctedOverlaps.forEach((overlap, index) => {
        report += `    ${index + 1}. ${overlap}\n`;
      });
    }
    
    return report;
  }

  /**
   * Gera relatório executivo resumido para stakeholders
   */
  static generateExecutiveSummary(
    fix: VerticalBifurcationFix,
    qualityScore?: number
  ): string {
    const stats = UtilityFunctions.calculateCorrectionStats(fix);
    
    let summary = '📋 RESUMO EXECUTIVO - CORREÇÃO DE BIFURCAÇÕES\n\n';
    
    summary += `🎯 RESULTADO GERAL:\n`;
    if (qualityScore) {
      summary += `  • Score de qualidade: ${qualityScore.toFixed(1)}/100\n`;
    }
    summary += `  • Correções aplicadas: ${stats.totalCorrections}\n`;
    summary += `  • Tempo de processamento: ${stats.processingTime.toFixed(1)}ms\n`;
    summary += `  • Status: ${fix.warnings.length === 0 ? '✅ Sucesso' : '⚠️ Com warnings'}\n\n`;
    
    summary += `📊 IMPACTO:\n`;
    summary += `  • Nós reposicionados: ${stats.positionCorrections}\n`;
    summary += `  • Estilos aplicados: ${stats.styleCorrections}\n`;
    summary += `  • Offset médio: ${stats.avgOffsetDistance.toFixed(0)}px\n\n`;
    
    if (fix.warnings.length > 0) {
      summary += `⚠️ ATENÇÃO:\n`;
      summary += `  • ${fix.warnings.length} warning(s) identificado(s)\n`;
      summary += `  • Revisar logs detalhados para mais informações\n\n`;
    }
    
    summary += `✅ RECOMENDAÇÃO:\n`;
    if (qualityScore && qualityScore >= 90) {
      summary += `  • Correção aplicada com excelente qualidade\n`;
      summary += `  • Fluxograma pronto para uso\n`;
    } else if (qualityScore && qualityScore >= 70) {
      summary += `  • Correção aplicada com boa qualidade\n`;
      summary += `  • Pequenos ajustes podem ser necessários\n`;
    } else {
      summary += `  • Revisar correções aplicadas\n`;
      summary += `  • Considerar ajustes manuais adicionais\n`;
    }
    
    return summary;
  }

  /**
   * Gera relatório técnico detalhado para desenvolvedores
   */
  static generateTechnicalReport(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: VerticalBifurcationFix,
    schema: FlowSchema
  ): string {
    let report = '🔧 RELATÓRIO TÉCNICO - CORREÇÃO DE BIFURCAÇÕES VERTICAIS\n\n';
    
    // Informações do schema
    report += `📋 INFORMAÇÕES DO SCHEMA:\n`;
    report += `  • Direção: ${schema.direction}\n`;
    report += `  • Total de steps: ${schema.steps.length}\n`;
    report += `  • Decisões: ${schema.steps.filter(s => s.type === 'decision').length}\n`;
    report += `  • Título: ${schema.title}\n\n`;
    
    // Análise dos nós
    const originalTriangles = ValidationHelpers.findTriangleNodes(originalFlowchart);
    const correctedTriangles = ValidationHelpers.findTriangleNodes(correctedFlowchart);
    
    report += `🔺 ANÁLISE DE NÓS TRIANGULARES:\n`;
    report += `  • Nós triangulares encontrados: ${originalTriangles.length}\n`;
    report += `  • Nós processados: ${correctedTriangles.length}\n\n`;
    
    // Detalhes das correções por nó
    originalTriangles.forEach((triangle, index) => {
      const outgoingEdges = ValidationHelpers.findOutgoingEdges(triangle.id, originalFlowchart);
      const correctedOutgoingEdges = ValidationHelpers.findOutgoingEdges(triangle.id, correctedFlowchart);
      
      report += `  Triângulo ${index + 1} (${triangle.id}):\n`;
      report += `    • Posição original: (${triangle.position.x}, ${triangle.position.y})\n`;
      report += `    • Edges de saída: ${outgoingEdges.length}\n`;
      report += `    • Edges corrigidas: ${correctedOutgoingEdges.length}\n`;
      
      // Listar targets afetados
      const affectedUpdates = fix.nodePositionUpdates.filter(update => 
        outgoingEdges.some(edge => edge.target === update.nodeId)
      );
      
      if (affectedUpdates.length > 0) {
        report += `    • Nós alvo reposicionados: ${affectedUpdates.length}\n`;
        affectedUpdates.forEach(update => {
          report += `      - ${update.nodeId}: ${update.reason}\n`;
        });
      }
      
      report += '\n';
    });
    
    // Métricas de performance
    const timeMetrics = UtilityFunctions.extractTimeMetrics(fix.logs);
    if (timeMetrics.stepTimes.length > 0) {
      report += `⏱️ MÉTRICAS DE PERFORMANCE:\n`;
      report += `  • Tempo total extraído: ${timeMetrics.totalTime.toFixed(1)}ms\n`;
      timeMetrics.stepTimes.forEach((stepTime, index) => {
        report += `  • ${stepTime.step}: ${stepTime.time.toFixed(1)}ms\n`;
      });
      report += '\n';
    }
    
    // Estrutura final
    report += `📊 ESTRUTURA FINAL:\n`;
    report += `  • Total de nós: ${correctedFlowchart.nodes.length}\n`;
    report += `  • Total de edges: ${correctedFlowchart.edges.length}\n`;
    report += `  • Edges animadas: ${correctedFlowchart.edges.filter(e => e.animated).length}\n`;
    report += `  • Edges com labels: ${correctedFlowchart.edges.filter(e => (e as any).label).length}\n\n`;
    
    return report;
  }

  /**
   * Gera relatório de recomendações para melhorias futuras
   */
  static generateRecommendationsReport(
    fix: VerticalBifurcationFix,
    qualityAnalysis?: ReturnType<typeof import('../quality/qualityAnalyzers').QualityAnalyzers.validateCorrectionQuality>
  ): string {
    let report = '💡 RELATÓRIO DE RECOMENDAÇÕES\n\n';
    
    // Recomendações baseadas nos warnings
    if (fix.warnings.length > 0) {
      report += `⚠️ CORREÇÕES NECESSÁRIAS:\n`;
      fix.warnings.forEach((warning, index) => {
        report += `  ${index + 1}. ${warning}\n`;
        
        // Sugestões específicas baseadas no tipo de warning
        if (warning.includes('edges de saída')) {
          report += `     → Verificar conectividade do nó no schema original\n`;
        } else if (warning.includes('não encontrado')) {
          report += `     → Validar integridade dos IDs no fluxograma\n`;
        } else if (warning.includes('sobrepostas')) {
          report += `     → Aplicar offsets adicionais ou ajustes manuais\n`;
        }
      });
      report += '\n';
    }
    
    // Recomendações baseadas na análise de qualidade
    if (qualityAnalysis) {
      if (qualityAnalysis.issues.length > 0) {
        report += `🔍 PROBLEMAS IDENTIFICADOS:\n`;
        qualityAnalysis.issues.forEach((issue, index) => {
          report += `  ${index + 1}. ${issue}\n`;
        });
        report += '\n';
      }
      
      if (qualityAnalysis.improvements.length > 0) {
        report += `✨ MELHORIAS APLICADAS:\n`;
        qualityAnalysis.improvements.forEach((improvement, index) => {
          report += `  ${index + 1}. ${improvement}\n`;
        });
        report += '\n';
      }
    }
    
    // Recomendações gerais
    const stats = UtilityFunctions.calculateCorrectionStats(fix);
    
    report += `🎯 RECOMENDAÇÕES GERAIS:\n`;
    
    if (stats.avgOffsetDistance < 200) {
      report += `  • Considerar aumentar o offset padrão para melhor separação visual\n`;
    }
    
    if (stats.styleCorrections === 0) {
      report += `  • Aplicar estilos visuais distintos nas edges de bifurcação\n`;
    }
    
    if (fix.logs.length < 10) {
      report += `  • Aumentar o nível de detalhamento dos logs para debugging\n`;
    }
    
    report += `  • Testar com diferentes resoluções de tela\n`;
    report += `  • Validar acessibilidade para usuários com deficiência visual\n`;
    report += `  • Considerar feedback de usuários finais\n\n`;
    
    // Próximos passos
    report += `🚀 PRÓXIMOS PASSOS:\n`;
    report += `  1. Revisar warnings e aplicar correções recomendadas\n`;
    report += `  2. Executar testes de validação visual\n`;
    report += `  3. Coletar feedback de stakeholders\n`;
    report += `  4. Documentar ajustes específicos para casos similares\n`;
    report += `  5. Monitorar performance em produção\n`;
    
    return report;
  }
}