// services/ai/flowAnalyzer.ts - Análise de estrutura de fluxo

import type { AINode, AIEdge, ConnectionAnalysis } from './types';

/**
 * Analisador de estruturas de fluxo
 */
export class FlowAnalyzer {
  
  /**
   * Detecta o tipo de fluxo baseado na estrutura
   */
  static detectFlowType(nodes: AINode[], edges: AIEdge[]): 'linear' | 'branched' | 'complex' {
    const decisionNodes = nodes.filter(n => n.metadata.category === 'decision').length;
    const branchingFactor = this.calculateBranchingFactor(nodes, edges);
    
    if (decisionNodes === 0 && branchingFactor <= 1.2) {
      return 'linear'; // Fluxo sequencial simples
    } else if (decisionNodes <= 2 && branchingFactor <= 2) {
      return 'branched'; // Fluxo com algumas bifurcações
    } else {
      return 'complex'; // Fluxo complexo com múltiplas ramificações
    }
  }
  
  /**
   * Calcula fator de ramificação médio
   */
  static calculateBranchingFactor(nodes: AINode[], edges: AIEdge[]): number {
    const outgoingCounts = nodes.map(node => {
      return edges.filter(edge => edge.from === node.id).length;
    });
    
    const totalOutgoing = outgoingCounts.reduce((sum, count) => sum + count, 0);
    return nodes.length > 0 ? totalOutgoing / nodes.length : 0;
  }
  
  /**
   * Constrói grafo de dependências
   */
  static buildDependencyGraph(nodes: AINode[], edges: AIEdge[]): Map<string, Set<string>> {
    const graph = new Map<string, Set<string>>();
    
    // Inicializar todos os nós
    nodes.forEach(node => {
      graph.set(node.id, new Set<string>());
    });
    
    // Adicionar dependências (edges)
    edges.forEach(edge => {
      const dependencies = graph.get(edge.to) || new Set<string>();
      dependencies.add(edge.from);
      graph.set(edge.to, dependencies);
    });
    
    return graph;
  }
  
  /**
   * Calcula níveis hierárquicos dos nós
   */
  static calculateNodeLevels(graph: Map<string, Set<string>>): Map<string, number> {
    const levels = new Map<string, number>();
    const visited = new Set<string>();
    
    // Função recursiva para calcular nível
    const calculateLevel = (nodeId: string): number => {
      if (levels.has(nodeId)) {
        return levels.get(nodeId)!;
      }
      
      if (visited.has(nodeId)) {
        // Ciclo detectado, usar nível padrão
        return 0;
      }
      
      visited.add(nodeId);
      
      const dependencies = graph.get(nodeId) || new Set<string>();
      
      if (dependencies.size === 0) {
        // Nó inicial (sem dependências)
        levels.set(nodeId, 0);
        return 0;
      }
      
      // Nível = maior nível das dependências + 1
      const maxDependencyLevel = Math.max(
        ...Array.from(dependencies).map(dep => calculateLevel(dep))
      );
      
      const nodeLevel = maxDependencyLevel + 1;
      levels.set(nodeId, nodeLevel);
      
      visited.delete(nodeId);
      return nodeLevel;
    };
    
    // Calcular níveis para todos os nós
    graph.forEach((_, nodeId) => {
      calculateLevel(nodeId);
    });
    
    return levels;
  }
  
  /**
   * Analisa padrões de conectividade para otimizar posicionamento
   */
  static analyzeConnections(nodes: AINode[], edges: AIEdge[]): Map<string, ConnectionAnalysis> {
    const analysis = new Map<string, ConnectionAnalysis>();
    
    // Inicializar análise para todos os nós
    nodes.forEach(node => {
      analysis.set(node.id, { incoming: 0, outgoing: 0, centrality: 0 });
    });
    
    // Contar conexões de entrada e saída
    edges.forEach(edge => {
      const sourceAnalysis = analysis.get(edge.from);
      const targetAnalysis = analysis.get(edge.to);
      
      if (sourceAnalysis) sourceAnalysis.outgoing++;
      if (targetAnalysis) targetAnalysis.incoming++;
    });
    
    // Calcular centralidade (importância do nó na rede)
    analysis.forEach((data, nodeId) => {
      const node = nodes.find(n => n.id === nodeId);
      const baseWeight = (data.incoming + data.outgoing) / 2;

      // Aplicar peso adicional baseado no tipo de nó
      let typeMultiplier = 1.0;
      if (node?.metadata.category === 'decision') {
        typeMultiplier = 1.3; // Nós de decisão são mais importantes
      } else if (node?.metadata.category === 'start' || node?.metadata.category === 'end') {
        typeMultiplier = 1.1; // Início e fim têm peso ligeiramente maior
      }

      data.centrality = baseWeight * typeMultiplier;
    });
    
    return analysis;
  }
  
