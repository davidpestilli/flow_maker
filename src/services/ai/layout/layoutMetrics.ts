// services/ai/layout/layoutMetrics.ts - Calculadora de Métricas de Layout

import { FlowAnalyzer } from '../flowAnalyzer';
import type { AINode, AIEdge } from '../types';

/**
 * Componente responsável pelo cálculo de métricas de layout
 */
export class LayoutMetrics {
  
  /**
   * Calcula métricas completas do layout
   */
  static calculateLayoutMetrics(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ) {
    const basicMetrics = this.calculateBasicMetrics(nodes, edges, levels);
    const qualityMetrics = this.calculateQualityMetrics(nodes, edges);
    const distributionMetrics = this.calculateDistributionMetrics(nodes);
    const connectivityMetrics = this.calculateConnectivityMetrics(nodes, edges);
    
    return {
      ...basicMetrics,
      ...qualityMetrics,
      ...distributionMetrics,
      ...connectivityMetrics,
      overallScore: this.calculateOverallScore({
        ...basicMetrics,
        ...qualityMetrics,
        ...distributionMetrics,
        ...connectivityMetrics
      })
    };
  }
  
  /**
   * Calcula métricas básicas
   */
  private static calculateBasicMetrics(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>
  ) {
    const maxLevel = Math.max(...Array.from(levels.values()));
    const branchingFactor = FlowAnalyzer.calculateBranchingFactor(nodes, edges);
    
    return {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      branchingFactor: Math.round(branchingFactor * 100) / 100,
      maxLevel: maxLevel + 1, // +1 porque começamos do 0
      avgNodesPerLevel: Math.round((nodes.length / (maxLevel + 1)) * 100) / 100
    };
  }
  
  /**
   * Calcula métricas de qualidade do layout
   */
  private static calculateQualityMetrics(nodes: AINode[], edges: AIEdge[]) {
    const overlapCount = this.calculateOverlapCount(nodes);
    const alignmentScore = this.calculateAlignmentScore(nodes);
    const spacingConsistency = this.calculateSpacingConsistency(nodes);
    const visualBalance = this.calculateVisualBalance(nodes);
    const edgeComplexity = this.calculateEdgeComplexity(edges);
    
    return {
      overlapCount,
      alignmentScore: Math.round(alignmentScore * 100) / 100,
      spacingConsistency: Math.round(spacingConsistency * 100) / 100,
      visualBalance: Math.round(visualBalance * 100) / 100,
      edgeComplexity: Math.round(edgeComplexity * 100) / 100
    };
  }
  
  /**
   * Calcula métricas de distribuição espacial
   */
  private static calculateDistributionMetrics(nodes: AINode[]) {
    if (nodes.length < 2) {
      return {
        layoutArea: 0,
        density: 0,
        aspectRatio: 1,
        centerOfMass: { x: 0, y: 0 }
      };
    }
    
    const positions = nodes.map(n => n.position);
    const minX = Math.min(...positions.map(p => p.x));
    const maxX = Math.max(...positions.map(p => p.x));
    const minY = Math.min(...positions.map(p => p.y));
    const maxY = Math.max(...positions.map(p => p.y));
    
    const width = maxX - minX;
    const height = maxY - minY;
    const layoutArea = width * height;
    const density = layoutArea > 0 ? nodes.length / layoutArea : 0;
    const aspectRatio = width > 0 ? height / width : 1;
    
    // Centro de massa
    const centerOfMass = {
      x: positions.reduce((sum, p) => sum + p.x, 0) / positions.length,
      y: positions.reduce((sum, p) => sum + p.y, 0) / positions.length
    };
    
    return {
      layoutArea: Math.round(layoutArea),
      density: Math.round(density * 1000000) / 1000000, // 6 casas decimais
      aspectRatio: Math.round(aspectRatio * 100) / 100,
      centerOfMass: {
        x: Math.round(centerOfMass.x),
        y: Math.round(centerOfMass.y)
      }
    };
  }
  
  /**
   * Calcula métricas de conectividade
   */
  private static calculateConnectivityMetrics(nodes: AINode[], edges: AIEdge[]) {
    const connectivityMatrix = this.buildConnectivityMatrix(nodes, edges);
    const pathMetrics = this.calculatePathMetrics(connectivityMatrix);
    const clusteringCoefficient = this.calculateClusteringCoefficient(nodes, edges);
    
    return {
      connectivity: Math.round(connectivityMatrix.density * 100) / 100,
      avgPathLength: Math.round(pathMetrics.avgPath * 100) / 100,
      maxPathLength: pathMetrics.maxPath,
      clusteringCoefficient: Math.round(clusteringCoefficient * 100) / 100
    };
  }
  
