// ai-assistant/prompts/promptComponents/flowchart/flowchartPromptGenerator.ts
import type { FlowSchema } from '../../../../services/types/flowTypes';
import type { PromptDirection, FlowchartPromptConfig } from '../types/promptTypes';
import { BasePromptConfig } from '../core/basePromptConfig';
import { ValidationRules } from '../core/validationRules';
import { PositioningAlgorithms } from './positioningAlgorithms';
import { BifurcationRules } from './bifurcationRules';

/**
 * Classe responsável pela geração de prompts para fluxogramas ReactFlow
 * Mantém a funcionalidade original e adiciona novas capacidades
 */
export class FlowchartPromptGenerator {
  
  /**
   * ✅ MÉTODO ORIGINAL MANTIDO
   * Gera prompt para criação de fluxograma ReactFlow
   */
  static generateFlowchartPrompt(schema: FlowSchema): string {
    const isHorizontal = schema.direction === 'horizontal';
    const config = BasePromptConfig.getFlowchartConfig(schema.direction as PromptDirection);
    const handles = PositioningAlgorithms.generateHandleConfig(schema.direction as PromptDirection);
    const spacing = isHorizontal ? `${config.spacing.horizontal}px horizontal` : `${config.spacing.vertical}px vertical`;

    return `Você é um especialista em geração de fluxogramas ReactFlow. Transforme o esquema recebido em nós e conexões válidas.

${BasePromptConfig.COMMON_INSTRUCTIONS.jsonOnly}

REGRAS DE POSICIONAMENTO PARA ${schema.direction.toUpperCase()}:
- ${handles}
- Espaçamento: ${spacing}
- Posição inicial: x=${config.basePosition.x}, y=${config.basePosition.y}

${PositioningAlgorithms.generateMainAlgorithm(schema.direction as PromptDirection)}

${ValidationRules.formatRulesSection(ValidationRules.CONNECTIVITY_RULES, 'REGRAS CRÍTICAS DE CONECTIVIDADE')}

${FlowchartPromptGenerator.generateNodeConfigSection()}

${FlowchartPromptGenerator.generateColorsByTypeSection()}

${PositioningAlgorithms.generateHelperFunctions()}

${BifurcationRules.generateSymmetricBifurcationRules()}

${BifurcationRules.generateVerticalBifurcationConfig(schema.direction as PromptDirection)}

${FlowchartPromptGenerator.generateJsonStructureSection(schema.direction as PromptDirection)}

${FlowchartPromptGenerator.generateValidationSection()}

${schema.direction === 'vertical' ? PositioningAlgorithms.generateVerticalImplementation() : ''}`;
  }

  /**
   * 🆕 Gera prompt de fluxograma com configurações avançadas
   */
  static generateFlowchartPromptWithConfig(
    schema: FlowSchema,
    config: Partial<FlowchartPromptConfig> = {}
  ): string {
    const mergedConfig = {
      ...BasePromptConfig.getFlowchartConfig(schema.direction as PromptDirection),
      ...config
    };
    
    const basePrompt = this.generateFlowchartPrompt(schema);
    
    // Aplicar configurações customizadas
    let customPrompt = basePrompt;
    
    if (config.colors) {
      customPrompt += this.generateCustomColorsSection(config.colors);
    }
    
    if (config.spacing) {
      customPrompt += this.generateCustomSpacingSection(config.spacing);
    }
    
    return customPrompt;
  }

  /**
   * 🆕 Obtém configurações padrão para prompts
   */
  static getDefaultPromptConfig(direction: PromptDirection): FlowchartPromptConfig {
    return BasePromptConfig.getFlowchartConfig(direction);
  }

  /**
   * 🆕 Calcula complexidade estimada do prompt
   */
  static calculatePromptComplexity(schema: FlowSchema): {
    score: number;
    factors: {
      nodeCount: number;
      decisionCount: number;
      branchCount: number;
      maxDepth: number;
    };
    level: 'simple' | 'medium' | 'complex';
  } {
    const factors = {
      nodeCount: schema.steps.length,
      decisionCount: schema.steps.filter(s => s.type === 'decision').length,
      branchCount: schema.steps.reduce((sum, s) => sum + (s.branches?.length || 0), 0),
      maxDepth: this.calculateMaxDepth(schema)
    };
    
    // Calcular score baseado nos fatores
    let score = 0;
    score += factors.nodeCount * 2;
    score += factors.decisionCount * 5;
    score += factors.branchCount * 3;
    score += factors.maxDepth * 4;
    
    let level: 'simple' | 'medium' | 'complex';
    if (score < 30) level = 'simple';
    else if (score < 60) level = 'medium';
    else level = 'complex';
    
    return { score, factors, level };
  }

