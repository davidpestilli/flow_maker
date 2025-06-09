// services/ai/layoutEngine.ts - Orquestrador de Layout Refatorado

import { FlowAnalyzer } from './flowAnalyzer';
import { PositionOptimizer } from './layout/positionOptimizer';
import { LayoutStrategy } from './layout/layoutStrategy';
import { LayoutValidator } from './layout/layoutValidator';
import { LayoutMetrics } from './layout/layoutMetrics';
import type { AINode, AIEdge, FlowLayoutResult } from './types';

/**
 * Motor de layout automático para fluxogramas - Orquestrador Principal
 * Coordena componentes especializados para organização de layout
 * Aplica diretrizes de layout otimizado para máxima legibilidade
 */
export class LayoutEngine {
  
  /**
   * Organiza nós automaticamente baseado na estrutura do fluxo
   * Método principal que orquestra todos os componentes
   */
  static organizeFlowLayout(nodes: AINode[], edges: AIEdge[]): FlowLayoutResult {
    console.log('🔄 Iniciando organização automática do layout...');
    
    // 1. Detectar tipo de fluxo usando FlowAnalyzer
    const flowType = FlowAnalyzer.detectFlowType(nodes, edges);
    console.log('📊 Tipo de fluxo detectado:', flowType);
    
    // 2. Criar grafo de dependências
    const graph = FlowAnalyzer.buildDependencyGraph(nodes, edges);
    
    // 3. Calcular níveis hierárquicos
    const levelsMap = FlowAnalyzer.calculateNodeLevels(graph);
    
    // 4. Aplicar estratégia de layout usando componente especializado
    const organizedNodes = LayoutStrategy.applyLayoutStrategy(nodes, edges, levelsMap, flowType);
    
    // 5. Calcular métricas usando componente dedicado
    const metrics = LayoutMetrics.calculateLayoutMetrics(organizedNodes, edges, levelsMap);
    
    console.log('✅ Layout organizado com sucesso!');
    return {
      nodes: organizedNodes,
      layoutType: flowType,
      metrics
    };
  }
  
  /**
   * Otimiza posições para evitar sobreposições
   * Delega para componente especializado
   */
  static optimizePositions(nodes: AINode[], edges?: AIEdge[]): AINode[] {
    console.log('🔧 Iniciando otimização de posições...');
    return PositionOptimizer.optimizePositions(nodes, edges || []);
  }
  
  /**
   * Valida layout gerado
   * Delega para componente especializado
   */
  static validateLayout(nodes: AINode[]): {
    isValid: boolean;
    issues: string[];
  } {
    return LayoutValidator.validateLayout(nodes);
  }
  
  /**
   * Aplica layout hierárquico otimizado (método para compatibilidade com spaceIntegrations)
   * @deprecated Use organizeFlowLayout() que é mais completo
   */
  static applyHierarchicalLayout(nodes: AINode[], edges: AIEdge[]): AINode[] {
    console.log('🔄 Aplicando layout hierárquico (compatibilidade)...');
    const layoutResult = this.organizeFlowLayout(nodes, edges);
    return this.optimizePositions(layoutResult.nodes, edges);
  }

  /**
   * Calcula distância entre duas posições
   * Método utilitário mantido para compatibilidade
   */
  static calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    return Math.sqrt(
      Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
    );
  }
}