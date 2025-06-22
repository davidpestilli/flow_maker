// services/ai/layout/positionOptimizer.ts - Otimizador de Posições Baseado em Diretrizes

import { OPTIMIZED_LAYOUT_CONFIG, validateOptimalPositioning } from './optimizedConfig';
import type { AINode, AIEdge } from '../types';
import { NODE_CATEGORIES } from '../types';

/**
 * Componente especializado na otimização de posições dos nós
 * Implementa diretrizes de espaçamento mínimo de 200px e ótimo de 250-300px
 * Suporte para layouts verticais e horizontais
 */
export class PositionOptimizer {
  
  /**
   * Otimiza posições seguindo diretrizes de layout otimizado
   * @param nodes - Array de nós para otimizar
   * @param edges - Array de conexões entre nós (padrão: array vazio)
   * @param direction - Direção do layout: 'vertical' (padrão) ou 'horizontal'
   */
  static optimizePositions(
    nodes: AINode[], 
    edges: AIEdge[] = [], 
    direction: 'vertical' | 'horizontal' = 'vertical'
  ): AINode[] {
    console.log(`🔧 Iniciando otimização com diretrizes otimizadas (${direction})...`);
    
    // Validar parâmetros de entrada
    if (!nodes || nodes.length === 0) {
      console.warn('⚠️ Array de nós vazio, retornando array vazio');
      return [];
    }
    
    // Garantir direção válida
    const validDirection = direction === 'horizontal' ? 'horizontal' : 'vertical';
    console.log(`📐 Otimizando para direção: ${validDirection}`);
    
    // Validar estrutura dos nós
    const validNodes = nodes.filter(node => {
      if (!node || !node.id || !node.position) {
        console.warn(`⚠️ Nó inválido encontrado e removido:`, node);
        return false;
      }
      return true;
    });
    
    if (validNodes.length === 0) {
      console.warn('⚠️ Nenhum nó válido encontrado após validação');
      return [];
    }
    
    let optimizedNodes = [...validNodes];
    
    try {
      // 1. Aplicar espaçamento mínimo de 200px (adaptado para direção)
      optimizedNodes = this.enforceMinimumSpacing(optimizedNodes, edges, validDirection);
      
      // 2. Aplicar espaçamento recomendado de 250px (adaptado para direção)
      optimizedNodes = this.applyRecommendedSpacing(optimizedNodes, edges, validDirection);
      
      // 3. Centralizar fluxo no canvas (baseado na direção)
      optimizedNodes = this.centerFlowOnCanvas(optimizedNodes, validDirection);
      
      // 4. Alinhar nós do mesmo nível (horizontal ou vertical baseado na direção)
      optimizedNodes = this.alignNodesOnSameLevel(optimizedNodes, validDirection);
      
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
      
    } catch (error) {
      console.error('❌ Erro durante otimização:', error);
      // Retornar nós originais em caso de erro
      return validNodes;
    }
    
    return optimizedNodes;
  }
  
