// ai-assistant/prompts/promptComponents/flowchart/positioningAlgorithms.ts
import type { PromptDirection } from '../types/promptTypes';
import { BasePromptConfig } from '../core/basePromptConfig';

/**
 * Classe responsável por gerar algoritmos de posicionamento para prompts de fluxograma
 * Contém a lógica de cálculo de posições e offsets
 */
export class PositioningAlgorithms {
  
  /**
   * Gera algoritmo principal de posicionamento
   */
  static generateMainAlgorithm(direction: PromptDirection): string {
    const config = BasePromptConfig.getFlowchartConfig(direction);
    
    return `🚨 ALGORITMO DE POSICIONAMENTO OBRIGATÓRIO:

${direction === 'vertical' ? this.generateVerticalAlgorithm() : this.generateHorizontalAlgorithm()}

🚨 ALGORITMO DE GERAÇÃO OBRIGATÓRIO:

\`\`\`javascript
// Pseudocódigo para geração
const baseX = ${config.basePosition.x};
const baseY = ${config.basePosition.y};
const verticalSpacing = ${config.spacing.vertical};
const horizontalSpacing = ${config.spacing.horizontal};
const offsetAmount = ${config.offsetAmount};

let nodeIndex = 0;
let nodes = [];
let edges = [];

schema.steps.forEach((step, stepIndex) => {
  let nodeX, nodeY;
  
  if (schema.direction === "horizontal") {
    nodeX = baseX + (stepIndex * horizontalSpacing);
    nodeY = baseY;
  } else {
    nodeX = baseX;
    nodeY = baseY + (stepIndex * verticalSpacing);
    
    // 🚨 APLICAR OFFSET PARA BIFURCAÇÕES VERTICAIS - OBRIGATÓRIO!
    if (isTargetOfDecisionBranch(step, schema)) {
      const branchIndex = getBranchIndex(step, schema);
      if (branchIndex === 0) {
        nodeX = baseX - offsetAmount; // ${config.basePosition.x - config.offsetAmount}px para esquerda
      } else {
        nodeX = baseX + offsetAmount; // ${config.basePosition.x + config.offsetAmount}px para direita  
      }
      console.log('🔧 OFFSET BIFURCAÇÃO APLICADO:', step.id, 'branchIndex:', branchIndex, 'X final:', nodeX);
    }
  }
  
  // Criar nó com posição calculada
  const node = createNode(step, nodeX, nodeY);
  nodes.push(node);
  
  // Criar edges baseadas em nextStep e branches
  if (step.nextStep) {
    const edge = createEdge(step.id, step.nextStep, schema.direction);
    edges.push(edge);
  }
  
  if (step.branches) {
    step.branches.forEach((branch, branchIndex) => {
      const edge = createDecisionEdge(
        step.id, 
        branch.nextStep, 
        schema.direction,
        branch.condition,
        branchIndex === 0 ? "${config.colors.positive}" : "${config.colors.negative}" // Verde/Vermelho
      );
      edges.push(edge);
    });
  }
});
\`\`\``;
  }

  /**
   * Gera algoritmo específico para fluxos verticais
   */
  static generateVerticalAlgorithm(): string {
    return `PARA FLUXOS VERTICAIS COM BIFURCAÇÕES:
1. Identificar steps do tipo "decision" no schema
2. Para cada decision, encontrar suas branches
3. Aplicar offsets horizontais nos nós alvo das branches:
   - Primeira branch: X = 200 - 300 = -100px (esquerda)
   - Segunda branch: X = 200 + 300 = 500px (direita)
4. Usar cores diferentes nas edges de bifurcação`;
  }

  /**
   * Gera algoritmo específico para fluxos horizontais
   */
  static generateHorizontalAlgorithm(): string {
    return `PARA FLUXOS HORIZONTAIS:
- Manter posicionamento sequencial normal: X = 200 + (index * 400)`;
  }

  /**
   * Gera funções auxiliares obrigatórias
   */
  static generateHelperFunctions(): string {
    return `🚨 FUNÇÕES AUXILIARES OBRIGATÓRIAS:

function isTargetOfDecisionBranch(step, schema) {
  return schema.steps.some(s => 
    s.type === "decision" && 
    s.branches && 
    s.branches.some(b => b.nextStep === step.id)
  );
}

function getBranchIndex(targetStep, schema) {
  for (const step of schema.steps) {
    if (step.type === "decision" && step.branches) {
      const index = step.branches.findIndex(b => b.nextStep === targetStep.id);
      if (index !== -1) return index;
    }
  }
  return 0;
}`;
  }

  /**
   * Gera seção de implementação obrigatória para verticais
   */
  static generateVerticalImplementation(): string {
    return `🎯 IMPLEMENTAÇÃO OBRIGATÓRIA PARA FLUXOS VERTICAIS:
1. Identificar decisões no schema
2. Para cada target de branch de decisão, aplicar offset horizontal
3. Primeira branch: X = baseX - 300
4. Segunda branch: X = baseX + 300  
5. Usar cores e estilos diferentes nas edges
6. Garantir que todas as bifurcações sejam visualmente separadas

IMPORTANTE: Para FLUXOS VERTICAIS, o sistema deve automaticamente detectar quando um step é alvo de uma branch de decisão e aplicar o offset horizontal correspondente. Use o algoritmo fornecido para calcular as posições corretas.

Gere TODOS os nós e conexões baseados no esquema fornecido. Para fluxos verticais, aplique os offsets de bifurcação automaticamente baseado na análise das decisões e branches do schema.`;
  }

  /**
   * Calcula configurações de spacing baseadas na direção
   */
  static calculateSpacing(direction: PromptDirection): { primary: number; secondary: number } {
    const config = BasePromptConfig.getFlowchartConfig(direction);
    
    if (direction === 'horizontal') {
      return {
        primary: config.spacing.horizontal,
        secondary: config.spacing.vertical
      };
    } else {
      return {
        primary: config.spacing.vertical,
        secondary: config.spacing.horizontal
      };
    }
  }

  /**
   * Gera configurações de handles baseadas na direção
   */
  static generateHandleConfig(direction: PromptDirection): string {
    const config = BasePromptConfig.getFlowchartConfig(direction);
    const handles = direction === 'horizontal' ? config.handles.horizontal : config.handles.vertical;
    
    return `sourceHandle="${handles.source}", targetHandle="${handles.target}"`;
  }
}