// ai-assistant/prompts/promptComponents/flowchart/bifurcationRules.ts
import type { PromptDirection } from '../types/promptTypes';
import { BasePromptConfig } from '../core/basePromptConfig';
import { ValidationRules } from '../core/validationRules';

/**
 * Classe responsável por gerar regras específicas de bifurcação para prompts
 * Contém configurações para edges simétricas e estilos visuais
 */
export class BifurcationRules {
  
  /**
   * Gera regras críticas para bifurcações simétricas
   */
  static generateSymmetricBifurcationRules(): string {
    return ValidationRules.formatRulesSection(
      ValidationRules.BIFURCATION_RULES,
      'REGRAS CRÍTICAS PARA BIFURCAÇÕES SIMÉTRICAS'
    );
  }

  /**
   * Gera configuração obrigatória para bifurcações verticais
   */
  static generateVerticalBifurcationConfig(direction: PromptDirection): string {
    const isHorizontal = direction === 'horizontal';
    const config = BasePromptConfig.getFlowchartConfig(direction);
    
    return `CONFIGURAÇÃO OBRIGATÓRIA PARA BIFURCAÇÕES ${direction.toUpperCase()}S:

EDGE POSITIVA (Primeira branch - ${direction === 'vertical' ? 'Esquerda' : 'Cima'}):
{
  "id": "edge-decision-${direction === 'vertical' ? 'left' : 'top'}",
  "source": "triangle-X",
  "target": "target-${direction === 'vertical' ? 'left' : 'top'}-node",
  "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
  "targetHandle": "${isHorizontal ? 'left' : 'top'}",
  "type": "smoothstep",
  "animated": true,
  "label": "Sim",
  "style": {"stroke": "${config.colors.positive}", "strokeWidth": 2, "strokeDasharray": "5,5"},
  "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "${config.colors.positive}"}
}

EDGE NEGATIVA (Segunda branch - ${direction === 'vertical' ? 'Direita' : 'Baixo'}):
{
  "id": "edge-decision-${direction === 'vertical' ? 'right' : 'bottom'}",
  "source": "triangle-X",
  "target": "target-${direction === 'vertical' ? 'right' : 'bottom'}-node",
  "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
  "targetHandle": "${isHorizontal ? 'left' : 'top'}",
  "type": "smoothstep",
  "animated": true,
  "label": "Não",
  "style": {"stroke": "${config.colors.negative}", "strokeWidth": 2},
  "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "${config.colors.negative}"}
}`;
  }

  /**
   * Gera configuração para edges normais (não-bifurcação)
   */
  static generateNormalEdgeConfig(direction: PromptDirection): string {
    const isHorizontal = direction === 'horizontal';
    
    return `// ✅ EDGES NORMAIS (NÃO-BIFURCAÇÃO)
{
  "id": "edge-1-2",
  "source": "ellipse-1",
  "target": "square-1",
  "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
  "targetHandle": "${isHorizontal ? 'left' : 'top'}",
  "type": "smoothstep",
  "animated": false,
  "style": {"stroke": "#374151", "strokeWidth": 2},
  "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#374151"}
}`;
  }

  /**
   * Gera estilos visuais para diferentes tipos de edges
   */
  static generateEdgeStyles(): {
    positive: object;
    negative: object;
    normal: object;
  } {
    const config = BasePromptConfig.getFlowchartConfig('vertical');
    
    return {
      positive: {
        stroke: config.colors.positive,
        strokeWidth: 2,
        strokeDasharray: "5,5"
      },
      negative: {
        stroke: config.colors.negative,
        strokeWidth: 2
      },
      normal: {
        stroke: "#374151",
        strokeWidth: 2
      }
    };
  }

  /**
   * Gera configurações de marker para edges
   */
  static generateMarkerConfigs(): {
    positive: object;
    negative: object;
    normal: object;
  } {
    const config = BasePromptConfig.getFlowchartConfig('vertical');
    
    return {
      positive: {
        type: "arrowclosed",
        width: 20,
        height: 20,
        color: config.colors.positive
      },
      negative: {
        type: "arrowclosed",
        width: 20,
        height: 20,
        color: config.colors.negative
      },
      normal: {
        type: "arrowclosed",
        width: 20,
        height: 20,
        color: "#374151"
      }
    };
  }

  /**
   * Gera labels padrão para bifurcações
   */
  static generateDefaultLabels(): {
    positive: string[];
    negative: string[];
  } {
    return {
      positive: ["Sim", "Aprovado", "Positivo", "Válido", "Procedente"],
      negative: ["Não", "Rejeitado", "Negativo", "Inválido", "Improcedente"]
    };
  }

  /**
   * Gera regras de diferenciação visual
   */
  static generateVisualDifferentiationRules(): string {
    return `🎨 REGRAS DE DIFERENCIAÇÃO VISUAL:

1. **Cores Obrigatórias:**
   - Positivo/Sim: ${BasePromptConfig.DEFAULT_COLORS.positive} (Verde)
   - Negativo/Não: ${BasePromptConfig.DEFAULT_COLORS.negative} (Vermelho)
   - Normal: #374151 (Cinza escuro)

2. **Estilos de Linha:**
   - Primeira branch: Tracejada (strokeDasharray: "5,5")
   - Segunda branch: Sólida
   - Edges normais: Sólida

3. **Animação:**
   - Bifurcações: SEMPRE animated: true
   - Edges normais: animated: false

4. **Espessura:**
   - Todas as edges: strokeWidth: 2

5. **Markers:**
   - Tipo: "arrowclosed"
   - Tamanho: 20x20px
   - Cor: Mesma cor da edge`;
  }

  /**
   * Gera validação específica para bifurcações
   */
  static generateBifurcationValidation(): string {
    return `🔍 VALIDAÇÃO ESPECÍFICA PARA BIFURCAÇÕES:

1. Verificar se nós triangulares têm pelo menos 2 edges de saída
2. Verificar se edges de bifurcação têm cores diferentes
3. Verificar se edges de bifurcação têm labels únicos
4. Verificar se todas as bifurcações são animadas
5. Verificar se markers têm cores correspondentes às edges
6. Para fluxos verticais: verificar se offsets foram aplicados
7. Para fluxos horizontais: verificar se separação vertical foi aplicada`;
  }

  /**
   * Calcula offset baseado na direção e índice da branch
   */
  static calculateBranchOffset(
    direction: PromptDirection,
    branchIndex: number,
    basePosition: { x: number; y: number }
  ): { x: number; y: number } {
    const config = BasePromptConfig.getFlowchartConfig(direction);
    
    if (direction === 'vertical') {
      // Offset horizontal para fluxos verticais
      const offsetX = branchIndex === 0 
        ? basePosition.x - config.offsetAmount 
        : basePosition.x + config.offsetAmount;
      
      return { x: offsetX, y: basePosition.y };
    } else {
      // Offset vertical para fluxos horizontais  
      const offsetY = branchIndex === 0
        ? basePosition.y - (config.offsetAmount / 2)
        : basePosition.y + (config.offsetAmount / 2);
      
      return { x: basePosition.x, y: offsetY };
    }
  }
}