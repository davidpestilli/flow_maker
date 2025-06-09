// services/ai/layout/layoutStrategy.ts - Estratégias de Layout

import { FlowAnalyzer } from '../flowAnalyzer';
import type { AINode, AIEdge } from '../types';
import { AI_CONFIG } from '../types';

/**
 * Componente responsável pelas estratégias de layout
 */
export class LayoutStrategy {
  
  /**
   * Aplica estratégia de layout baseada no tipo de fluxo
   */
  static applyLayoutStrategy(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>,
    flowType: 'linear' | 'branched' | 'complex'
  ): AINode[] {
    
    switch (flowType) {
      case 'linear':
        return this.applyLinearLayout(nodes, levels);
      case 'branched':
        return this.applyBranchedLayout(nodes, edges, levels);
      case 'complex':
        return this.applyComplexLayout(nodes, edges, levels);
      default:
        return this.applyLinearLayout(nodes, levels);
    }
  }
  
  /**
   * Layout linear (sequencial)
   */
  private static applyLinearLayout(nodes: AINode[], levels: Map<string, number>): AINode[] {
    const { VERTICAL_SPACING, BASE_X, BASE_Y } = AI_CONFIG.LAYOUT;
    
    // Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel(nodes, levels);
    
    // Organizar verticalmente
    const organizedNodes = nodes.map(node => {
      const level = levels.get(node.id) || 0;
      const nodesAtLevel = nodesByLevel.get(level) || [];
      const indexAtLevel = nodesAtLevel.findIndex(n => n.id === node.id);
      
      return {
        ...node,
        position: {
          x: BASE_X + (indexAtLevel * 50), // Pequeno offset se múltiplos nós no mesmo nível
          y: BASE_Y + (level * VERTICAL_SPACING)
        },
        metadata: {
          ...node.metadata,
          level,
          order: level
        }
      };
    });
    
    console.log('📏 Layout linear aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Layout com ramificações
   */
  private static applyBranchedLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ): AINode[] {
    const { VERTICAL_SPACING, HORIZONTAL_SPACING, BASE_X, BASE_Y } = AI_CONFIG.LAYOUT;
    
    // 1. Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel(nodes, levels);
    
    // 2. Analisar padrões de conectividade
    const connectionAnalysis = FlowAnalyzer.analyzeConnections(nodes, edges);
    
    // 3. Organizar nós com espaçamento horizontal inteligente baseado em conectividade
    const organizedNodes = nodes.map(node => {
      const level = levels.get(node.id) || 0;
      const nodesAtLevel = nodesByLevel.get(level) || [];
      const totalAtLevel = nodesAtLevel.length;
      const indexAtLevel = nodesAtLevel.findIndex(n => n.id === node.id);
      
      // Usar análise de conectividade para posicionamento
      const nodeAnalysis = connectionAnalysis.get(node.id) || { incoming: 0, outgoing: 0, centrality: 0 };
      
      // Calcular posição horizontal centralizada com peso de conectividade
      const totalWidth = (totalAtLevel - 1) * HORIZONTAL_SPACING;
      const startX = BASE_X - (totalWidth / 2);
      let posX = startX + (indexAtLevel * HORIZONTAL_SPACING);
      
      // Ajustar posição baseado na centralidade
      if (nodeAnalysis.centrality > 1.5) {
        posX += (BASE_X - posX) * 0.2; // Puxar nós mais conectados para o centro
      }
      
      return {
        ...node,
        position: {
          x: posX,
          y: BASE_Y + (level * VERTICAL_SPACING)
        },
        metadata: {
          ...node.metadata,
          level,
          order: level * 100 + indexAtLevel,
          centrality: nodeAnalysis.centrality
        }
      };
    });
    
    console.log('🌳 Layout ramificado aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Layout complexo com algoritmo de força
   */
  private static applyComplexLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ): AINode[] {
    const { VERTICAL_SPACING, HORIZONTAL_SPACING, BASE_X, BASE_Y } = AI_CONFIG.LAYOUT;
    
    // 1. Análise avançada de conectividade
    const connectionAnalysis = FlowAnalyzer.analyzeConnections(nodes, edges);
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel(nodes, levels);
    
    // 2. Otimizar agrupamento por importância
    const optimizedLevels = this.optimizeNodeGrouping(nodesByLevel, connectionAnalysis);
    
    // 3. Criar matriz de posicionamento
    const positionMatrix = this.createPositionMatrix(optimizedLevels, connectionAnalysis);
    
    // 4. Aplicar posições baseadas na matriz
    const organizedNodes = nodes.map(node => {
      const matrixPos = positionMatrix.get(node.id) || { row: 0, col: 0 };
      const level = levels.get(node.id) || 0;
      
      return {
        ...node,
        position: {
          x: BASE_X + (matrixPos.col * HORIZONTAL_SPACING) - ((optimizedLevels.get(level)?.length || 1) * HORIZONTAL_SPACING / 2),
          y: BASE_Y + (matrixPos.row * VERTICAL_SPACING)
        },
        metadata: {
          ...node.metadata,
          level,
          order: matrixPos.row * 1000 + matrixPos.col
        }
      };
    });
    
    console.log('🧩 Layout complexo aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Otimiza agrupamento de nós por importância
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
  
  /**
   * Cria matriz de posicionamento para layouts complexos
   */
  private static createPositionMatrix(
    nodesByLevel: Map<number, AINode[]>,
    connectionAnalysis: Map<string, any>
  ): Map<string, { row: number; col: number }> {
    const matrix = new Map<string, { row: number; col: number }>();
    
    nodesByLevel.forEach((nodes, level) => {
      const sortedNodes = nodes.sort((a, b) => {
        const aAnalysis = connectionAnalysis.get(a.id) || { incoming: 0, outgoing: 0, centrality: 0 };
        const bAnalysis = connectionAnalysis.get(b.id) || { incoming: 0, outgoing: 0, centrality: 0 };
        return bAnalysis.centrality - aAnalysis.centrality;
      });
      
      sortedNodes.forEach((node, index) => {
        matrix.set(node.id, {
          row: level,
          col: index
        });
      });
    });
    
    return matrix;
  }
}