  /**
   * Gera seção de configurações padrão dos nós
   */
  static generateNodeConfigSection(): string {
    const config = BasePromptConfig.DEFAULT_NODE_CONFIG;
    
    return `CONFIGURAÇÕES PADRÃO DOS NÓS:
{
  "backgroundColor": "${config.backgroundColor}",
  "borderColor": "${config.borderColor}", 
  "textColor": "${config.textColor}",
  "fontSize": ${config.fontSize},
  "fontFamily": "${config.fontFamily}",
  "textAlign": "${config.textAlign}",
  "padding": ${config.padding},
  "borderWidth": ${config.borderWidth},
  "borderRadius": ${config.borderRadius},
  "hasShadow": ${config.hasShadow},
  "shadowOpacity": ${config.shadowOpacity},
  "nodeOpacity": ${config.nodeOpacity},
  "isInteractive": ${config.isInteractive},
  "actionType": "${config.actionType}"
}`;
  }

  /**
   * Gera seção de cores por tipo
   */
  static generateColorsByTypeSection(): string {
    const colors = BasePromptConfig.DEFAULT_COLORS;
    
    return `CORES POR TIPO:
- Início (ellipse): backgroundColor="${colors.start.bg}", textColor="${colors.start.text}", isBold=true
- Fim/Encerramento (ellipse): backgroundColor="${colors.end.bg}", textColor="${colors.end.text}", isBold=true  
- Decisão (triangle): backgroundColor="${colors.decision.bg}", textColor="${colors.decision.text}"
- Processo (square): backgroundColor="${colors.process.bg}", textColor="${colors.process.text}"`;
  }

  /**
   * Gera seção de estrutura JSON obrigatória
   */
  static generateJsonStructureSection(direction: PromptDirection): string {
    const config = BasePromptConfig.getFlowchartConfig(direction);
    const colors = BasePromptConfig.DEFAULT_COLORS;
    const nodeConfig = BasePromptConfig.DEFAULT_NODE_CONFIG;
    const isHorizontal = direction === 'horizontal';
    
    return `ESTRUTURA JSON OBRIGATÓRIA:
{
  "nodes": [
    {
      "id": "ellipse-1",
      "type": "custom",
      "position": {"x": ${config.basePosition.x}, "y": ${config.basePosition.y}},
      "data": {
        "label": "ellipse",
        "text": "Início",
        "backgroundColor": "${colors.start.bg}",
        "borderColor": "${colors.start.border}",
        "textColor": "${colors.start.text}",
        "fontSize": ${nodeConfig.fontSize},
        "fontFamily": "${nodeConfig.fontFamily}",
        "textAlign": "${nodeConfig.textAlign}",
        "padding": ${nodeConfig.padding},
        "borderWidth": ${nodeConfig.borderWidth},
        "borderRadius": ${nodeConfig.borderRadius},
        "hasShadow": ${nodeConfig.hasShadow},
        "shadowOpacity": ${nodeConfig.shadowOpacity},
        "nodeOpacity": ${nodeConfig.nodeOpacity},
        "isInteractive": ${nodeConfig.isInteractive},
        "actionType": "${nodeConfig.actionType}",
        "isBold": true
      }
    }
  ],
  "edges": [
    ${BifurcationRules.generateNormalEdgeConfig(direction)}
  ]
}`;
  }

  /**
   * Gera seção de validação obrigatória
   */
  static generateValidationSection(): string {
    return `🔍 VALIDAÇÃO OBRIGATÓRIA ANTES DE RESPONDER:
1. Verificar se todos os nós do schema foram criados
2. Verificar se todas as edges referenciam nós existentes
3. Verificar se nós triangulares têm pelo menos 2 edges de saída
4. Verificar se não há nós órfãos sem conexões
5. Para fluxos verticais: verificar se offsets foram aplicados automaticamente
6. Para fluxos verticais: verificar se edges de bifurcação são visualmente distintas
7. 🚨 CRÍTICO: Verificar se nós alvo de bifurcações têm posições X diferentes (diferença ≥ 400px)
8. 🚨 CRÍTICO: Verificar se console.log de offset aparece para cada bifurcação

${BifurcationRules.generateBifurcationValidation()}`;
  }

