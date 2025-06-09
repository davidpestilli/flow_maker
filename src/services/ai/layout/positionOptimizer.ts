// services/ai/layout/positionOptimizer.ts - Otimizador de Posições

import type { AINode, AIEdge } from '../types';
import { AI_CONFIG, NODE_CATEGORIES } from '../types';

/**
 * Componente especializado na otimização de posições dos nós
 */
export class PositionOptimizer {
  
  /**
   * Otimiza posições para evitar sobreposições
   */
  static optimizePositions(nodes: AINode[], edges: AIEdge[]): AINode[] {
    console.log('🔧 Iniciando otimização avançada de posições...');
    
    let optimizedNodes = [...nodes];
    
    // 1. Aplicar espaçamento inteligente baseado no tipo de forma
    optimizedNodes = this.applyIntelligentSpacing(optimizedNodes, edges);
    
    // 2. Corrigir sobreposições específicas dos triângulos
    optimizedNodes = this.fixTriangleOverlaps(optimizedNodes);
    
    // 3. Resolver sobreposições gerais remanescentes
    optimizedNodes = this.resolveGeneralOverlaps(optimizedNodes);
    
    // 4. Aplicar alinhamento final
    optimizedNodes = this.applyFinalAlignment(optimizedNodes);
    
    console.log('✅ Otimização de posições concluída');
    return optimizedNodes;
  }
  
  /**
   * Aplica espaçamento inteligente baseado no tipo de forma
   */
  private static applyIntelligentSpacing(nodes: AINode[], edges: AIEdge[]): AINode[] {
    return nodes.map(node => {
      const category = node.metadata.category;
      const spacing = NODE_CATEGORIES[category]?.spacing || 1.0;
      const { MINIMUM_DISTANCE } = AI_CONFIG.LAYOUT;
      
      // Calcular espaçamento ajustado baseado em conectividade
      const nodeConnections = this.countNodeConnections(node.id, edges);
      const connectivityMultiplier = Math.max(1, nodeConnections * 0.1);
      const adjustedSpacing = MINIMUM_DISTANCE * spacing * connectivityMultiplier;
      
      // Verificar nós próximos e ajustar se necessário
      const nearbyNodes = this.findNearbyNodes(node, nodes, adjustedSpacing);
      
      if (nearbyNodes.length > 0) {
        return this.adjustPositionToAvoidOverlap(node, nearbyNodes, adjustedSpacing);
      }
      
      return node;
    });
  }
  
  /**
   * Corrige sobreposições específicas de triângulos (nós de decisão)
   */
  private static fixTriangleOverlaps(nodes: AINode[]): AINode[] {
    const triangleNodes = nodes.filter(n => n.type === 'triangle');
    const otherNodes = nodes.filter(n => n.type !== 'triangle');
    
    const TRIANGLE_BUFFER = 30; // Buffer extra para triângulos
    
    const adjustedTriangles = triangleNodes.map(triangle => {
      const conflicts = otherNodes.filter(other => {
        const distance = this.calculateDistance(triangle.position, other.position);
        return distance < (AI_CONFIG.LAYOUT.MINIMUM_DISTANCE + TRIANGLE_BUFFER);
      });
      
      if (conflicts.length > 0) {
        // Reposicionar triângulo para evitar conflitos
        const newPosition = this.findOptimalTrianglePosition(triangle, conflicts, nodes);
        return {
          ...triangle,
          position: newPosition
        };
      }
      
      return triangle;
    });
    
    // Recombinar nós
    return [...adjustedTriangles, ...otherNodes];
  }
  
