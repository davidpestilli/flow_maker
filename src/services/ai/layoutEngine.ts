// services/ai/layoutEngine.ts - Sistema de Layout Automático Aprimorado

import { FlowAnalyzer } from './flowAnalyzer';
import type { AINode, AIEdge, ConnectionAnalysis, FlowLayoutResult } from './types';
import { AI_CONFIG } from './types';

/**
 * Motor de layout automático para fluxogramas com correção avançada de sobreposições
 */
export class LayoutEngine {
  
  // Constantes para espaçamento melhorado
  private static readonly TRIANGLE_BUFFER = 150; // Aumentado para triângulos
  private static readonly MIN_NODE_DISTANCE = 100;
  private static readonly COLLISION_ATTEMPTS = 5; // Tentativas de correção

  /**
   * Organiza nós automaticamente baseado na estrutura do fluxo
   */
  static organizeFlowLayout(nodes: AINode[], edges: AIEdge[]): FlowLayoutResult {
    console.log('🔄 Iniciando organização automática do layout...');
    
    // 1. Detectar tipo de fluxo
    const flowType = FlowAnalyzer.detectFlowType(nodes, edges);
    console.log('📊 Tipo de fluxo detectado:', flowType);
    
    // 2. Criar grafo de dependências
    const graph = FlowAnalyzer.buildDependencyGraph(nodes, edges);
    
    // 3. Calcular níveis hierárquicos
    const levelsMap = FlowAnalyzer.calculateNodeLevels(graph);
    
    // 4. Aplicar layout baseado no tipo
    const organizedNodes = this.applyLayoutStrategy(nodes, edges, levelsMap, flowType);
    
    // 5. Calcular métricas
    const metrics = this.calculateLayoutMetrics(organizedNodes, edges, levelsMap);
    
    console.log('✅ Layout organizado com sucesso!');
    return {
      nodes: organizedNodes,
      layoutType: flowType,
      metrics
    };
  }

  /**
   * Nova função para aplicar layout hierárquico com correção de sobreposições
   */
  static applyHierarchicalLayout(nodes: AINode[], edges: AIEdge[]): AINode[] {
    console.log('🔧 Aplicando layout hierárquico com correção de sobreposições...');
    
    // 1. Análise de dependências
    const levels = this.calculateBasicLevels(nodes, edges);
    
    const metrics = this.calculateLayoutMetrics(nodes, edges, levels);
    console.log('📊 Métricas do layout:', metrics);
    
    // 2. Posicionamento inicial por níveis
    const positionedNodes = this.positionNodesByLevels(nodes, levels);
    
    // 3. Correção específica para triângulos (NOVA ABORDAGEM)
    const triangleOptimized = this.optimizeTrianglePositions(positionedNodes);
    
    // 4. Correção geral de sobreposições
    const finalNodes = this.resolveAllOverlaps(triangleOptimized);
    
    // 5. Validação final
    const validation = this.validateLayout(finalNodes);
    if (!validation.isValid) {
      console.warn('⚠️ Layout ainda tem problemas:', validation.issues);
      // Aplicar correção forçada se necessário
      return this.forceResolveOverlaps(finalNodes);
    }
    
    console.log('✅ Layout hierárquico aplicado com sucesso');
    return finalNodes;
  }

  /**
   * Calcular níveis básicos quando FlowAnalyzer.analyzeLevels não existe
   */
  private static calculateBasicLevels(nodes: AINode[], edges: AIEdge[]): Map<string, number> {
    const levels = new Map<string, number>();
    const visited = new Set<string>();
    
    // Encontrar nós de início
    const startNodes = nodes.filter(node => 
      node.metadata?.category === 'start' || 
      !edges.some(edge => edge.to === node.id)
    );
    
    // BFS para calcular níveis
    const queue = startNodes.map(node => ({ id: node.id, level: 0 }));
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      
      if (visited.has(current.id)) continue;
      visited.add(current.id);
      levels.set(current.id, current.level);
      
      // Adicionar filhos ao próximo nível
      edges
        .filter(edge => edge.from === current.id)
        .forEach(edge => {
          if (!visited.has(edge.to)) {
            queue.push({ id: edge.to, level: current.level + 1 });
          }
        });
    }
    
    // Garantir que todos os nós tenham um nível
    nodes.forEach(node => {
      if (!levels.has(node.id)) {
        levels.set(node.id, 0);
      }
    });
    