  /**
   * Força espaçamento mínimo de 200px entre todos os nós
   * Adaptado para direção vertical ou horizontal
   */
  private static enforceMinimumSpacing(
    nodes: AINode[], 
    edges: AIEdge[], 
    validDirection: 'vertical' | 'horizontal'
  ): AINode[] {
    try {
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
                const spacingA = nodeConfigA?.spacing || 1.0;
                const spacingB = nodeConfigB?.spacing || 1.0;
                const maxSpacing = Math.max(spacingA, spacingB);
                
                // Considerar espaçamento específico baseado na direção
                // Para horizontal: usar HORIZONTAL_NODE_SPACING da config global
                const directionSpacingA = validDirection === 'horizontal' ? 
                  OPTIMIZED_LAYOUT_CONFIG.SPACING.HORIZONTAL_NODE_SPACING : 
                  (nodeConfigA?.verticalSpacing || MINIMUM_DISTANCE);
                const directionSpacingB = validDirection === 'horizontal' ? 
                  OPTIMIZED_LAYOUT_CONFIG.SPACING.HORIZONTAL_NODE_SPACING : 
                  (nodeConfigB?.verticalSpacing || MINIMUM_DISTANCE);
                const maxDirectionSpacing = Math.max(directionSpacingA, directionSpacingB);
                
                // Calcular distância alvo considerando tipo de nó e conectividade
                const baseDistance = MINIMUM_DISTANCE * maxSpacing;
                const connectivityFactor = Math.max(connectivityA, connectivityB) * 10;
                
                // Aplicar fator direcional específico
                let directionFactor = 0;
                if (validDirection === 'horizontal') {
                  // Para layout horizontal, priorizar espaçamento em X
                  directionFactor = Math.abs(dx) > Math.abs(dy) ? maxDirectionSpacing * 0.1 : 0;
                } else {
                  // Para layout vertical, priorizar espaçamento em Y
                  directionFactor = Math.abs(dy) > Math.abs(dx) ? maxDirectionSpacing * 0.1 : 0;
                }
                
                const targetDistance = baseDistance + connectivityFactor + directionFactor;
                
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
          console.log(`✅ Espaçamento mínimo aplicado em ${iteration + 1} iterações (${validDirection})`);
          break;
        }
      }
      
