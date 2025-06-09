// services/ai/layout/layoutStrategy.ts - Estratégias de Layout Otimizadas

import { FlowAnalyzer } from '../flowAnalyzer';
import { OPTIMIZED_LAYOUT_CONFIG, calculateOptimalPositions } from './optimizedConfig';
import type { AINode, AIEdge } from '../types';

/**
 * Componente responsável pelas estratégias de layout otimizadas
 * Implementa diretrizes de espaçamento e posicionamento ideais
 */
export class LayoutStrategy {
  
  /**
   * Aplica estratégia de layout baseada no tipo de fluxo com otimizações
   */
  static applyLayoutStrategy(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>,
    flowType: 'linear' | 'branched' | 'complex'
  ): AINode[] {
    
    switch (flowType) {
      case 'linear':
        return this.applyOptimizedLinearLayout(nodes, levels);
      case 'branched':
        return this.applyOptimizedBranchedLayout(nodes, edges, levels);
      case 'complex':
        return this.applyOptimizedComplexLayout(nodes, edges, levels);
      default:
        return this.applyOptimizedLinearLayout(nodes, levels);
    }
  }
  
  /**
   * Layout linear otimizado (250px entre níveis, centralizado)
   */
  private static applyOptimizedLinearLayout(nodes: AINode[], levels: Map<string, number>): AINode[] {
    const { VERTICAL_LEVEL_SPACING } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const { CENTER_X, BASE_Y } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
    
    // Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel(nodes, levels);
    
    // Organizar verticalmente com espaçamento otimizado
    const organizedNodes = nodes.map(node => {
      const level = levels.get(node.id) || 0;
      const nodesAtLevel = nodesByLevel.get(level) || [];
      const indexAtLevel = nodesAtLevel.findIndex(n => n.id === node.id);
      
      // Centralizar nó único, distribuir múltiplos nós
      let xPosition = CENTER_X;
      if (nodesAtLevel.length > 1) {
        const spacing = OPTIMIZED_LAYOUT_CONFIG.SPACING.HORIZONTAL_DISTRIBUTION;
        const totalWidth = (nodesAtLevel.length - 1) * spacing;
        xPosition = CENTER_X - (totalWidth / 2) + (indexAtLevel * spacing);
      }
      
      return {
        ...node,
        position: {
          x: xPosition,
          y: BASE_Y + (level * VERTICAL_LEVEL_SPACING)
        },
        metadata: {
          ...node.metadata,
          level,
          order: level,
          layoutOptimized: true
        }
      };
    });
    
    console.log('📏 Layout linear otimizado aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Layout ramificado otimizado (300px para decisões, distribuição equilibrada)
   */
  private static applyOptimizedBranchedLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ): AINode[] {
    const { VERTICAL_LEVEL_SPACING, VERTICAL_DECISION_SPACING, HORIZONTAL_NODE_SPACING } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const { CENTER_X, BASE_Y, MULTI_NODE_X_POSITIONS } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
    
    // Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel(nodes, levels);
    
    // Analisar padrões de conectividade
    const connectionAnalysis = FlowAnalyzer.analyzeConnections(nodes, edges);
    
    // Organizar nós com espaçamento otimizado baseado em conectividade
    const organizedNodes = nodes.map(node => {
      const level = levels.get(node.id) || 0;
      const nodesAtLevel = nodesByLevel.get(level) || [];
      const indexAtLevel = nodesAtLevel.findIndex(n => n.id === node.id);
      const nodeAnalysis = connectionAnalysis.get(node.id) || { incoming: 0, outgoing: 0, centrality: 0 };
      
      // Calcular posição X usando posições predefinidas ou distribuição dinâmica
      let xPosition: number = CENTER_X;
      if (nodesAtLevel.length > 1) {
        if (nodesAtLevel.length <= MULTI_NODE_X_POSITIONS.length) {
          // Usar posições predefinidas (200, 400, 600)
          xPosition = MULTI_NODE_X_POSITIONS[indexAtLevel];
        } else {
          // Distribuição dinâmica para mais nós
          const spacing = HORIZONTAL_NODE_SPACING;
          const totalWidth = (nodesAtLevel.length - 1) * spacing;
          xPosition = CENTER_X - (totalWidth / 2) + (indexAtLevel * spacing);
        }
        
        // Ajustar posição baseado na centralidade (nós importantes mais ao centro)
        if (nodeAnalysis.centrality > 1.5) {
          xPosition += (CENTER_X - xPosition) * 0.2;
        }
      }
      
      // Calcular espaçamento vertical baseado no tipo de nó
      let verticalSpacing: number = VERTICAL_LEVEL_SPACING;
      if (node.metadata.category === 'decision') {
        verticalSpacing = VERTICAL_DECISION_SPACING; // 300px para decisões
      }
      
      return {
        ...node,
        position: {
          x: Math.round(xPosition),
          y: BASE_Y + (level * verticalSpacing)
        },
        metadata: {
          ...node.metadata,
          level,
          order: level * 100 + indexAtLevel,
          centrality: nodeAnalysis.centrality,
          layoutOptimized: true
        }
      };
    });
    
    console.log('🌳 Layout ramificado otimizado aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Layout complexo otimizado (matriz inteligente com posicionamento ótimo)
   */
  private static applyOptimizedComplexLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ): AINode[] {
    const { VERTICAL_LEVEL_SPACING, HORIZONTAL_DISTRIBUTION } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const { CENTER_X, BASE_Y } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
    
    // Detectar se há decisões para usar template apropriado
    const hasDecisions = nodes.some(n => n.metadata.category === 'decision');
    const optimalPositions = calculateOptimalPositions(nodes.length, hasDecisions);
    
    // Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel(nodes, levels);
    
    // Analisar conectividade complexa
    const connectionAnalysis = FlowAnalyzer.analyzeConnections(nodes, edges);
    
    // Otimizar agrupamento por importância
    const optimizedLevels = this.optimizeNodeGrouping(nodesByLevel, connectionAnalysis);
    
    // Aplicar posições usando templates otimizados
    const organizedNodes = nodes.map((node, index) => {
      const level = levels.get(node.id) || 0;
      const nodesAtLevel = optimizedLevels.get(level) || [];
      const indexAtLevel = nodesAtLevel.findIndex(n => n.id === node.id);
      
      // Usar posição otimizada se disponível, senão calcular dinamicamente
      let position;
      if (index < optimalPositions.length) {
        position = optimalPositions[index];
      } else {
        // Fallback para cálculo dinâmico
        const spacing = HORIZONTAL_DISTRIBUTION;
        const totalWidth = (nodesAtLevel.length - 1) * spacing;
        const xPos = CENTER_X - (totalWidth / 2) + (indexAtLevel * spacing);
        
        position = {
          x: xPos,
          y: BASE_Y + (level * VERTICAL_LEVEL_SPACING)
        };
      }
      
      return {
        ...node,
        position: {
          x: Math.round(position.x),
          y: Math.round(position.y)
        },
        metadata: {
          ...node.metadata,
          level,
          order: level * 1000 + indexAtLevel,
          layoutOptimized: true
        }
      };
    });
    
    console.log('🧩 Layout complexo otimizado aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Otimiza agrupamento de nós por importância (mantido da versão anterior)
   */
  private static optimizeNodeGrouping(
    nodesByLevel: Map<number, AINode[]>,
    connectionAnalysis: Map<string, any>
  ): Map<number, AINode[]> {
    const optimized = new Map<number, AINode[]>();
    
    nodesByLevel.forEach((nodes, level) => {
      // Ordenar por centralidade e conexões
      const sorted = nodes.sort((a, b) => {
        const aConnections = (connectionAnalysis.get(a.id)?.incoming || 0) + 
                           (connectionAnalysis.get(a.id)?.outgoing || 0);
        const bConnections = (connectionAnalysis.get(b.id)?.incoming || 0) + 
                           (connectionAnalysis.get(b.id)?.outgoing || 0);
        
        return bConnections - aConnections;
      });
      
      optimized.set(level, sorted);
    });
    
    return optimized;
  }
}