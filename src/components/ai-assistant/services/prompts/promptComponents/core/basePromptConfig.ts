// ai-assistant/prompts/promptComponents/core/basePromptConfig.ts
import type { PromptDirection, FlowchartPromptConfig, SchemaPromptConfig } from '../types/promptTypes';

/**
 * Configurações base para geração de prompts
 * Centraliza todas as constantes e configurações padrão
 */
export class BasePromptConfig {
  
  /**
   * Formas disponíveis para nós do fluxograma
   */
  static readonly AVAILABLE_SHAPES = {
    ellipse: 'Para início/fim de processos',
    square: 'Para processos, ações, atividades', 
    triangle: 'Para decisões, bifurcações, condições (NUNCA use "diamond")',
    circle: 'Para conectores, referências',
    parallelogram: 'Para anotações, observações'
  };

  /**
   * Tipos de etapas disponíveis
   */
  static readonly STEP_TYPES = {
    start: 'Início do processo (sempre ellipse)',
    process: 'Ação ou atividade (square)',
    decision: 'Decisão/bifurcação (SEMPRE triangle)',
    subprocess: 'Subprocesso (square com cor diferente)',
    end: 'Fim do processo (sempre ellipse)'
  };

  /**
   * Cores padrão por tipo de nó
   */
  static readonly DEFAULT_COLORS = {
    start: { bg: '#10b981', border: '#059669', text: '#ffffff' },
    end: { bg: '#ef4444', border: '#dc2626', text: '#ffffff' },
    process: { bg: '#3b82f6', border: '#2563eb', text: '#ffffff' },
    decision: { bg: '#f59e0b', border: '#d97706', text: '#ffffff' },
    positive: '#059669',
    negative: '#dc2626'
  };

  /**
   * Configurações padrão dos nós
   */
  static readonly DEFAULT_NODE_CONFIG = {
    backgroundColor: '#ffffff',
    borderColor: '#9ca3af',
    textColor: '#000000',
    fontSize: 14,
    fontFamily: 'Inter',
    textAlign: 'center',
    padding: 24,
    borderWidth: 2,
    borderRadius: 8,
    hasShadow: true,
    shadowOpacity: 0.1,
    nodeOpacity: 1,
    isInteractive: false,
    actionType: 'none'
  };

  /**
   * Configurações de posicionamento
   */
  static readonly POSITIONING = {
    basePosition: { x: 200, y: 200 },
    spacing: {
      horizontal: 400,
      vertical: 250
    },
    offsetAmount: 300
  };

  /**
   * Configurações de handles para diferentes direções
   */
  static readonly HANDLES = {
    horizontal: { source: 'right', target: 'left' },
    vertical: { source: 'bottom', target: 'top' }
  };

  /**
   * Obtém configuração completa para schema
   */
  static getSchemaConfig(direction: PromptDirection): SchemaPromptConfig {
    return {
      direction,
      requireConnectivity: true,
      minSteps: 8,
      maxSteps: 15,
      requiredTypes: ['start', 'process', 'decision', 'end'],
      validationLevel: 'strict'
    };
  }

  /**
   * Obtém configuração completa para fluxograma
   */
  static getFlowchartConfig(direction: PromptDirection): FlowchartPromptConfig {
    return {
      direction,
      basePosition: this.POSITIONING.basePosition,
      spacing: this.POSITIONING.spacing,
      offsetAmount: this.POSITIONING.offsetAmount,
      handles: {
        horizontal: this.HANDLES.horizontal,
        vertical: this.HANDLES.vertical
      },
      colors: {
        start: this.DEFAULT_COLORS.start.bg,
        end: this.DEFAULT_COLORS.end.bg,
        process: this.DEFAULT_COLORS.process.bg,
        decision: this.DEFAULT_COLORS.decision.bg,
        positive: this.DEFAULT_COLORS.positive,
        negative: this.DEFAULT_COLORS.negative
      }
    };
  }

  /**
   * Instruções comuns para todos os prompts
   */
  static readonly COMMON_INSTRUCTIONS = {
    jsonOnly: 'IMPORTANTE: Responda EXCLUSIVAMENTE com um JSON válido. Não inclua texto explicativo antes ou depois do JSON. Comece diretamente com { e termine com }.',
    
    legalContext: 'Você é um especialista em análise de processos e fluxogramas jurídicos brasileiros.',
    
    detailedRequirement: 'Seja detalhado e específico em cada etapa do processo jurídico',
    
    complexityRequirement: 'CRIE FLUXOGRAMAS COMPLEXOS E DETALHADOS com pelo menos 8-15 etapas'
  };
}