  /**
   * Detecta clusters de nós fortemente conectados
   */
  static detectClusters(nodes: AINode[], edges: AIEdge[]): string[][] {
    const visited = new Set<string>();
    const clusters: string[][] = [];
    
    // Construir grafo de adjacência (bidirecional para clusters)
    const adjacencyList = new Map<string, Set<string>>();
    nodes.forEach(node => {
      adjacencyList.set(node.id, new Set<string>());
    });
    
    edges.forEach(edge => {
      adjacencyList.get(edge.from)?.add(edge.to);
      adjacencyList.get(edge.to)?.add(edge.from); // Bidirecional para clusters
    });
    
    // DFS para encontrar componentes conectados
    const dfs = (nodeId: string, currentCluster: string[]) => {
      if (visited.has(nodeId)) return;
      
      visited.add(nodeId);
      currentCluster.push(nodeId);
      
      const neighbors = adjacencyList.get(nodeId) || new Set<string>();
      neighbors.forEach(neighbor => {
        if (!visited.has(neighbor)) {
          dfs(neighbor, currentCluster);
        }
      });
    };
    
    // Encontrar todos os clusters
    nodes.forEach(node => {
      if (!visited.has(node.id)) {
        const cluster: string[] = [];
        dfs(node.id, cluster);
        if (cluster.length > 0) {
          clusters.push(cluster);
        }
      }
    });
    
    return clusters;
  }
  
  /**
   * Analisa caminhos críticos no grafo
   */
  static analyzeEdgePaths(nodes: AINode[], edges: AIEdge[]): Map<string, number> {
    const pathWeights = new Map<string, number>();
    
    // Inicializar pesos
    nodes.forEach(node => {
      pathWeights.set(node.id, 0);
    });
    
    // Encontrar nós de início (sem entrada)
    const startNodes = nodes.filter(node => 
      !edges.some(edge => edge.to === node.id)
    );
    
    // Calcular peso dos caminhos usando DFS
    const calculatePathWeight = (nodeId: string, visited: Set<string>): number => {
      if (visited.has(nodeId)) return 0; // Evitar ciclos
      
      visited.add(nodeId);
      
      const outgoingEdges = edges.filter(edge => edge.from === nodeId);
      if (outgoingEdges.length === 0) {
        // Nó final
        pathWeights.set(nodeId, 1);
        return 1;
      }
      
      // Calcular peso baseado nos caminhos subsequentes
      let maxSubsequentWeight = 0;
      outgoingEdges.forEach(edge => {
        const weight = calculatePathWeight(edge.to, new Set(visited));
        maxSubsequentWeight = Math.max(maxSubsequentWeight, weight);
      });
      
      const nodeWeight = 1 + maxSubsequentWeight;
      pathWeights.set(nodeId, nodeWeight);
      return nodeWeight;
    };
    
    // Calcular para todos os nós de início
    startNodes.forEach(startNode => {
      calculatePathWeight(startNode.id, new Set<string>());
    });
    
    return pathWeights;
  }
  
  /**
   * Agrupa nós por nível
   */
  static groupNodesByLevel(nodes: AINode[], levels: Map<string, number>): Map<number, AINode[]> {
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
   * Valida integridade do grafo
   */
  static validateGraphIntegrity(nodes: AINode[], edges: AIEdge[]): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Validar referências de edges
    const nodeIds = new Set(nodes.map(n => n.id));
    edges.forEach(edge => {
      if (!nodeIds.has(edge.from)) {
        errors.push(`Edge referencia nó inexistente como origem: ${edge.from}`);
      }
      if (!nodeIds.has(edge.to)) {
        errors.push(`Edge referencia nó inexistente como destino: ${edge.to}`);
      }
    });
    
    // Verificar nós isolados
    const connectedNodes = new Set<string>();
    edges.forEach(edge => {
      connectedNodes.add(edge.from);
      connectedNodes.add(edge.to);
    });
    
    const isolatedNodes = nodes.filter(node => !connectedNodes.has(node.id));
    if (isolatedNodes.length > 0) {
      warnings.push(`${isolatedNodes.length} nó(s) isolado(s) encontrado(s)`);
    }
    
    // Verificar múltiplos nós de início/fim
    const startNodes = nodes.filter(n => n.metadata.category === 'start');
    const endNodes = nodes.filter(n => n.metadata.category === 'end');
    
    if (startNodes.length === 0) {
      warnings.push('Nenhum nó de início encontrado');
    }
    if (startNodes.length > 1) {
      warnings.push(`Múltiplos nós de início encontrados: ${startNodes.length}`);
    }
    if (endNodes.length === 0) {
      warnings.push('Nenhum nó de fim encontrado');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}