      return currentNodes;
      
    } catch (error) {
      console.error('❌ Erro em enforceMinimumSpacing:', error);
      return nodes; // Retornar nós originais em caso de erro
    }
  }
  
  /**
   * Constrói mapa de conectividade baseado nas edges
   */
  private static buildConnectivityMap(edges: AIEdge[]): Map<string, number> {
    const connectivityMap = new Map<string, number>();
    
    try {
      edges.forEach(edge => {
        // Incrementar conectividade para nó de origem
        const fromCount = connectivityMap.get(edge.from) || 0;
        connectivityMap.set(edge.from, fromCount + 1);
        
        // Incrementar conectividade para nó de destino
        const toCount = connectivityMap.get(edge.to) || 0;
        connectivityMap.set(edge.to, toCount + 1);
      });
    } catch (error) {
      console.error('❌ Erro ao construir mapa de conectividade:', error);
    }
    
    return connectivityMap;
  }
  
  /**
   * Aplica espaçamento recomendado de 250px baseado em conectividade
   * Adaptado para direção vertical ou horizontal
   */
  private static applyRecommendedSpacing(
    nodes: AINode[], 
    edges: AIEdge[], 
    validDirection: 'vertical' | 'horizontal'
  ): AINode[] {
    try {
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
          return this.adjustPositionForOptimalSpacing(node, nearbyNodes, adjustedSpacing, validDirection);
        }
        
        return node;
      });
      
    } catch (error) {
      console.error('❌ Erro em applyRecommendedSpacing:', error);
      return nodes;
    }
  }
  
  /**
   * Centraliza o fluxo no canvas baseado na direção
   * - Vertical: centraliza em X (400 como referência)
   * - Horizontal: centraliza em Y (500 como referência) e distribui em X
   */
  private static centerFlowOnCanvas(
    nodes: AINode[], 
    validDirection: 'vertical' | 'horizontal'
  ): AINode[] {
    try {
      if (validDirection === 'horizontal') {
        // Para layout horizontal: centralizar em Y, manter distribuição em X
        const { CENTER_Y_ALTERNATIVE } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
        const avgY = nodes.reduce((sum, node) => sum + node.position.y, 0) / nodes.length;
        const offsetY = CENTER_Y_ALTERNATIVE - avgY;
        
        return nodes.map(node => ({
          ...node,
          position: {
            x: node.position.x, // Manter X para distribuição horizontal
            y: Math.round(node.position.y + offsetY)
          }
        }));
      } else {
        // Para layout vertical: centralizar em X (comportamento original)
        const { CENTER_X } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
        const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
        const offsetX = CENTER_X - avgX;
        
        return nodes.map(node => ({
          ...node,
          position: {
            x: Math.round(node.position.x + offsetX),
            y: node.position.y // Manter Y para progressão vertical
          }
        }));
      }
      
    } catch (error) {
      console.error('❌ Erro em centerFlowOnCanvas:', error);
      return nodes;
    }
  }
  
  /**
   * Alinha nós do mesmo nível baseado na direção
   * - Vertical: alinha horizontalmente (mesma coordenada Y)
   * - Horizontal: alinha verticalmente (mesma coordenada X)
   */
  private static alignNodesOnSameLevel(
    nodes: AINode[], 
    validDirection: 'vertical' | 'horizontal'
  ): AINode[] {
    try {
      if (validDirection === 'horizontal') {
        return this.alignNodesVertically(nodes);
      } else {
        return this.alignNodesHorizontally(nodes);
      }
    } catch (error) {
      console.error('❌ Erro em alignNodesOnSameLevel:', error);
      return nodes;
    }
  }
  
  /**
   * Alinha nós do mesmo nível horizontalmente (mesma coordenada Y) - para layout vertical
   */
  private static alignNodesHorizontally(nodes: AINode[]): AINode[] {
    try {
      const { VERTICAL_LEVEL_SPACING } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
      const LEVEL_TOLERANCE = VERTICAL_LEVEL_SPACING * 0.15; // 15% de tolerância
      
      // Agrupar nós por nível aproximado (baseado em Y)
      const levelGroups = this.groupNodesByApproximateLevel(nodes, LEVEL_TOLERANCE, 'y');
      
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
      
    } catch (error) {
      console.error('❌ Erro em alignNodesHorizontally:', error);
      return nodes;
    }
  }
  
  /**
   * Alinha nós do mesmo nível verticalmente (mesma coordenada X) - para layout horizontal
   */
  private static alignNodesVertically(nodes: AINode[]): AINode[] {
    try {
      const { HORIZONTAL_NODE_SPACING } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
      const LEVEL_TOLERANCE = HORIZONTAL_NODE_SPACING * 0.15; // 15% de tolerância
      
      // Agrupar nós por nível aproximado (baseado em X)
      const levelGroups = this.groupNodesByApproximateLevel(nodes, LEVEL_TOLERANCE, 'x');
      
      // Alinhar cada grupo verticalmente
      return nodes.map(node => {
        const group = levelGroups.find(g => g.includes(node));
        if (group && group.length > 1) {
          // Calcular X médio do grupo
          const avgX = group.reduce((sum, n) => sum + n.position.x, 0) / group.length;
          
          return {
            ...node,
            position: {
              x: Math.round(avgX),
              y: node.position.y
            }
          };
        }
        
        return node;
      });
      
    } catch (error) {
      console.error('❌ Erro em alignNodesVertically:', error);
      return nodes;
    }
  }
  
  /**
   * Ajusta posição para espaçamento ótimo
   * Adaptado para considerar direção do layout
   */
  private static adjustPositionForOptimalSpacing(
    node: AINode, 
    conflictingNodes: AINode[], 
    optimalDistance: number,
    validDirection: 'vertical' | 'horizontal' = 'vertical'
  ): AINode {
    try {
      // Calcular vetor de repulsão médio
      const repulsionVector = this.calculateRepulsionVector(node, conflictingNodes, validDirection);
      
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
      
    } catch (error) {
      console.error('❌ Erro em adjustPositionForOptimalSpacing:', error);
      return node;
    }
  }
  
  /**
   * Encontra nós próximos dentro de uma distância específica
   */
  private static findNearbyNodes(targetNode: AINode, allNodes: AINode[], maxDistance: number): AINode[] {
    try {
      return allNodes.filter(node => {
        if (node.id === targetNode.id) return false;
        
        const distance = this.calculateDistance(targetNode.position, node.position);
        return distance < maxDistance;
      });
    } catch (error) {
      console.error('❌ Erro em findNearbyNodes:', error);
      return [];
    }
  }
  
  /**
   * Calcula vetor de repulsão entre nó e conflitos
   * Adaptado para considerar direção do layout
   */
  private static calculateRepulsionVector(
    node: AINode, 
    conflictingNodes: AINode[],
    validDirection: 'vertical' | 'horizontal' = 'vertical'
  ): { x: number; y: number } {
    try {
      let totalX = 0;
      let totalY = 0;
      
      conflictingNodes.forEach(conflict => {
        const dx = node.position.x - conflict.position.x;
        const dy = node.position.y - conflict.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          // Normalizar e inverter direção
          let normalizedX = dx / distance;
          let normalizedY = dy / distance;
          
          // Aplicar peso direcional baseado no tipo de layout
          if (validDirection === 'horizontal') {
            // Para layout horizontal, priorizar repulsão em Y (manter separação vertical)
            normalizedY *= 1.5;
            normalizedX *= 0.8;
          } else {
            // Para layout vertical, priorizar repulsão em X (manter separação horizontal)
            normalizedX *= 1.5;
            normalizedY *= 0.8;
          }
          
          totalX += normalizedX;
          totalY += normalizedY;
        } else {
          // Se posições são idênticas, empurrar em direção aleatória mas consistente
          if (validDirection === 'horizontal') {
            totalX += Math.sin(node.id.length) * 0.5; // Componente X pseudo-aleatória
            totalY += (node.id > conflict.id) ? 1 : -1; // Priorizar separação vertical
          } else {
            totalX += (node.id > conflict.id) ? 1 : -1; // Priorizar separação horizontal
            totalY += Math.sin(node.id.length) * 0.5; // Componente Y pseudo-aleatória
          }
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
      
      // Padrão baseado na direção
      return validDirection === 'horizontal' ? 
        { x: 0, y: 1 } :  // Para horizontal: mover verticalmente
        { x: 1, y: 0 };   // Para vertical: mover horizontalmente
        
    } catch (error) {
      console.error('❌ Erro em calculateRepulsionVector:', error);
      return { x: 0, y: 0 };
    }
  }
  
  /**
   * Agrupa nós por nível aproximado
   * Adaptado para trabalhar com coordenada X ou Y
   */
  private static groupNodesByApproximateLevel(
    nodes: AINode[], 
    tolerance: number,
    coordinate: 'x' | 'y' = 'y'
  ): AINode[][] {
    try {
      const groups: AINode[][] = [];
      const processed = new Set<string>();
      
      nodes.forEach(node => {
        if (processed.has(node.id)) return;
        
        const group = [node];
        processed.add(node.id);
        
        // Encontrar nós no mesmo nível aproximado
        nodes.forEach(otherNode => {
          if (processed.has(otherNode.id)) return;
          
          const nodeCoord = coordinate === 'x' ? node.position.x : node.position.y;
          const otherCoord = coordinate === 'x' ? otherNode.position.x : otherNode.position.y;
          
          if (Math.abs(nodeCoord - otherCoord) <= tolerance) {
            group.push(otherNode);
            processed.add(otherNode.id);
          }
        });
        
        groups.push(group);
      });
      
      return groups;
      
    } catch (error) {
      console.error('❌ Erro em groupNodesByApproximateLevel:', error);
      return [];
    }
  }
  
  /**
   * Conta conexões de um nó específico
   */
  private static countNodeConnections(nodeId: string, edges: AIEdge[]): number {
    try {
      return edges.filter(edge => edge.from === nodeId || edge.to === nodeId).length;
    } catch (error) {
      console.error('❌ Erro em countNodeConnections:', error);
      return 0;
    }
  }

  /**
   * Calcula distância entre duas posições
   */
  private static calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    try {
      return Math.sqrt(
        Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
      );
    } catch (error) {
      console.error('❌ Erro em calculateDistance:', error);
      return 0;
    }
  }
}