// services/ai/layout/positionOptimizer.ts - Otimizador de Posições Baseado em Diretrizes

import { OPTIMIZED_LAYOUT_CONFIG, validateOptimalPositioning } from './optimizedConfig';
import type { AINode, AIEdge } from '../types';
import { NODE_CATEGORIES } from '../types';

/**
 * Componente especializado na otimização de posições dos nós
 * Implementa diretrizes de espaçamento mínimo de 200px e ótimo de 250-300px
 */
export class PositionOptimizer {
  
  /**
   * Otimiza posições seguindo diretrizes de layout otimizado
   */
  static optimizePositions(nodes: AINode[], edges: AIEdge[]): AINode[] {
    console.log('🔧 Iniciando otimização com diretrizes otimizadas...');
    
    let optimizedNodes = [...nodes];
    
    // 1. Aplicar espaçamento mínimo de 200px
    optimizedNodes = this.enforceMinimumSpacing(optimizedNodes, edges);
    
    // 2. Aplicar espaçamento recomendado de 250px
    optimizedNodes = this.applyRecommendedSpacing(optimizedNodes, edges);
    
    // 3. Centralizar fluxo no canvas
    optimizedNodes = this.centerFlowOnCanvas(optimizedNodes);
    
    // 4. Alinhar nós do mesmo nível horizontalmente
    optimizedNodes = this.alignNodesHorizontally(optimizedNodes);
    
    // 5. Validar posicionamento otimizado
    const validation = validateOptimalPositioning(
      optimizedNodes.map(n => ({ x: n.position.x, y: n.position.y }))
    );
    
    if (!validation.isOptimal) {
      console.warn('⚠️ Layout não está otimizado:', validation.issues);
      console.log(`📊 Pontuação de otimização: ${validation.score}/100`);
    } else {
      console.log('✅ Layout totalmente otimizado!');
    }
    
    return optimizedNodes;
  }
  
  /**
   * Força espaçamento mínimo de 200px entre todos os nós
   */
  private static enforceMinimumSpacing(nodes: AINode[], edges: AIEdge[]): AINode[] {
    const { MINIMUM_DISTANCE } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const MAX_ITERATIONS = 10;
    let currentNodes = [...nodes];
    
    // Analisar conectividade para ajustar prioridades de espaçamento
    const connectivityMap = this.buildConnectivityMap(edges);
    
    for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
      let hasViolations = false;
      
      for (let i = 0; i < currentNodes.length; i++) {
        for (let j = i + 1; j < currentNodes.length; j++) {
          const nodeA = currentNodes[i];
          const nodeB = currentNodes[j];
          const distance = this.calculateDistance(nodeA.position, nodeB.position);
          
          if (distance < MINIMUM_DISTANCE) {
            hasViolations = true;
            
            // Usar configuração do tipo de nó para ajustar espaçamento
            const categoryA = nodeA.metadata.category;
            const categoryB = nodeB.metadata.category;
            const nodeConfigA = OPTIMIZED_LAYOUT_CONFIG.NODE_TYPE_CONFIG[categoryA];
            const nodeConfigB = OPTIMIZED_LAYOUT_CONFIG.NODE_TYPE_CONFIG[categoryB];
            
            // Aplicar espaçamento baseado na importância dos nós e conectividade
            const connectivityA = connectivityMap.get(nodeA.id) || 0;
            const connectivityB = connectivityMap.get(nodeB.id) || 0;
            
            // Calcular vetor de repulsão
            const dx = nodeB.position.x - nodeA.position.x;
            const dy = nodeB.position.y - nodeA.position.y;
            const currentDist = Math.sqrt(dx * dx + dy * dy);
            
            if (currentDist > 0) {
              // Ajustar distância alvo baseada na configuração dos tipos de nó
              const spacingA = nodeConfigA.spacing || 1.0;
              const spacingB = nodeConfigB.spacing || 1.0;
              const maxSpacing = Math.max(spacingA, spacingB);
              
              // Considerar espaçamento vertical específico do tipo de nó
              const verticalSpacingA = nodeConfigA.verticalSpacing || MINIMUM_DISTANCE;
              const verticalSpacingB = nodeConfigB.verticalSpacing || MINIMUM_DISTANCE;
              const maxVerticalSpacing = Math.max(verticalSpacingA, verticalSpacingB);
              
              // Calcular distância alvo considerando tipo de nó e conectividade
              const baseDistance = MINIMUM_DISTANCE * maxSpacing;
              const connectivityFactor = Math.max(connectivityA, connectivityB) * 10;
              const verticalFactor = Math.abs(dy) > Math.abs(dx) ? maxVerticalSpacing * 0.1 : 0;
              
              const targetDistance = baseDistance + connectivityFactor + verticalFactor;
              
              const scale = (targetDistance - currentDist) / (2 * currentDist);
              
              // Mover nós para longe um do outro com peso baseado no tipo
              const weightA = spacingA / (spacingA + spacingB);
              const weightB = spacingB / (spacingA + spacingB);
              
              currentNodes[i] = {
                ...currentNodes[i],
                position: {
                  x: nodeA.position.x - dx * scale * weightB,
                  y: nodeA.position.y - dy * scale * weightB
                }
              };
              
              currentNodes[j] = {
                ...currentNodes[j],
                position: {
                  x: nodeB.position.x + dx * scale * weightA,
                  y: nodeB.position.y + dy * scale * weightA
                }
              };
            }
          }
        }
      }
      
      if (!hasViolations) {
        console.log(`✅ Espaçamento mínimo aplicado em ${iteration + 1} iterações`);
        break;
      }
    }
    
