// ai-assistant/utils/horizontalBifurcationValidator.ts
// ARQUIVO ORQUESTRADOR - Mantém compatibilidade total com o código existente

// Importações dos módulos refatorados
import { CoreHorizontalValidator } from './horizontalBifurcation/core/coreHorizontalValidator';
import { HorizontalValidationHelpers } from './horizontalBifurcation/helpers/horizontalValidationHelpers';
import { HorizontalReportGenerators } from './horizontalBifurcation/reports/horizontalReportGenerators';
import { HorizontalSchemaMappers } from './horizontalBifurcation/mappers/horizontalSchemaMappers';

// Reexportação de tipos (mantendo compatibilidade)
export type { HorizontalBifurcationFix } from './horizontalBifurcation/types/horizontalValidationTypes';

/**
 * Classe principal que orquestra todas as funcionalidades de validação horizontal
 * Mantém a mesma interface pública do arquivo original
 * ✅ COMPATIBILIDADE 100% COM CÓDIGO EXISTENTE
 */
export class HorizontalBifurcationValidator {
  
  /**
   * Corrige especificamente bifurcações em fluxos horizontais
   * Aplica offsets VERTICAIS (Y) para separar as conexões
   */
  static fixHorizontalBifurcations = CoreHorizontalValidator.fixHorizontalBifurcations;
  
  /**
   * Verifica se um fluxograma horizontal precisa de correção de bifurcações
   */
  static needsHorizontalBifurcationFix = HorizontalValidationHelpers.needsHorizontalBifurcationFix;
  
  /**
   * Gera relatório detalhado das correções aplicadas
   */
  static generateCorrectionReport = HorizontalReportGenerators.generateCorrectionReport;
  
  /**
   * Gera relatório de análise comparativa antes/depois para horizontais
   */
  static generateComparisonReport = HorizontalReportGenerators.generateComparisonReport;

  // ===== MÉTODOS PRIVADOS ORIGINAIS AGORA DISPONIBILIZADOS PUBLICAMENTE =====
  
  /**
   * 🆕 Detecta edges sobrepostas em fluxos horizontais (agora público)
   */
  static detectHorizontalOverlappingEdges = HorizontalValidationHelpers.detectHorizontalOverlappingEdges;
  
  /**
   * 🆕 Mapeia decisões do schema (agora público)
   */
  static mapSchemaDecisions = HorizontalSchemaMappers.mapSchemaDecisions;
  
  /**
   * 🆕 Encontra decisão correspondente no schema (agora público)
   */
  static findCorrespondingDecision = HorizontalSchemaMappers.findCorrespondingDecision;
  
  /**
   * 🆕 Obtém label da branch (agora público)
   */
  static getBranchLabel = HorizontalSchemaMappers.getBranchLabel;

  // ===== MÉTODOS ADICIONAIS DISPONIBILIZADOS PELA REFATORAÇÃO =====
  
  /**
   * 🆕 Encontra nós triangulares em fluxogramas horizontais
   */
  static findHorizontalTriangleNodes = HorizontalValidationHelpers.findHorizontalTriangleNodes;
  
  /**
   * 🆕 Verifica se nós estão verticalmente próximos
   */
  static areNodesVerticallyClose = HorizontalValidationHelpers.areNodesVerticallyClose;
  
  /**
   * 🆕 Calcula separação vertical entre nós
   */
  static calculateVerticalSeparation = HorizontalValidationHelpers.calculateVerticalSeparation;
  
  /**
   * 🆕 Calcula extensão vertical do fluxograma
   */
  static calculateVerticalRange = HorizontalValidationHelpers.calculateVerticalRange;
  
  /**
   * 🆕 Valida separação adequada de bifurcações
   */
  static validateBifurcationSeparation = HorizontalValidationHelpers.validateBifurcationSeparation;
  
  /**
   * 🆕 Gera relatório executivo horizontal
   */
  static generateHorizontalExecutiveSummary = HorizontalReportGenerators.generateHorizontalExecutiveSummary;
  
  /**
   * 🆕 Gera relatório técnico horizontal
   */
  static generateHorizontalTechnicalReport = HorizontalReportGenerators.generateHorizontalTechnicalReport;
  
  /**
   * 🆕 Gera análise de performance
   */
  static generatePerformanceAnalysis = HorizontalReportGenerators.generatePerformanceAnalysis;
  
  /**
   * 🆕 Extrai todas as decisões do schema
   */
  static extractDecisions = HorizontalSchemaMappers.extractDecisions;
  
  /**
   * 🆕 Mapeia targets de branches
   */
  static mapBranchTargets = HorizontalSchemaMappers.mapBranchTargets;
  
  /**
   * 🆕 Verifica se step é target de decisão
   */
  static isTargetOfDecisionBranch = HorizontalSchemaMappers.isTargetOfDecisionBranch;
  
  /**
   * 🆕 Analisa complexidade das decisões
   */
  static analyzeDecisionComplexity = HorizontalSchemaMappers.analyzeDecisionComplexity;
  
  /**
   * 🆕 Valida consistência das decisões
   */
  static validateDecisionConsistency = HorizontalSchemaMappers.validateDecisionConsistency;
}