  /**
   * Resolve sobreposições gerais usando algoritmo de repulsão
   */
  private static resolveGeneralOverlaps(nodes: AINode[]): AINode[] {
    const MAX_ITERATIONS = 5;
    const REPULSION_FORCE = 20;
    let currentNodes = [...nodes];
    
    for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
      let hasOverlaps = false;
      
      currentNodes = currentNodes.map(node => {
        const overlappingNodes = this.findOverlappingNodes(node, currentNodes);
        
        if (overlappingNodes.length > 0) {
          hasOverlaps = true;
          const repulsionVector = this.calculateRepulsionVector(node, overlappingNodes);
          
          return {
            ...node,
            position: {
              x: node.position.x + repulsionVector.x * REPULSION_FORCE,
              y: node.position.y + repulsionVector.y * REPULSION_FORCE
            }
          };
        }
        
        return node;
      });
      
      if (!hasOverlaps) {
        console.log(`🎯 Convergência alcançada na iteração ${iteration + 1}`);
        break;
      }
    }
    
    return currentNodes;
  }
  
  /**
   * Aplica alinhamento final para melhorar a aparência
   */
  private static applyFinalAlignment(nodes: AINode[]): AINode[] {
    // Agrupar nós por nível aproximado
    const tolerance = 50; // Tolerância para considerar mesmo nível
    const levelGroups = this.groupNodesByApproximateLevel(nodes, tolerance);
    
    // Alinhar nós em cada grupo
    return nodes.map(node => {
      const group = levelGroups.find(g => g.includes(node));
      if (group && group.length > 1) {
        // Calcular Y médio do grupo
        const avgY = group.reduce((sum, n) => sum + n.position.y, 0) / group.length;
        
        return {
          ...node,
          position: {
            ...node.position,
            y: avgY
          }
        };
      }
      
      return node;
    });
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
   * Encontra nós que se sobrepõem com o nó alvo
   */
  private static findOverlappingNodes(targetNode: AINode, allNodes: AINode[]): AINode[] {
    const OVERLAP_THRESHOLD = AI_CONFIG.LAYOUT.MINIMUM_DISTANCE;
    
    return allNodes.filter(node => {
      if (node.id === targetNode.id) return false;
      
      const distance = this.calculateDistance(targetNode.position, node.position);
      return distance < OVERLAP_THRESHOLD;
    });
  }
  
  /**
   * Ajusta posição para evitar sobreposição
   */
  private static adjustPositionToAvoidOverlap(
    node: AINode, 
    conflictingNodes: AINode[], 
    minDistance: number
  ): AINode {
    // Calcular vetor de repulsão médio
    const repulsionVector = this.calculateRepulsionVector(node, conflictingNodes);
    
    // Aplicar movimento
    const newPosition = {
      x: node.position.x + repulsionVector.x * minDistance,
      y: node.position.y + repulsionVector.y * minDistance
    };
    
    return {
      ...node,
      position: newPosition
    };
  }
  
  /**
   * Encontra posição ótima para triângulo
   */
  private static findOptimalTrianglePosition(
    triangle: AINode, 
    conflicts: AINode[], 
    allNodes: AINode[]
  ): { x: number; y: number } {
    const originalPos = triangle.position;
    const candidates = [
      { x: originalPos.x + 100, y: originalPos.y },
      { x: originalPos.x - 100, y: originalPos.y },
      { x: originalPos.x, y: originalPos.y + 80 },
      { x: originalPos.x, y: originalPos.y - 80 },
      { x: originalPos.x + 150, y: originalPos.y + 80 },
      { x: originalPos.x - 150, y: originalPos.y + 80 }
    ];
    
    // Encontrar posição com menor conflito
    let bestPosition = originalPos;
    let minConflicts = conflicts.length;
    
    for (const candidate of candidates) {
      const conflictCount = allNodes.filter(node => {
        if (node.id === triangle.id) return false;
        return this.calculateDistance(candidate, node.position) < AI_CONFIG.LAYOUT.MINIMUM_DISTANCE;
      }).length;
      
      if (conflictCount < minConflicts) {
        minConflicts = conflictCount;
        bestPosition = candidate;
      }
    }
    
    return bestPosition;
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
        // Se posições são idênticas, empurrar aleatoriamente
        totalX += Math.random() - 0.5;
        totalY += Math.random() - 0.5;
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
    
    return { x: 0, y: 0 };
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
}