    return levels;
  }

  /**
   * Posiciona nós por níveis hierárquicos
   */
  private static positionNodesByLevels(nodes: AINode[], levels: Map<string, number>): AINode[] {
    const { VERTICAL_SPACING = 120, BASE_X = 400, BASE_Y = 100 } = AI_CONFIG.LAYOUT || {};
    const NODE_WIDTH = 200;
    
    const positionedNodes = [...nodes];
    
    // Agrupar nós por nível
    const nodesByLevel: Map<number, AINode[]> = new Map();
    
    positionedNodes.forEach(node => {
      const level = levels.get(node.id) || 0;
      if (!nodesByLevel.has(level)) {
        nodesByLevel.set(level, []);
      }
      nodesByLevel.get(level)!.push(node);
    });
    
    // Posicionar cada nível
    nodesByLevel.forEach((levelNodes, level) => {
      const y = BASE_Y + (level * VERTICAL_SPACING);
      
      // Calcular posição inicial X baseada em BASE_X
      let startX: number;
      if (levelNodes.length === 1) {
        // Se apenas um nó no nível, centralizar em BASE_X
        startX = BASE_X;
      } else {
        // Se múltiplos nós, distribuir ao redor de BASE_X
        const totalWidth = (levelNodes.length - 1) * NODE_WIDTH;
        startX = BASE_X - (totalWidth / 2);
      }
      
      levelNodes.forEach((node, index) => {
        const nodeIndex = positionedNodes.findIndex(n => n.id === node.id);
        if (nodeIndex !== -1) {
          positionedNodes[nodeIndex] = {
            ...positionedNodes[nodeIndex],
            position: {
              x: levelNodes.length === 1 ? startX : startX + (index * NODE_WIDTH),
              y: y
            }
          };
        }
      });
    });
    
    return positionedNodes;
  }

  /**
   * NOVA: Otimização específica para posições de triângulos
   */
  private static optimizeTrianglePositions(nodes: AINode[]): AINode[] {
    const optimizedNodes = [...nodes];
    
    // Identificar todos os triângulos
    const triangles = optimizedNodes.filter(node => 
      node.type === 'triangle' || node.metadata?.category === 'decision'
    );
    
    console.log(`🔺 Otimizando ${triangles.length} triângulos...`);
    
    triangles.forEach(triangle => {
      // Encontrar nós próximos ao triângulo
      const nearbyNodes = optimizedNodes.filter(node => {
        if (node.id === triangle.id) return false;
        
        const distance = this.calculateDistance(triangle.position, node.position);
        return distance < this.TRIANGLE_BUFFER;
      });
      
      if (nearbyNodes.length > 0) {
        console.log(`🔧 Triângulo ${triangle.id} tem ${nearbyNodes.length} nós próximos`);
        
        // Estratégia: Mover o triângulo para posição mais isolada
        const newPosition = this.findOptimalTrianglePosition(
          triangle, 
          optimizedNodes, 
          nearbyNodes
        );
        
        const triangleIndex = optimizedNodes.findIndex(n => n.id === triangle.id);
        if (triangleIndex !== -1) {
          optimizedNodes[triangleIndex] = {
            ...optimizedNodes[triangleIndex],
            position: newPosition
          };
          console.log(`✅ Triângulo ${triangle.id} reposicionado para (${newPosition.x}, ${newPosition.y})`);
        }
      }
    });
    
    return optimizedNodes;
  }

  /**
   * NOVA: Encontra posição ótima para triângulo evitando sobreposições
   */
  private static findOptimalTrianglePosition(
    triangle: AINode, 
    allNodes: AINode[], 
    conflictingNodes: AINode[]
  ): { x: number; y: number } {
    const originalPos = triangle.position;
    
    // Primeiro, tentar posições que evitem especificamente os nós conflitantes
    const conflictAvoidanceAttempts = this.generateConflictAvoidancePositions(
      originalPos, 
      conflictingNodes
    );
    
    // Testar posições de evitamento de conflito primeiro
    for (const candidatePos of conflictAvoidanceAttempts) {
      let hasCollision = false;
      
      for (const otherNode of allNodes) {
        if (otherNode.id === triangle.id) continue;
        
        const distance = this.calculateDistance(candidatePos, otherNode.position);
        const requiredDistance = otherNode.type === 'triangle' ? 
          this.TRIANGLE_BUFFER : this.MIN_NODE_DISTANCE;
        
        if (distance < requiredDistance) {
          hasCollision = true;
          break;
        }
      }
      
      if (!hasCollision) {
        console.log(`✅ Posição anti-conflito encontrada para triângulo: (${candidatePos.x}, ${candidatePos.y})`);
        return candidatePos;
      }
    }
    
    // Se posições anti-conflito falharam, tentar posições gerais
    const generalAttempts = [
      // Tentar posições em diferentes direções
      { x: originalPos.x, y: originalPos.y - this.TRIANGLE_BUFFER }, // Acima
      { x: originalPos.x, y: originalPos.y + this.TRIANGLE_BUFFER }, // Abaixo
      { x: originalPos.x - this.TRIANGLE_BUFFER, y: originalPos.y }, // Esquerda
      { x: originalPos.x + this.TRIANGLE_BUFFER, y: originalPos.y }, // Direita
      { x: originalPos.x - this.TRIANGLE_BUFFER/2, y: originalPos.y - this.TRIANGLE_BUFFER/2 }, // Diagonal
      { x: originalPos.x + this.TRIANGLE_BUFFER/2, y: originalPos.y - this.TRIANGLE_BUFFER/2 },
      { x: originalPos.x - this.TRIANGLE_BUFFER/2, y: originalPos.y + this.TRIANGLE_BUFFER/2 },
      { x: originalPos.x + this.TRIANGLE_BUFFER/2, y: originalPos.y + this.TRIANGLE_BUFFER/2 }
    ];
    
    // Testar cada posição geral
    for (const candidatePos of generalAttempts) {
      let hasCollision = false;
      
      for (const otherNode of allNodes) {
        if (otherNode.id === triangle.id) continue;
        
        const distance = this.calculateDistance(candidatePos, otherNode.position);
        const requiredDistance = otherNode.type === 'triangle' ? 
          this.TRIANGLE_BUFFER : this.MIN_NODE_DISTANCE;
        
        if (distance < requiredDistance) {
          hasCollision = true;
          break;
        }
      }
      
      if (!hasCollision) {
        console.log(`✅ Posição geral encontrada para triângulo: (${candidatePos.x}, ${candidatePos.y})`);
        return candidatePos;
      }
    }
    
    // Se não encontrou posição ideal, usar a melhor disponível
    console.log(`⚠️ Usando posição de menor conflito para triângulo ${triangle.id}`);
    return this.findLeastConflictingPosition(triangle, allNodes);
  }

  /**
   * NOVO: Gera posições específicas para evitar nós conflitantes
   */
  private static generateConflictAvoidancePositions(
    originalPos: { x: number; y: number }, 
    conflictingNodes: AINode[]
  ): { x: number; y: number }[] {
    const avoidancePositions: { x: number; y: number }[] = [];
    
    // Para cada nó conflitante, calcular direção oposta
    conflictingNodes.forEach(conflictNode => {
      const conflictPos = conflictNode.position;
      
      // Calcular vetor do conflito para a posição original
      const directionX = originalPos.x - conflictPos.x;
      const directionY = originalPos.y - conflictPos.y;
      
      // Normalizar o vetor
      const magnitude = Math.sqrt(directionX * directionX + directionY * directionY);
      if (magnitude > 0) {
        const normalizedX = directionX / magnitude;
        const normalizedY = directionY / magnitude;
        
        // Gerar posição na direção oposta ao conflito
        const avoidanceDistance = this.TRIANGLE_BUFFER * 1.5; // 50% mais distância
        avoidancePositions.push({
          x: Math.round(originalPos.x + normalizedX * avoidanceDistance),
          y: Math.round(originalPos.y + normalizedY * avoidanceDistance)
        });
        
        // Também adicionar posições perpendiculares
        avoidancePositions.push({
          x: Math.round(originalPos.x + normalizedY * avoidanceDistance), // Perpendicular
          y: Math.round(originalPos.y - normalizedX * avoidanceDistance)
        });
        
        avoidancePositions.push({
          x: Math.round(originalPos.x - normalizedY * avoidanceDistance), // Perpendicular oposta
          y: Math.round(originalPos.y + normalizedX * avoidanceDistance)
        });
      }
    });
    
    // Remover duplicatas e posições inválidas
    const uniquePositions = avoidancePositions.filter((pos, index, array) => {
      // Verificar se não é duplicata
      const isDuplicate = array.findIndex(p => p.x === pos.x && p.y === pos.y) !== index;
      
      // Verificar se posição é válida (não negativa)
      const isValid = pos.x >= 50 && pos.y >= 50;
      
      return !isDuplicate && isValid;
    });
    
    console.log(`🎯 Geradas ${uniquePositions.length} posições de evitamento para ${conflictingNodes.length} conflitos`);
    return uniquePositions;
  }

  /**
   * NOVA: Encontra posição com menor conflito possível
   */
  private static findLeastConflictingPosition(
    triangle: AINode, 
    allNodes: AINode[]
  ): { x: number; y: number } {
    let bestPosition = triangle.position;
    let minConflicts = Infinity;
    
    // Grid de teste ao redor da posição original
    const testRadius = this.TRIANGLE_BUFFER;
    const gridSize = 30;
    
    for (let dx = -testRadius; dx <= testRadius; dx += gridSize) {
      for (let dy = -testRadius; dy <= testRadius; dy += gridSize) {
        const testPos = {
          x: Math.max(50, triangle.position.x + dx), // Evitar coordenadas negativas
          y: Math.max(50, triangle.position.y + dy)
        };
        
        let conflicts = 0;
        let totalDistance = 0;
        
        for (const otherNode of allNodes) {
          if (otherNode.id === triangle.id) continue;
          
          const distance = this.calculateDistance(testPos, otherNode.position);
          totalDistance += distance;
          
          if (distance < this.MIN_NODE_DISTANCE) {
            conflicts++;
          }
        }
        
        // Pontuação: menor é melhor (menos conflitos + maior distância média)
        const score = conflicts * 1000 - totalDistance / allNodes.length;
        
        if (score < minConflicts) {
          minConflicts = score;
          bestPosition = testPos;
        }
      }
    }
    
    return bestPosition;
  }

  /**
   * Resolve todas as sobreposições com abordagem iterativa
   */
  private static resolveAllOverlaps(nodes: AINode[]): AINode[] {
    let resolvedNodes = [...nodes];
    
    for (let attempt = 0; attempt < this.COLLISION_ATTEMPTS; attempt++) {
      const overlaps = this.detectOverlaps(resolvedNodes);
      
      if (overlaps.length === 0) {
        console.log(`✅ Todas as sobreposições resolvidas na tentativa ${attempt + 1}`);
        break;
      }
      
      console.log(`🔄 Tentativa ${attempt + 1}: ${overlaps.length} sobreposições detectadas`);
      
      // Resolver sobreposições uma por uma
      overlaps.forEach(overlap => {
        resolvedNodes = this.resolveSpecificOverlap(resolvedNodes, overlap);
      });
    }
    
    return resolvedNodes;
  }

  /**
   * Detecta todas as sobreposições
   */
  private static detectOverlaps(nodes: AINode[]): Array<{nodeA: AINode, nodeB: AINode, distance: number}> {
    const overlaps: Array<{nodeA: AINode, nodeB: AINode, distance: number}> = [];
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        
        const requiredDistance = (nodeA.type === 'triangle' || nodeB.type === 'triangle') ? 
          this.TRIANGLE_BUFFER : this.MIN_NODE_DISTANCE;
        
        if (distance < requiredDistance) {
          overlaps.push({ nodeA, nodeB, distance });
        }
      }
    }
    
    return overlaps.sort((a, b) => a.distance - b.distance); // Resolver os piores primeiro
  }

  /**
   * Resolve sobreposição específica entre dois nós
   */
  private static resolveSpecificOverlap(
    nodes: AINode[], 
    overlap: {nodeA: AINode, nodeB: AINode, distance: number}
  ): AINode[] {
    const { nodeA, nodeB } = overlap;
    const resolvedNodes = [...nodes];
    
    // Determinar qual nó mover (priorizar mover não-triângulos)
    const nodeToMove = nodeA.type === 'triangle' ? nodeB : nodeA;
    const staticNode = nodeA.type === 'triangle' ? nodeA : nodeB;
    
    // Calcular nova posição
    const angle = Math.atan2(
      nodeToMove.position.y - staticNode.position.y,
      nodeToMove.position.x - staticNode.position.x
    );
    
    const requiredDistance = staticNode.type === 'triangle' ? 
      this.TRIANGLE_BUFFER : this.MIN_NODE_DISTANCE;
    
    const newPosition = {
      x: Math.round(staticNode.position.x + Math.cos(angle) * requiredDistance),
      y: Math.round(staticNode.position.y + Math.sin(angle) * requiredDistance)
    };
    
    // Aplicar nova posição
    const nodeIndex = resolvedNodes.findIndex(n => n.id === nodeToMove.id);
    if (nodeIndex !== -1) {
      resolvedNodes[nodeIndex] = {
        ...resolvedNodes[nodeIndex],
        position: newPosition
      };
    }
    
    return resolvedNodes;
  }

  /**
   * Correção forçada para casos extremos
   */
  private static forceResolveOverlaps(nodes: AINode[]): AINode[] {
    console.log('🚨 Aplicando correção forçada de sobreposições');
    const forcedNodes = [...nodes];
    
    // Redistribuir nós em grid se necessário
    const gridSize = 200;
    let currentX = 100;
    let currentY = 100;
    let nodesInRow = 0;
    const maxNodesPerRow = Math.floor((window?.innerWidth || 1200) / gridSize);
    
    forcedNodes.forEach((node, index) => {
      if (nodesInRow >= maxNodesPerRow) {
        currentX = 100;
        currentY += gridSize;
        nodesInRow = 0;
      }
      
      forcedNodes[index] = {
        ...node,
        position: { x: currentX, y: currentY }
      };
      
      currentX += gridSize;
      nodesInRow++;
    });
    
    return forcedNodes;
  }
  
  /**
   * Aplica estratégia de layout baseada no tipo de fluxo
   */
  private static applyLayoutStrategy(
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
    const { VERTICAL_SPACING = 120, BASE_X = 400, BASE_Y = 100 } = AI_CONFIG.LAYOUT || {};
    
    // Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel ? 
      FlowAnalyzer.groupNodesByLevel(nodes, levels) :
      this.groupNodesByLevelBasic(nodes, levels);
    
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
   * Agrupamento básico por nível quando FlowAnalyzer.groupNodesByLevel não existe
   */
  private static groupNodesByLevelBasic(nodes: AINode[], levels: Map<string, number>): Map<number, AINode[]> {
    const nodesByLevel = new Map<number, AINode[]>();
    
    nodes.forEach(node => {
      const level = levels.get(node.id) || 0;
      if (!nodesByLevel.has(level)) {
        nodesByLevel.set(level, []);
      }
      nodesByLevel.get(level)!.push(node);
    });
    
    return nodesByLevel;
  }
  
  /**
   * Layout com ramificações
   */
  private static applyBranchedLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ): AINode[] {
    const { VERTICAL_SPACING = 120, HORIZONTAL_SPACING = 200, BASE_X = 400, BASE_Y = 100 } = AI_CONFIG.LAYOUT || {};
    
    // 1. Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel ? 
      FlowAnalyzer.groupNodesByLevel(nodes, levels) :
      this.groupNodesByLevelBasic(nodes, levels);
    
    // 2. Analisar padrões de conectividade
    const connectionAnalysis = FlowAnalyzer.analyzeConnections ? 
      FlowAnalyzer.analyzeConnections(nodes, edges) :
      this.analyzeConnectionsBasic(nodes, edges);
    
    // 3. Organizar nós dentro de cada nível baseado nas conexões
    const optimizedNodesByLevel = this.optimizeNodeOrderInLevels(nodesByLevel, edges, connectionAnalysis);
    
    // 4. Calcular largura necessária para cada nível
    const levelWidths = new Map<number, number>();
    optimizedNodesByLevel.forEach((nodesAtLevel, level) => {
      levelWidths.set(level, nodesAtLevel.length * HORIZONTAL_SPACING);
    });
    
    const organizedNodes = nodes.map(node => {
      const level = levels.get(node.id) || 0;
      const nodesAtLevel = optimizedNodesByLevel.get(level) || [];
      const indexAtLevel = nodesAtLevel.findIndex(n => n.id === node.id);
      const totalWidth = levelWidths.get(level) || HORIZONTAL_SPACING;
      
      // 5. Ajustar posição X baseado na análise de conectividade
      const connectionWeight = connectionAnalysis.get(node.id) || { incoming: 0, outgoing: 0, centrality: 0 };
      
      // Calcular posição X com peso de centralidade
      const startX = BASE_X - (totalWidth / 2);
      let posX = startX + (indexAtLevel * HORIZONTAL_SPACING) + (HORIZONTAL_SPACING / 2);
      
      // Nós com mais conexões ficam mais centralizados
      if (connectionWeight.centrality > 1.5) {
        posX += (BASE_X - posX) * 0.3; // Puxar 30% em direção ao centro
      }
      
      // Ajustar espaçamento baseado no tipo de nó
      let adjustedSpacing = VERTICAL_SPACING;
      if (node.metadata.category === 'decision') {
        adjustedSpacing *= 1.2; // Mais espaço para nós de decisão
      } else if (node.metadata.category === 'start' || node.metadata.category === 'end') {
        adjustedSpacing *= 0.9; // Menos espaço para início/fim
      }
      
      return {
        ...node,
        position: {
          x: Math.round(posX),
          y: BASE_Y + (level * adjustedSpacing)
        },
        metadata: {
          ...node.metadata,
          level,
          order: level * 100 + indexAtLevel,
          connectionWeight: connectionWeight.centrality
        }
      };
    });
    
    console.log('🌳 Layout ramificado aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }

  /**
   * Análise básica de conexões quando FlowAnalyzer.analyzeConnections não existe
   */
  private static analyzeConnectionsBasic(nodes: AINode[], edges: AIEdge[]): Map<string, ConnectionAnalysis> {
    const analysis = new Map<string, ConnectionAnalysis>();
    
    nodes.forEach(node => {
      const incoming = edges.filter(edge => edge.to === node.id).length;
      const outgoing = edges.filter(edge => edge.from === node.id).length;
      const centrality = (incoming + outgoing) / 2;
      
      analysis.set(node.id, { incoming, outgoing, centrality });
    });
    
    return analysis;
  }
  
  /**
   * Layout complexo (matriz/grade)
   */
  private static applyComplexLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ): AINode[] {
    const { VERTICAL_SPACING = 120, HORIZONTAL_SPACING = 200, BASE_X = 400, BASE_Y = 100 } = AI_CONFIG.LAYOUT || {};
    
    // 1. Agrupar nós por nível
    const nodesByLevel = FlowAnalyzer.groupNodesByLevel ? 
      FlowAnalyzer.groupNodesByLevel(nodes, levels) :
      this.groupNodesByLevelBasic(nodes, levels);
    
    // 2. Analisar conectividade complexa
    const connectionAnalysis = FlowAnalyzer.analyzeConnections ? 
      FlowAnalyzer.analyzeConnections(nodes, edges) :
      this.analyzeConnectionsBasic(nodes, edges);
    
    // 3. Criar matriz de posicionamento
    const matrix = this.createPositionMatrix(nodesByLevel, connectionAnalysis);
    
    const organizedNodes = nodes.map(node => {
      const position = matrix.get(node.id);
      if (!position) {
        console.warn(`Posição não encontrada para nó ${node.id}`);
        return node;
      }
      
      return {
        ...node,
        position: {
          x: BASE_X + (position.col * HORIZONTAL_SPACING),
          y: BASE_Y + (position.row * VERTICAL_SPACING)
        },
        metadata: {
          ...node.metadata,
          level: position.row,
          order: position.row * 100 + position.col
        }
      };
    });
    
    console.log('🏗️ Layout complexo aplicado:', organizedNodes.length, 'nós');
    return organizedNodes;
  }
  
  /**
   * Otimiza ordem dos nós dentro de cada nível
   */
  private static optimizeNodeOrderInLevels(
    nodesByLevel: Map<number, AINode[]>,
    edges: AIEdge[],
    connectionAnalysis: Map<string, ConnectionAnalysis>
  ): Map<number, AINode[]> {
    const optimized = new Map<number, AINode[]>();
    
    // Construir mapa de adjacências para considerar conexões diretas
    const adjacencyMap = new Map<string, Set<string>>();
    edges.forEach(edge => {
      if (!adjacencyMap.has(edge.from)) {
        adjacencyMap.set(edge.from, new Set());
      }
      if (!adjacencyMap.has(edge.to)) {
        adjacencyMap.set(edge.to, new Set());
      }
      adjacencyMap.get(edge.from)!.add(edge.to);
      adjacencyMap.get(edge.to)!.add(edge.from);
    });
    
    nodesByLevel.forEach((nodes, level) => {
      // Ordenar por centralidade e considerar conexões com nível anterior/posterior
      const sorted = nodes.sort((a, b) => {
        const aAnalysis = connectionAnalysis.get(a.id) || { incoming: 0, outgoing: 0, centrality: 0 };
        const bAnalysis = connectionAnalysis.get(b.id) || { incoming: 0, outgoing: 0, centrality: 0 };
        
        // Fator primário: centralidade
        const centralityDiff = bAnalysis.centrality - aAnalysis.centrality;
        if (Math.abs(centralityDiff) > 0.1) {
          return centralityDiff;
        }
        
        // Fator secundário: conexões com níveis adjacentes
        const aConnections = adjacencyMap.get(a.id)?.size || 0;
        const bConnections = adjacencyMap.get(b.id)?.size || 0;
        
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
    connectionAnalysis: Map<string, ConnectionAnalysis>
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
  
  /**
   * Otimiza posições para evitar sobreposições - VERSÃO MELHORADA
   */
  static optimizePositions(nodes: AINode[], edges?: AIEdge[]): AINode[] {
    console.log('🔧 Iniciando otimização avançada de posições...');
    
    let optimizedNodes = [...nodes];
    
    // 1. Aplicar espaçamento inteligente baseado no tipo de forma
    optimizedNodes = this.applyIntelligentSpacing(optimizedNodes, edges || []);
    
    // 2. Corrigir sobreposições específicas dos triângulos
    optimizedNodes = this.fixTriangleOverlaps(optimizedNodes);
    
    // 3. Resolver sobreposições gerais remanescentes
    optimizedNodes = this.resolveGeneralOverlaps(optimizedNodes);
    
    // 4. Validação final
    const validation = this.validateLayout(optimizedNodes);
    if (!validation.isValid) {
      console.warn('⚠️ Ainda existem problemas após otimização:', validation.issues);
      // Tentar uma última correção agressiva
      optimizedNodes = this.aggressiveOverlapCorrection(optimizedNodes);
    }
    
    console.log('✅ Otimização avançada de posições concluída');
    return optimizedNodes;
  }
  
  /**
   * Aplicar espaçamento inteligente baseado no tipo de forma
   */
  private static applyIntelligentSpacing(nodes: AINode[], edges: AIEdge[]): AINode[] {
    const SHAPE_SPACING = {
      triangle: 140,  // Triângulos precisam de mais espaço
      circle: 100,    // Círculos médio espaçamento
      ellipse: 100,   // Elipses médio espaçamento
      square: 90      // Quadrados menor espaçamento
    };
    
    const optimizedNodes = [...nodes];
    
    // Analisar conectividade para entender o fluxo
    const connectionMap = this.buildConnectionMap(edges);
    
    // Detectar clusters de formas considerando as conexões
    const clusters = this.detectFormClusters(nodes, connectionMap);
    
    clusters.forEach(cluster => {
      if (cluster.hasTriangle && cluster.nodes.length > 1) {
        // Redistribuir nós no cluster com espaçamento adequado baseado nas conexões
        this.redistributeCluster(cluster, optimizedNodes, SHAPE_SPACING, connectionMap);
      }
    });
    
    return optimizedNodes;
  }
  
  /**
   * Detectar agrupamentos de formas próximas
   */
  private static detectFormClusters(nodes: AINode[], connectionMap?: Map<string, Set<string>>): ClusterInfo[] {
    const CLUSTER_THRESHOLD = 150;
    const clusters: ClusterInfo[] = [];
    const processed = new Set<string>();
    
    nodes.forEach(node => {
      if (processed.has(node.id)) return;
      
      const cluster: ClusterInfo = {
        centerNode: node,
        nodes: [node],
        hasTriangle: node.type === 'triangle',
        boundingBox: {
          minX: node.position.x,
          maxX: node.position.x,
          minY: node.position.y,
          maxY: node.position.y
        }
      };
      
      // Encontrar nós próximos considerando tanto distância quanto conexões
      nodes.forEach(otherNode => {
        if (otherNode.id === node.id || processed.has(otherNode.id)) return;
        
        const distance = this.calculateDistance(node.position, otherNode.position);
        const areConnected = connectionMap ? 
          (connectionMap.get(node.id)?.has(otherNode.id) || connectionMap.get(otherNode.id)?.has(node.id)) : 
          false;
        
        // Incluir no cluster se estiver próximo OU se estiver conectado
        if (distance < CLUSTER_THRESHOLD || (areConnected && distance < CLUSTER_THRESHOLD * 1.5)) {
          cluster.nodes.push(otherNode);
          if (otherNode.type === 'triangle') {
            cluster.hasTriangle = true;
          }
          
          // Atualizar bounding box
          cluster.boundingBox.minX = Math.min(cluster.boundingBox.minX, otherNode.position.x);
          cluster.boundingBox.maxX = Math.max(cluster.boundingBox.maxX, otherNode.position.x);
          cluster.boundingBox.minY = Math.min(cluster.boundingBox.minY, otherNode.position.y);
          cluster.boundingBox.maxY = Math.max(cluster.boundingBox.maxY, otherNode.position.y);
        }
      });
      
      if (cluster.nodes.length > 1) {
        clusters.push(cluster);
        cluster.nodes.forEach(n => processed.add(n.id));
      }
    });
    
    return clusters;
  }
  
  /**
   * Construir mapa de conexões entre nós
   */
  private static buildConnectionMap(edges: AIEdge[]): Map<string, Set<string>> {
    const connectionMap = new Map<string, Set<string>>();
    
    edges.forEach(edge => {
      // Adicionar conexão bidirecional
      if (!connectionMap.has(edge.from)) {
        connectionMap.set(edge.from, new Set());
      }
      if (!connectionMap.has(edge.to)) {
        connectionMap.set(edge.to, new Set());
      }
      
      connectionMap.get(edge.from)!.add(edge.to);
      connectionMap.get(edge.to)!.add(edge.from);
    });
    
    return connectionMap;
  }
  
  /**
   * Redistribuir nós em um cluster com espaçamento adequado
   */
  private static redistributeCluster(
    cluster: ClusterInfo, 
    nodes: AINode[], 
    shapeSpacing: Record<string, number>,
    connectionMap?: Map<string, Set<string>>
  ): void {
    const centerX = (cluster.boundingBox.minX + cluster.boundingBox.maxX) / 2;
    const centerY = (cluster.boundingBox.minY + cluster.boundingBox.maxY) / 2;
    
    // Ordenar nós por importância e conexões
    const sortedNodes = cluster.nodes.sort((a, b) => {
      const aWeight = this.getNodeImportanceWeight(a);
      const bWeight = this.getNodeImportanceWeight(b);
      
      // Fator primário: importância do tipo de nó
      const importanceDiff = bWeight - aWeight;
      if (importanceDiff !== 0) return importanceDiff;
      
      // Fator secundário: número de conexões
      const aConnections = connectionMap?.get(a.id)?.size || 0;
      const bConnections = connectionMap?.get(b.id)?.size || 0;
      return bConnections - aConnections;
    });
    
    // Redistribuir em padrão circular ou linear baseado na quantidade
    if (sortedNodes.length <= 3) {
      this.redistributeLinear(sortedNodes, nodes, centerX, centerY, shapeSpacing);
    } else {
      this.redistributeCircular(sortedNodes, nodes, centerX, centerY, shapeSpacing);
    }
  }
  
  /**
   * Redistribuição linear para poucos nós
   */
  private static redistributeLinear(
    clusterNodes: AINode[], 
    allNodes: AINode[], 
    centerX: number, 
    centerY: number,
    shapeSpacing: Record<string, number>
  ): void {
    const VERTICAL_SPACING = 150;
    
    clusterNodes.forEach((node, index) => {
      const nodeIndex = allNodes.findIndex(n => n.id === node.id);
      if (nodeIndex !== -1) {
        const spacing = shapeSpacing[node.type] || 100;
        
        allNodes[nodeIndex] = {
          ...allNodes[nodeIndex],
          position: {
            x: centerX + (index - 1) * spacing,
            y: centerY + (index * VERTICAL_SPACING)
          }
        };
      }
    });
  }
  
  /**
   * Redistribuição circular para muitos nós
   */
  private static redistributeCircular(
    clusterNodes: AINode[], 
    allNodes: AINode[], 
    centerX: number, 
    centerY: number,
    shapeSpacing: Record<string, number>
  ): void {
    const radius = 120;
    const angleStep = (2 * Math.PI) / clusterNodes.length;
    
    clusterNodes.forEach((node, index) => {
      const nodeIndex = allNodes.findIndex(n => n.id === node.id);
      if (nodeIndex !== -1) {
        const angle = index * angleStep;
        const adjustedRadius = radius + (shapeSpacing[node.type] || 100) / 2;
        
        allNodes[nodeIndex] = {
          ...allNodes[nodeIndex],
          position: {
            x: Math.round(centerX + Math.cos(angle) * adjustedRadius),
            y: Math.round(centerY + Math.sin(angle) * adjustedRadius)
          }
        };
      }
    });
  }
  
  /**
   * Corrigir sobreposições específicas dos triângulos
   */
  private static fixTriangleOverlaps(nodes: AINode[]): AINode[] {
    const TRIANGLE_BUFFER = 120; // Espaço extra para triângulos
    const optimizedNodes = [...nodes];
    
    // Identificar triângulos (nós de decisão)
    const triangleNodes = optimizedNodes.filter(node => 
      node.type === 'triangle' || node.metadata?.category === 'decision'
    );
    
    // Para cada triângulo, verificar e ajustar posições próximas
    triangleNodes.forEach(triangleNode => {
      optimizedNodes.forEach((otherNode, otherIndex) => {
        if (otherNode.id === triangleNode.id) return; // Pular o próprio triângulo
        
        const distance = this.calculateDistance(triangleNode.position, otherNode.position);
        const requiredDistance = TRIANGLE_BUFFER;
        
        if (distance < requiredDistance) {
          console.log(`🔧 Corrigindo sobreposição: triângulo ${triangleNode.id} com ${otherNode.id}`);
          
          // Calcular nova posição para o nó que está sobreposto
          const angle = Math.atan2(
            otherNode.position.y - triangleNode.position.y,
            otherNode.position.x - triangleNode.position.x
          );
          
          // Aplicar correção com espaçamento adequado
          optimizedNodes[otherIndex] = {
            ...otherNode,
            position: {
              x: Math.round(triangleNode.position.x + Math.cos(angle) * requiredDistance),
              y: Math.round(triangleNode.position.y + Math.sin(angle) * requiredDistance)
            }
          };
        }
      });
    });
    
    return optimizedNodes;
  }
  
  /**
   * Resolver sobreposições gerais remanescentes
   */
  private static resolveGeneralOverlaps(nodes: AINode[]): AINode[] {
    const MINIMUM_DISTANCE = 80;
    const optimizedNodes = [...nodes];
    
    // Múltiplas passadas para resolver sobreposições
    for (let pass = 0; pass < 3; pass++) {
      let hasOverlaps = false;
      
      for (let i = 0; i < optimizedNodes.length; i++) {
        for (let j = i + 1; j < optimizedNodes.length; j++) {
          const nodeA = optimizedNodes[i];
          const nodeB = optimizedNodes[j];
          
          const distance = this.calculateDistance(nodeA.position, nodeB.position);
          
          if (distance < MINIMUM_DISTANCE && distance > 0) {
            hasOverlaps = true;
            
            // Calcular direção para afastar
            const angle = Math.atan2(
              nodeB.position.y - nodeA.position.y,
              nodeB.position.x - nodeA.position.x
            );
            
            // Afastar ambos os nós
            const pushDistance = (MINIMUM_DISTANCE - distance) / 2;
            
            optimizedNodes[i] = {
              ...nodeA,
              position: {
                x: Math.round(nodeA.position.x - Math.cos(angle) * pushDistance),
                y: Math.round(nodeA.position.y - Math.sin(angle) * pushDistance)
              }
            };
            
            optimizedNodes[j] = {
              ...nodeB,
              position: {
                x: Math.round(nodeB.position.x + Math.cos(angle) * pushDistance),
                y: Math.round(nodeB.position.y + Math.sin(angle) * pushDistance)
              }
            };
          }
        }
      }
      
      if (!hasOverlaps) break;
    }
    
    return optimizedNodes;
  }
  
  /**
   * Correção agressiva final para casos problemáticos
   */
  private static aggressiveOverlapCorrection(nodes: AINode[]): AINode[] {
    const FORCE_DISTANCE = 100;
    const optimizedNodes = [...nodes];
    
    for (let i = 0; i < optimizedNodes.length; i++) {
      for (let j = i + 1; j < optimizedNodes.length; j++) {
        const nodeA = optimizedNodes[i];
        const nodeB = optimizedNodes[j];
        
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        
        if (distance < FORCE_DISTANCE) {
          const angle = Math.atan2(
            nodeB.position.y - nodeA.position.y,
            nodeB.position.x - nodeA.position.x
          );
          
          optimizedNodes[j] = {
            ...nodeB,
            position: {
              x: Math.round(nodeA.position.x + Math.cos(angle) * FORCE_DISTANCE),
              y: Math.round(nodeA.position.y + Math.sin(angle) * FORCE_DISTANCE)
            }
          };
        }
      }
    }
    
    return optimizedNodes;
  }
  
  /**
   * Calcular peso de importância do nó
   */
  private static getNodeImportanceWeight(node: AINode): number {
    if (node.type === 'triangle' || node.metadata?.category === 'decision') return 100;
    if (node.metadata?.category === 'start') return 90;
    if (node.metadata?.category === 'end') return 80;
    return 50;
  }
  
  /**
   * Calcular distância entre duas posições
   */
  private static calculateDistance(pos1: Position, pos2: Position): number {
    return Math.sqrt(
      Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
    );
  }
  
  /**
   * Calcula métricas do layout
   */
  private static calculateLayoutMetrics(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ) {
    const maxLevel = Math.max(...Array.from(levels.values()));
    const branchingFactor = FlowAnalyzer.calculateBranchingFactor ? 
      FlowAnalyzer.calculateBranchingFactor(nodes, edges) : 
      this.calculateBranchingFactorBasic(nodes, edges);
    
    return {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      branchingFactor: Math.round(branchingFactor * 100) / 100,
      maxLevel: maxLevel + 1 // +1 porque começamos do 0
    };
  }

  /**
   * Cálculo básico de fator de ramificação quando FlowAnalyzer.calculateBranchingFactor não existe
   */
  private static calculateBranchingFactorBasic(nodes: AINode[], edges: AIEdge[]): number {
    if (nodes.length === 0) return 0;
    
    const outgoingCounts = nodes.map(node => 
      edges.filter(edge => edge.from === node.id).length
    );
    
    const totalOutgoing = outgoingCounts.reduce((sum, count) => sum + count, 0);
    return totalOutgoing / nodes.length;
  }
  
  /**
   * Valida layout gerado
   */
  static validateLayout(nodes: AINode[]): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];
    
    // Verificar posições válidas
    nodes.forEach(node => {
      if (node.position.x < 0 || node.position.y < 0) {
        issues.push(`Nó ${node.id} tem posição negativa`);
      }
    });
    
    // Verificar sobreposições significativas
    const OVERLAP_THRESHOLD = 60; // Reduzido para ser mais rigoroso
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        
        if (distance < OVERLAP_THRESHOLD) {
          issues.push(`Nós ${nodeA.id} e ${nodeB.id} estão muito próximos (${Math.round(distance)}px)`);
        }
      }
    }
    
    return {
      isValid: issues.length === 0,
      issues
    };
  }
}

// Tipos auxiliares para as novas funcionalidades
interface Position {
  x: number;
  y: number;
}

interface ClusterInfo {
  centerNode: AINode;
  nodes: AINode[];
  hasTriangle: boolean;
  boundingBox: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}