  /**
   * Calcula número de sobreposições
   */
  private static calculateOverlapCount(nodes: AINode[]): number {
    const OVERLAP_THRESHOLD = 60;
    let overlapCount = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const distance = this.calculateDistance(nodes[i].position, nodes[j].position);
        if (distance < OVERLAP_THRESHOLD) {
          overlapCount++;
        }
      }
    }
    
    return overlapCount;
  }
  
  /**
   * Calcula pontuação de alinhamento
   */
  private static calculateAlignmentScore(nodes: AINode[]): number {
    if (nodes.length < 2) return 1;
    
    const ALIGNMENT_TOLERANCE = 20;
    let alignedPairs = 0;
    let totalPairs = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        totalPairs++;
        
        // Verificar alinhamento horizontal ou vertical
        const horizontallyAligned = Math.abs(nodeA.position.y - nodeB.position.y) <= ALIGNMENT_TOLERANCE;
        const verticallyAligned = Math.abs(nodeA.position.x - nodeB.position.x) <= ALIGNMENT_TOLERANCE;
        
        if (horizontallyAligned || verticallyAligned) {
          alignedPairs++;
        }
      }
    }
    
    return totalPairs > 0 ? alignedPairs / totalPairs : 0;
  }
  
  /**
   * Calcula consistência do espaçamento
   */
  private static calculateSpacingConsistency(nodes: AINode[]): number {
    if (nodes.length < 3) return 1;
    
    const distances: number[] = [];
    
    // Calcular distâncias entre nós adjacentes (ordenados por Y)
    const sortedNodes = [...nodes].sort((a, b) => a.position.y - b.position.y);
    
    for (let i = 0; i < sortedNodes.length - 1; i++) {
      const distance = this.calculateDistance(
        sortedNodes[i].position, 
        sortedNodes[i + 1].position
      );
      distances.push(distance);
    }
    
    if (distances.length === 0) return 1;
    
    // Calcular coeficiente de variação
    const mean = distances.reduce((sum, d) => sum + d, 0) / distances.length;
    const variance = distances.reduce((sum, d) => sum + Math.pow(d - mean, 2), 0) / distances.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = mean > 0 ? stdDev / mean : 0;
    
    // Converter para pontuação (quanto menor a variação, melhor)
    return Math.max(0, 1 - coefficientOfVariation);
  }
  
  /**
   * Calcula equilíbrio visual
   */
  private static calculateVisualBalance(nodes: AINode[]): number {
    if (nodes.length < 2) return 1;
    
    const positions = nodes.map(n => n.position);
    const centerX = positions.reduce((sum, p) => sum + p.x, 0) / positions.length;
    const centerY = positions.reduce((sum, p) => sum + p.y, 0) / positions.length;
    
    // Calcular momentos em relação ao centro
    let leftWeight = 0, rightWeight = 0, topWeight = 0, bottomWeight = 0;
    
    positions.forEach(pos => {
      if (pos.x < centerX) leftWeight += (centerX - pos.x);
      else rightWeight += (pos.x - centerX);
      
      if (pos.y < centerY) topWeight += (centerY - pos.y);
      else bottomWeight += (pos.y - centerY);
    });
    
    // Calcular equilíbrio horizontal e vertical
    const totalHorizontal = leftWeight + rightWeight;
    const totalVertical = topWeight + bottomWeight;
    
    const horizontalBalance = totalHorizontal > 0 ? 
      1 - Math.abs(leftWeight - rightWeight) / totalHorizontal : 1;
    const verticalBalance = totalVertical > 0 ? 
      1 - Math.abs(topWeight - bottomWeight) / totalVertical : 1;
    
    return (horizontalBalance + verticalBalance) / 2;
  }
  
  /**
   * Constrói matriz de conectividade
   */
  private static buildConnectivityMatrix(nodes: AINode[], edges: AIEdge[]) {
    const nodeIds = nodes.map(n => n.id);
    const matrix: boolean[][] = nodes.map(() => nodes.map(() => false));
    
    edges.forEach(edge => {
      const fromIndex = nodeIds.indexOf(edge.from);
      const toIndex = nodeIds.indexOf(edge.to);
      
      if (fromIndex !== -1 && toIndex !== -1) {
        matrix[fromIndex][toIndex] = true;
      }
    });
    
    const totalConnections = edges.length;
    const maxPossibleConnections = nodes.length * (nodes.length - 1);
    const density = maxPossibleConnections > 0 ? totalConnections / maxPossibleConnections : 0;
    
    return { matrix, density };
  }
  
  /**
   * Calcula métricas de caminho
   */
  private static calculatePathMetrics(connectivityMatrix: { matrix: boolean[][]; density: number }) {
    const { matrix } = connectivityMatrix;
    const n = matrix.length;
    
    if (n === 0) return { avgPath: 0, maxPath: 0 };
    
    // Floyd-Warshall para encontrar caminhos mais curtos
    const dist: number[][] = matrix.map(row => 
      row.map(connected => connected ? 1 : Infinity)
    );
    
    // Diagonal principal = 0
    for (let i = 0; i < n; i++) {
      dist[i][i] = 0;
    }
    
    // Floyd-Warshall
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
          }
        }
      }
    }
    
    // Calcular estatísticas
    let totalPath = 0;
    let maxPath = 0;
    let validPaths = 0;
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j && dist[i][j] !== Infinity) {
          totalPath += dist[i][j];
          maxPath = Math.max(maxPath, dist[i][j]);
          validPaths++;
        }
      }
    }
    
    const avgPath = validPaths > 0 ? totalPath / validPaths : 0;
    
    return { avgPath, maxPath };
  }
  
  /**
   * Calcula coeficiente de agrupamento
   */
  private static calculateClusteringCoefficient(nodes: AINode[], edges: AIEdge[]): number {
    if (nodes.length < 3) return 0;
    
    const nodeIds = nodes.map(n => n.id);
    const neighbors = new Map<string, Set<string>>();
    
    // Construir lista de vizinhos
    nodeIds.forEach(id => neighbors.set(id, new Set()));
    
    edges.forEach(edge => {
      neighbors.get(edge.from)?.add(edge.to);
      neighbors.get(edge.to)?.add(edge.from);
    });
    
    let totalCoefficient = 0;
    let validNodes = 0;
    
    nodeIds.forEach(nodeId => {
      const nodeNeighbors = Array.from(neighbors.get(nodeId) || []);
      const degree = nodeNeighbors.length;
      
      if (degree < 2) return; // Precisa de pelo menos 2 vizinhos
      
      // Contar conexões entre vizinhos
      let connections = 0;
      for (let i = 0; i < nodeNeighbors.length; i++) {
        for (let j = i + 1; j < nodeNeighbors.length; j++) {
          if (neighbors.get(nodeNeighbors[i])?.has(nodeNeighbors[j])) {
            connections++;
          }
        }
      }
      
      const possibleConnections = (degree * (degree - 1)) / 2;
      const coefficient = possibleConnections > 0 ? connections / possibleConnections : 0;
      
      totalCoefficient += coefficient;
      validNodes++;
    });
    
    return validNodes > 0 ? totalCoefficient / validNodes : 0;
  }
  
  /**
   * Calcula pontuação geral do layout
   */
  private static calculateOverallScore(metrics: any): number {
    // Pesos para diferentes aspectos
    const weights = {
      quality: 0.4,    // Sobreposições, alinhamento, espaçamento
      distribution: 0.3, // Distribuição espacial e equilíbrio
      connectivity: 0.2, // Métricas de conectividade
      basic: 0.1        // Métricas básicas
    };
    
    // Normalizar métricas (0-1)
    const qualityScore = Math.max(0, 1 - (metrics.overlapCount / Math.max(1, metrics.totalNodes))) *
                        metrics.alignmentScore * metrics.spacingConsistency * metrics.visualBalance;
    
    const distributionScore = Math.min(1, metrics.density * 1000) * 
                             Math.max(0, 1 - Math.abs(metrics.aspectRatio - 1));
    
    const connectivityScore = Math.min(1, metrics.connectivity * 2) * 
                             Math.max(0, 1 - metrics.avgPathLength / 10);
    
    const basicScore = Math.min(1, metrics.totalNodes / 20) * 
                      Math.min(1, metrics.branchingFactor / 3);
    
    const overallScore = (
      qualityScore * weights.quality +
      distributionScore * weights.distribution +
      connectivityScore * weights.connectivity +
      basicScore * weights.basic
    ) * 100;
    
    return Math.round(Math.max(0, Math.min(100, overallScore)));
  }
  
  /**
   * Calcula complexidade das conexões
   */
  private static calculateEdgeComplexity(edges: AIEdge[]): number {
    if (edges.length === 0) return 0;
    
    // Contar cruzamentos de edges (simplificado)
    let crossings = 0;
    for (let i = 0; i < edges.length; i++) {
      for (let j = i + 1; j < edges.length; j++) {
        // Lógica simplificada - em implementação real seria mais complexa
        if (edges[i].from !== edges[j].from && edges[i].to !== edges[j].to) {
          crossings++;
        }
      }
    }
    
    // Normalizar baseado no número total de edges
    const maxPossibleCrossings = (edges.length * (edges.length - 1)) / 2;
    return maxPossibleCrossings > 0 ? crossings / maxPossibleCrossings : 0;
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