    return currentNodes;
  }
  
  /**
   * Constrói mapa de conectividade baseado nas edges
   */
  private static buildConnectivityMap(edges: AIEdge[]): Map<string, number> {
    const connectivityMap = new Map<string, number>();
    
    edges.forEach(edge => {
      // Incrementar conectividade para nó de origem
      const fromCount = connectivityMap.get(edge.from) || 0;
      connectivityMap.set(edge.from, fromCount + 1);
      
      // Incrementar conectividade para nó de destino
      const toCount = connectivityMap.get(edge.to) || 0;
      connectivityMap.set(edge.to, toCount + 1);
    });
    
    return connectivityMap;
  }
  
  /**
   * Aplica espaçamento recomendado de 250px baseado em conectividade
   */
  private static applyRecommendedSpacing(nodes: AINode[], edges: AIEdge[]): AINode[] {
    const { RECOMMENDED_DISTANCE } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    
    return nodes.map(node => {
      const category = node.metadata.category;
      const baseSpacing = NODE_CATEGORIES[category]?.spacing || 1.0;
      
      // Calcular conectividade para ajustar espaçamento
      const nodeConnections = this.countNodeConnections(node.id, edges);
      const connectivityMultiplier = Math.max(1, 1 + (nodeConnections * 0.1));
      
      // Aplicar espaçamento baseado no tipo e conectividade
      const adjustedSpacing = RECOMMENDED_DISTANCE * baseSpacing * connectivityMultiplier;
      
      // Verificar se precisa ajustar posição
      const nearbyNodes = this.findNearbyNodes(node, nodes, adjustedSpacing);
      
      if (nearbyNodes.length > 0) {
        return this.adjustPositionForOptimalSpacing(node, nearbyNodes, adjustedSpacing);
      }
      
      return node;
    });
  }
  
  /**
   * Centraliza o fluxo no canvas (X: 400 como referência)
   */
  private static centerFlowOnCanvas(nodes: AINode[]): AINode[] {
    const { CENTER_X } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
    
    // Calcular centro atual
    const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
    const offsetX = CENTER_X - avgX;
    
    // Aplicar offset para centralizar
    return nodes.map(node => ({
      ...node,
      position: {
        x: Math.round(node.position.x + offsetX),
        y: node.position.y
      }
    }));
  }
  
  /**
   * Alinha nós do mesmo nível horizontalmente (mesma coordenada Y)
   */
  private static alignNodesHorizontally(nodes: AINode[]): AINode[] {
    const { VERTICAL_LEVEL_SPACING } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const LEVEL_TOLERANCE = VERTICAL_LEVEL_SPACING * 0.15; // 15% de tolerância
    
    // Agrupar nós por nível aproximado
    const levelGroups = this.groupNodesByApproximateLevel(nodes, LEVEL_TOLERANCE);
    
    // Alinhar cada grupo horizontalmente
    return nodes.map(node => {
      const group = levelGroups.find(g => g.includes(node));
      if (group && group.length > 1) {
        // Calcular Y médio do grupo
        const avgY = group.reduce((sum, n) => sum + n.position.y, 0) / group.length;
        
        return {
          ...node,
          position: {
            x: node.position.x,
            y: Math.round(avgY)
          }
        };
      }
      
      return node;
    });
  }
  
  /**
   * Ajusta posição para espaçamento ótimo
   */
  private static adjustPositionForOptimalSpacing(
    node: AINode, 
    conflictingNodes: AINode[], 
    optimalDistance: number
  ): AINode {
    // Calcular vetor de repulsão médio
    const repulsionVector = this.calculateRepulsionVector(node, conflictingNodes);
    
    // Aplicar movimento proporcional à violação de espaçamento
    const movementFactor = optimalDistance * 0.3; // 30% da distância ótima
    
    const newPosition = {
      x: Math.round(node.position.x + repulsionVector.x * movementFactor),
      y: Math.round(node.position.y + repulsionVector.y * movementFactor)
    };
    
    return {
      ...node,
      position: newPosition
    };
  }
  
  /**
   * Encontra nós próximos dentro de uma distância específica
   */
  private static findNearbyNodes(targetNode: AINode, allNodes: AINode[], maxDistance: number): AINode[] {
    return allNodes.filter(node => {
      if (node.id === targetNode.id) return false;
      
      const distance = this.calculateDistance(targetNode.position, node.position);
      return distance < maxDistance;
    });
  }
  
  /**
   * Calcula vetor de repulsão entre nó e conflitos
   */
  private static calculateRepulsionVector(
    node: AINode, 
    conflictingNodes: AINode[]
  ): { x: number; y: number } {
    let totalX = 0;
    let totalY = 0;
    
    conflictingNodes.forEach(conflict => {
      const dx = node.position.x - conflict.position.x;
      const dy = node.position.y - conflict.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0) {
        // Normalizar e inverter direção
        totalX += dx / distance;
        totalY += dy / distance;
      } else {
        // Se posições são idênticas, empurrar em direção aleatória mas consistente
        totalX += (node.id > conflict.id) ? 1 : -1;
        totalY += Math.sin(node.id.length) * 0.5; // Componente Y pseudo-aleatória
      }
    });
    
    // Normalizar vetor resultante
    const magnitude = Math.sqrt(totalX * totalX + totalY * totalY);
    if (magnitude > 0) {
      return {
        x: totalX / magnitude,
        y: totalY / magnitude
      };
    }
    
    return { x: 0, y: 1 }; // Padrão: mover para baixo
  }
  
  /**
   * Agrupa nós por nível aproximado
   */
  private static groupNodesByApproximateLevel(nodes: AINode[], tolerance: number): AINode[][] {
    const groups: AINode[][] = [];
    const processed = new Set<string>();
    
    nodes.forEach(node => {
      if (processed.has(node.id)) return;
      
      const group = [node];
      processed.add(node.id);
      
      // Encontrar nós no mesmo nível aproximado
      nodes.forEach(otherNode => {
        if (processed.has(otherNode.id)) return;
        
        if (Math.abs(node.position.y - otherNode.position.y) <= tolerance) {
          group.push(otherNode);
          processed.add(otherNode.id);
        }
      });
      
      groups.push(group);
    });
    
    return groups;
  }
  
  /**
   * Conta conexões de um nó específico
   */
  private static countNodeConnections(nodeId: string, edges: AIEdge[]): number {
    return edges.filter(edge => edge.from === nodeId || edge.to === nodeId).length;
  }

  /**
   * Calcula distância entre duas posições
   */
  private static calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    return Math.sqrt(
      Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
    );
  }
}// services/ai/layout/positionOptimizer.ts - Otimizador de Posições