  /**
   * Gera seção de cores customizadas
   */
  private static generateCustomColorsSection(colors: Partial<FlowchartPromptConfig['colors']>): string {
    return `\n\n🎨 CORES CUSTOMIZADAS:
${Object.entries(colors).map(([type, color]) => 
  `- ${type}: ${color}`
).join('\n')}`;
  }

  /**
   * Gera seção de espaçamento customizado
   */
  private static generateCustomSpacingSection(spacing: Partial<FlowchartPromptConfig['spacing']>): string {
    return `\n\n📐 ESPAÇAMENTO CUSTOMIZADO:
${Object.entries(spacing).map(([direction, value]) => 
  `- ${direction}: ${value}px`
).join('\n')}`;
  }

  /**
   * Calcula a profundidade máxima do schema
   */
  private static calculateMaxDepth(schema: FlowSchema): number {
    const visited = new Set<string>();
    const depths = new Map<string, number>();
    
    // Encontrar o nó inicial
    const startNode = schema.steps.find(s => s.type === 'start');
    if (!startNode) return 0;
    
    // DFS para calcular profundidades
    const dfs = (stepId: string, currentDepth: number): number => {
      if (visited.has(stepId)) {
        return depths.get(stepId) || 0;
      }
      
      visited.add(stepId);
      depths.set(stepId, currentDepth);
      
      const step = schema.steps.find(s => s.id === stepId);
      if (!step) return currentDepth;
      
      let maxChildDepth = currentDepth;
      
      // Verificar nextStep
      if (step.nextStep) {
        maxChildDepth = Math.max(maxChildDepth, dfs(step.nextStep, currentDepth + 1));
      }
      
      // Verificar branches
      if (step.branches) {
        step.branches.forEach(branch => {
          maxChildDepth = Math.max(maxChildDepth, dfs(branch.nextStep, currentDepth + 1));
        });
      }
      
      return maxChildDepth;
    };
    
    return dfs(startNode.id, 0);
  }

  /**
   * Gera prompt otimizado baseado na complexidade
   */
  static generateOptimizedPromptByComplexity(
    schema: FlowSchema,
    targetComplexity: 'simple' | 'medium' | 'complex'
  ): string {
    const complexity = this.calculatePromptComplexity(schema);
    const basePrompt = this.generateFlowchartPrompt(schema);
    
    const optimizations = {
      simple: `\n\n🎯 OTIMIZAÇÃO PARA FLUXO SIMPLES:
- Priorize clareza sobre detalhamento visual
- Use cores contrastantes e simples
- Minimize animações desnecessárias
- Foque em legibilidade dos textos`,
      
      medium: `\n\n🎯 OTIMIZAÇÃO PARA FLUXO MÉDIO:
- Balance detalhamento visual com performance
- Use animações apenas em bifurcações
- Aplique cores diferenciadas para tipos de nós
- Mantenha espaçamento adequado`,
      
      complex: `\n\n🎯 OTIMIZAÇÃO PARA FLUXO COMPLEXO:
- Maximize diferenciação visual entre elementos
- Use todas as opções de estilo disponíveis
- Aplique animações estratégicas
- Considere agrupamento visual de seções relacionadas`
    };
    
    return basePrompt + optimizations[targetComplexity];
  }

  /**
   * Valida configuração de prompt antes da geração
   */
  static validateFlowchartConfig(config: FlowchartPromptConfig): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Validar direção
    if (!['horizontal', 'vertical'].includes(config.direction)) {
      errors.push(`Direção inválida: ${config.direction}`);
    }
    
    // Validar posição base
    if (config.basePosition.x < 0 || config.basePosition.y < 0) {
      warnings.push('Posição base negativa pode causar problemas de visualização');
    }
    
    // Validar espaçamento
    if (config.spacing.horizontal < 100) {
      warnings.push('Espaçamento horizontal muito pequeno pode causar sobreposição');
    }
    
    if (config.spacing.vertical < 100) {
      warnings.push('Espaçamento vertical muito pequeno pode causar sobreposição');
    }
    
    // Validar offset
    if (config.offsetAmount < 200) {
      warnings.push('Offset muito pequeno pode não separar adequadamente as bifurcações');
    }
    
    // Validar cores
    const requiredColors = ['start', 'end', 'process', 'decision', 'positive', 'negative'];
    const missingColors = requiredColors.filter(color => !config.colors[color as keyof typeof config.colors]);
    
    if (missingColors.length > 0) {
      errors.push(`Cores obrigatórias ausentes: ${missingColors.join(', ')}`);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}