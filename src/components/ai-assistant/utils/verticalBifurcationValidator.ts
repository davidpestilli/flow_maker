// ai-assistant/utils/verticalBifurcationValidator.ts
// ARQUIVO ORQUESTRADOR - Mantém compatibilidade total com o código existente

// Importações dos módulos refatorados
import { CoreVerticalValidator } from './verticalBifurcation/core/coreVerticalValidator';
import { ValidationHelpers } from './verticalBifurcation/helpers/validationHelpers';
import { ReportGenerators } from './verticalBifurcation/reports/reportGenerators';
import { QualityAnalyzers } from './verticalBifurcation/quality/qualityAnalyzers';
import { UtilityFunctions } from './verticalBifurcation/utils/utilityFunctions';

// Reexportação de tipos (mantendo compatibilidade)
export type { VerticalBifurcationFix } from './verticalBifurcation/types/validationTypes';

/**
 * Classe principal que orquestra todas as funcionalidades de validação vertical
 * Mantém a mesma interface pública do arquivo original
 * ✅ COMPATIBILIDADE 100% COM CÓDIGO EXISTENTE
 */
export class VerticalBifurcationValidator {
  
  /**
   * Corrige especificamente bifurcações em fluxos verticais
   */
  static fixVerticalBifurcations = CoreVerticalValidator.fixVerticalBifurcations;
  
  /**
   * Aplica correções em lote para fluxogramas já gerados
   */
  static applyBatchCorrection = CoreVerticalValidator.applyBatchCorrection;
  
  /**
   * Aplica correções manuais para casos específicos
   */
  static applyManualCorrection = UtilityFunctions.applyManualCorrection;
  
  /**
   * Verifica se um fluxograma precisa de correção de bifurcações verticais
   */
  static needsVerticalBifurcationFix = ValidationHelpers.needsVerticalBifurcationFix;
  
  /**
   * Gera relatório detalhado das correções aplicadas
   */
  static generateCorrectionReport = ReportGenerators.generateCorrectionReport;
  
  /**
   * Calcula estatísticas das correções aplicadas
   */
  static calculateCorrectionStats = UtilityFunctions.calculateCorrectionStats;
  
  /**
   * Valida a qualidade das correções aplicadas
   */
  static validateCorrectionQuality = QualityAnalyzers.validateCorrectionQuality;
  
  /**
   * Gera relatório de análise comparativa antes/depois
   */
  static generateComparisonReport = ReportGenerators.generateComparisonReport;

  // ===== MÉTODOS ADICIONAIS DISPONIBILIZADOS PELA REFATORAÇÃO =====
  
  /**
   * 🆕 Detecta edges sobrepostas (agora disponível publicamente)
   */
  static detectOverlappingEdges = ValidationHelpers.detectOverlappingEdges;
  
  /**
   * 🆕 Encontra nós triangulares no fluxograma
   */
  static findTriangleNodes = ValidationHelpers.findTriangleNodes;
  
  /**
   * 🆕 Gera relatório executivo resumido
   */
  static generateExecutiveSummary = ReportGenerators.generateExecutiveSummary;
  
  /**
   * 🆕 Gera relatório técnico detalhado
   */
  static generateTechnicalReport = ReportGenerators.generateTechnicalReport;
  
  /**
   * 🆕 Gera relatório de recomendações
   */
  static generateRecommendationsReport = ReportGenerators.generateRecommendationsReport;
  
  /**
   * 🆕 Analisa consistência visual
   */
  static analyzeVisualConsistency = QualityAnalyzers.analyzeVisualConsistency;
  
  /**
   * 🆕 Verifica acessibilidade do fluxograma
   */
  static checkAccessibility = QualityAnalyzers.checkAccessibility;
  
  /**
   * 🆕 Calcula métricas de performance
   */
  static calculatePerformanceMetrics = QualityAnalyzers.calculatePerformanceMetrics;
}