// ai-assistant/prompts/flowPrompts.ts - ORQUESTRADOR REFATORADO
// Mantém compatibilidade 100% com o código existente

// Importações dos módulos refatorados
import { SchemaPromptGenerator } from './promptComponents/schema/schemaPromptGenerator';
import { FlowchartPromptGenerator } from './promptComponents/flowchart/flowchartPromptGenerator';

// Reexportação de tipos (mantendo compatibilidade)
export type { FlowSchema } from '../../services/types/flowTypes';
export type { PromptDirection, PromptGenerationOptions } from './promptComponents/types/promptTypes';

/**
 * Classe principal que orquestra todas as funcionalidades de geração de prompts
 * Mantém a mesma interface pública do arquivo original
 * ✅ COMPATIBILIDADE 100% COM CÓDIGO EXISTENTE
 */
export class FlowPrompts {
  
  /**
   * Gera prompt para criação de schema estruturado
   * ✅ MÉTODO ORIGINAL MANTIDO
   */
  static generateSchemaPrompt = SchemaPromptGenerator.generateSchemaPrompt;
  
  /**
   * Gera prompt para criação de fluxograma ReactFlow
   * ✅ MÉTODO ORIGINAL MANTIDO
   */
  static generateFlowchartPrompt = FlowchartPromptGenerator.generateFlowchartPrompt;

  // ===== MÉTODOS ADICIONAIS DISPONIBILIZADOS PELA REFATORAÇÃO =====
  
  /**
   * 🆕 Gera prompt de schema com opções customizadas
   */
  static generateSchemaPromptWithOptions = SchemaPromptGenerator.generateSchemaPromptWithOptions;
  
  /**
   * 🆕 Gera prompt de fluxograma com configurações avançadas
   */
  static generateFlowchartPromptWithConfig = FlowchartPromptGenerator.generateFlowchartPromptWithConfig;
  
  /**
   * 🆕 Valida configurações de prompt antes da geração
   */
  static validatePromptConfig = SchemaPromptGenerator.validatePromptConfig;
  
  /**
   * 🆕 Obtém configurações padrão para prompts
   */
  static getDefaultPromptConfig = FlowchartPromptGenerator.getDefaultPromptConfig;
  
  /**
   * 🆕 Gera prompt otimizado para tipos específicos de fluxograma
   */
  static generateOptimizedPrompt = SchemaPromptGenerator.generateOptimizedPrompt;
  
  /**
   * 🆕 Calcula complexidade estimada do prompt
   */
  static calculatePromptComplexity = FlowchartPromptGenerator.calculatePromptComplexity;
}