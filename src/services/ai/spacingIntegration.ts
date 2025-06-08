// services/ai/spacingIntegration.ts - Sistema integrado de correção de sobreposições

import { LayoutEngine } from './layoutEngine';
import { APIClient } from './apiClient';
import type { AIFlowchartResponse, AINode, AIEdge } from './types';

interface SpacingConfig {
  triangleBuffer: number;
  nodeSpacing: number;
  levelHeight: number;
  autoFix: boolean;
  preventOverlaps: boolean;
}

interface OverlapReport {
  hasOverlaps: boolean;
  totalOverlaps: number;
  triangleOverlaps: number;
  criticalOverlaps: Array<{
    nodeA: string;
    nodeB: string;
    distance: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }>;
  recommendations: string[];
}

/**
 * Sistema integrado para correção automática de sobreposições
 */
export class SpacingIntegrationSystem {
  private static instance: SpacingIntegrationSystem;
  private config: SpacingConfig;
  private debugMode: boolean = false;

  constructor(config?: Partial<SpacingConfig>) {
    this.config = {
      triangleBuffer: 150,
      nodeSpacing: 100,
      levelHeight: 120,
      autoFix: true,
      preventOverlaps: true,
      ...config
    };
  }

  static getInstance(config?: Partial<SpacingConfig>): SpacingIntegrationSystem {
    if (!SpacingIntegrationSystem.instance) {
      SpacingIntegrationSystem.instance = new SpacingIntegrationSystem(config);
    }
    return SpacingIntegrationSystem.instance;
  }

  /**
   * Atualiza configurações do sistema
   */
  updateConfig(newConfig: Partial<SpacingConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('🔧 Configurações de espaçamento atualizadas:', this.config);
  }

  /**
   * Ativa/desativa modo debug
   */
  setDebugMode(enabled: boolean): void {
    this.debugMode = enabled;
    if (enabled) {
      console.log('🐛 Modo debug de espaçamento ativado');
    }
  }

  /**
   * Processa fluxograma completo com correção de sobreposições
   */
  async processFlowchart(
    prompt: string, 
    options: any,
    forceApiCall: boolean = false
  ): Promise<AIFlowchartResponse> {
    console.log('🚀 Iniciando processamento completo do fluxograma...');
    
    try {
      // 1. Gerar fluxograma via IA ou mock
      let aiResponse: AIFlowchartResponse;
      
      if (forceApiCall) {
        const optimizedPrompt = APIClient.buildOptimizedPrompt(prompt, options);
        const apiResponse = await APIClient.callDeepSeekAPI(optimizedPrompt);
        aiResponse = this.parseAIResponse(apiResponse);
      } else {
        aiResponse = APIClient.generateMockResponse(prompt, options);
      }

      // 2. Pré-processamento com configurações atuais
      if (this.config.preventOverlaps) {
        aiResponse = this.preProcessNodes(aiResponse);
      }

      // 3. Aplicar layout engine otimizado com edges
      const optimizedNodes = LayoutEngine.applyHierarchicalLayout(
        aiResponse.nodes,
        aiResponse.edges // ← USANDO AIEdge aqui
      );

      // 4. Correção final se auto-fix habilitado
      const finalNodes = this.config.autoFix ? 
        this.applyFinalCorrections(optimizedNodes, aiResponse.edges) : // ← USANDO AIEdge aqui
        optimizedNodes;

      // 5. Gerar relatório de sobreposições
      const overlapReport = this.generateOverlapReport(finalNodes);
      
      if (this.debugMode) {
        this.logDebugInfo(aiResponse, finalNodes, overlapReport);
      }

      // 6. Exibir alertas se necessário
      this.showUserFeedback(overlapReport);

      return {
        ...aiResponse,
        nodes: finalNodes
      };

    } catch (error) {
      console.error('❌ Erro no processamento do fluxograma:', error);
      throw error;
    }
  }

  /**
   * Aplica correções finais baseadas na configuração
   */
  private applyFinalCorrections(nodes: AINode[], edges: AIEdge[]): AINode[] {
    console.log('✨ Aplicando correções finais...');
    
    let correctedNodes = [...nodes];
    const maxIterations = 3;
    
    for (let iteration = 0; iteration < maxIterations; iteration++) {
      const overlaps = this.detectOverlapsWithConfig(correctedNodes);
      
      if (overlaps.length === 0) {
        console.log(`✅ Todas as sobreposições resolvidas na iteração ${iteration + 1}`);
        break;
      }
      
      console.log(`🔄 Iteração ${iteration + 1}: corrigindo ${overlaps.length} sobreposições`);
      correctedNodes = this.resolveOverlapsWithConfig(correctedNodes, overlaps, edges); // ← USANDO AIEdge aqui
    }
    
    return correctedNodes;
  }

  /**
   * Resolve sobreposições usando configurações personalizadas e considerando conexões
   */
  private resolveOverlapsWithConfig(
    nodes: AINode[], 
    overlaps: Array<{nodeA: AINode, nodeB: AINode, distance: number, requiredDistance: number}>,
    edges: AIEdge[] // ← USANDO AIEdge aqui
  ): AINode[] {
    const resolvedNodes = [...nodes];
    
    // Construir mapa de conexões para decisões inteligentes
    const connectionMap = this.buildConnectionMap(edges); // ← USANDO AIEdge aqui
    
    overlaps.forEach(overlap => {
      const { nodeA, nodeB, requiredDistance } = overlap;
      
      // Priorizar mover nós baseado em:
      // 1. Tipo (não mover triângulos)
      // 2. Conectividade (não mover nós com muitas conexões)
      const nodeToMove = this.selectNodeToMove(nodeA, nodeB, connectionMap);
      const staticNode = nodeToMove === nodeA ? nodeB : nodeA;
      
      // Calcular nova posição considerando fluxo das conexões
      const newPosition = this.calculateSmartPosition(
        nodeToMove, 
        staticNode, 
        requiredDistance, 
        connectionMap,
        resolvedNodes
      );
      
      // Aplicar nova posição
      const nodeIndex = resolvedNodes.findIndex(n => n.id === nodeToMove.id);
      if (nodeIndex !== -1) {
        resolvedNodes[nodeIndex] = {
          ...resolvedNodes[nodeIndex],
          position: newPosition
        };
      }
    });
    
    return resolvedNodes;
  }

  /**
   * NOVO: Constrói mapa de conexões a partir das edges
   */
  private buildConnectionMap(edges: AIEdge[]): Map<string, Set<string>> {
    const connectionMap = new Map<string, Set<string>>();
    
    edges.forEach(edge => {
      // Adicionar conexão bidirecional para análise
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
   * NOVO: Seleciona qual nó mover baseado em tipo e conectividade
   */
  private selectNodeToMove(
    nodeA: AINode, 
    nodeB: AINode, 
    connectionMap: Map<string, Set<string>>
  ): AINode {
    // Regra 1: Nunca mover triângulos (decisões)
    if (nodeA.type === 'triangle' && nodeB.type !== 'triangle') {
      return nodeB;
    }
    if (nodeB.type === 'triangle' && nodeA.type !== 'triangle') {
      return nodeA;
    }
    
    // Regra 2: Mover o nó com menos conexões
    const connectionsA = connectionMap.get(nodeA.id)?.size || 0;
    const connectionsB = connectionMap.get(nodeB.id)?.size || 0;
    
    if (connectionsA !== connectionsB) {
      return connectionsA < connectionsB ? nodeA : nodeB;
    }
    
    // Regra 3: Priorizar por categoria (mover process antes de start/end)
    const priorityA = this.getNodeMovePriority(nodeA);
    const priorityB = this.getNodeMovePriority(nodeB);
    
    return priorityA > priorityB ? nodeA : nodeB;
  }

  /**
   * NOVO: Calcula prioridade de movimento (maior = mais fácil de mover)
   */
  private getNodeMovePriority(node: AINode): number {
    switch (node.metadata?.category) {
      case 'start': return 1; // Difícil de mover
      case 'end': return 2;   // Difícil de mover
      case 'decision': return 0; // Nunca mover
      case 'process': return 5; // Fácil de mover
      case 'data': return 4;   // Relativamente fácil
      default: return 3;       // Neutro
    }
  }

  /**
   * NOVO: Calcula posição inteligente considerando fluxo das conexões
   */
  private calculateSmartPosition(
    nodeToMove: AINode,
    staticNode: AINode,
    requiredDistance: number,
    connectionMap: Map<string, Set<string>>,
    allNodes: AINode[]
  ): { x: number; y: number } {
    // 1. Analisar conexões do nó que será movido
    const nodeConnections = connectionMap.get(nodeToMove.id) || new Set();
    const staticConnections = connectionMap.get(staticNode.id) || new Set();
    
    console.log(`🔗 Analisando conexões: ${nodeToMove.id} tem ${nodeConnections.size}, ${staticNode.id} tem ${staticConnections.size}`);
    
    // 2. Calcular direção preferencial baseada nas conexões
    const preferredDirection = this.calculatePreferredDirection(
      nodeToMove, 
      staticNode, 
      connectionMap, 
      allNodes
    );
    
    // 3. Se há direção preferencial, usá-la
    if (preferredDirection) {
      const smartPosition = {
        x: Math.max(50, Math.round(staticNode.position.x + Math.cos(preferredDirection) * requiredDistance)),
        y: Math.max(50, Math.round(staticNode.position.y + Math.sin(preferredDirection) * requiredDistance))
      };
      
      // Verificar se a posição inteligente é livre de conflitos
      const hasConflicts = this.checkPositionConflicts(smartPosition, nodeToMove, allNodes);
      
      if (!hasConflicts) {
        console.log(`✨ Posição inteligente baseada em conexões aplicada`);
        return smartPosition;
      }
    }
    
    // 4. Fallback: calcular posição base
    const baseAngle = Math.atan2(
      nodeToMove.position.y - staticNode.position.y,
      nodeToMove.position.x - staticNode.position.x
    );
    
    const basePosition = {
      x: Math.max(50, Math.round(staticNode.position.x + Math.cos(baseAngle) * requiredDistance)),
      y: Math.max(50, Math.round(staticNode.position.y + Math.sin(baseAngle) * requiredDistance))
    };
    
    // 5. Verificar se a posição base causa novos conflitos
    const hasNewConflicts = this.checkPositionConflicts(basePosition, nodeToMove, allNodes);
    
    if (!hasNewConflicts) {
      console.log(`📍 Posição base aplicada`);
      return basePosition;
    }
    
    // 6. Se há novos conflitos, tentar ângulos alternativos considerando conexões
    const connectionAwareAngles = this.generateConnectionAwareAngles(
      baseAngle,
      nodeToMove,
      connectionMap,
      allNodes
    );
    
    for (const adjustedAngle of connectionAwareAngles) {
      const testPosition = {
        x: Math.max(50, Math.round(staticNode.position.x + Math.cos(adjustedAngle) * requiredDistance)),
        y: Math.max(50, Math.round(staticNode.position.y + Math.sin(adjustedAngle) * requiredDistance))
      };
      
      const hasConflicts = this.checkPositionConflicts(testPosition, nodeToMove, allNodes);
      
      if (!hasConflicts) {
        console.log(`🎯 Posição alternativa encontrada considerando conexões`);
        return testPosition;
      }
    }
    
    // 7. Fallback final para posição base
    console.log(`⚠️ Usando posição base apesar dos conflitos`);
    return basePosition;
  }

  /**
   * NOVO: Calcula direção preferencial baseada nas conexões
   */
  private calculatePreferredDirection(
    nodeToMove: AINode,
    staticNode: AINode,
    connectionMap: Map<string, Set<string>>,
    allNodes: AINode[]
  ): number | null {
    const connections = connectionMap.get(nodeToMove.id) || new Set();
    
    if (connections.size === 0) {
      console.log(`📊 Nó ${nodeToMove.id} não tem conexões, sem direção preferencial`);
      return null;
    }
    
    // Calcular vetor médio das conexões
    let totalX = 0;
    let totalY = 0;
    let validConnections = 0;
    
    connections.forEach(connectedNodeId => {
      if (connectedNodeId === staticNode.id) return; // Ignorar o nó estático
      
      const connectedNode = allNodes.find(n => n.id === connectedNodeId);
      if (connectedNode) {
        // Calcular vetor do nó atual para o nó conectado
        const vectorX = connectedNode.position.x - nodeToMove.position.x;
        const vectorY = connectedNode.position.y - nodeToMove.position.y;
        
        totalX += vectorX;
        totalY += vectorY;
        validConnections++;
      }
    });
    
    if (validConnections === 0) {
      console.log(`📊 Nenhuma conexão válida encontrada para ${nodeToMove.id}`);
      return null;
    }
    
    // Calcular direção média
    const avgX = totalX / validConnections;
    const avgY = totalY / validConnections;
    
    // Converter para ângulo
    const preferredAngle = Math.atan2(avgY, avgX);
    
    console.log(`🧭 Direção preferencial calculada: ${(preferredAngle * 180 / Math.PI).toFixed(1)}° baseada em ${validConnections} conexões`);
    return preferredAngle;
  }

  /**
   * NOVO: Gera ângulos alternativos considerando conexões
   */
  private generateConnectionAwareAngles(
    baseAngle: number,
    nodeToMove: AINode,
    connectionMap: Map<string, Set<string>>,
    allNodes: AINode[]
  ): number[] {
    const angles: number[] = [];
    const connections = connectionMap.get(nodeToMove.id) || new Set();
    
    // Ângulos padrão
    const standardOffsets = [Math.PI/4, -Math.PI/4, Math.PI/2, -Math.PI/2, Math.PI, Math.PI/6, -Math.PI/6];
    
    // Se o nó tem conexões, priorizar direções que se alinham com elas
    if (connections.size > 0) {
      connections.forEach(connectedNodeId => {
        const connectedNode = allNodes.find(n => n.id === connectedNodeId);
        if (connectedNode) {
          // Calcular ângulo para o nó conectado
          const connectionAngle = Math.atan2(
            connectedNode.position.y - nodeToMove.position.y,
            connectedNode.position.x - nodeToMove.position.x
          );
          
          // Adicionar variações ao redor deste ângulo
          angles.push(connectionAngle);
          angles.push(connectionAngle + Math.PI/6);
          angles.push(connectionAngle - Math.PI/6);
        }
      });
      
      console.log(`🔗 Gerados ${angles.length} ângulos baseados em conexões`);
    }
    
    // Adicionar ângulos padrão
    standardOffsets.forEach(offset => {
      angles.push(baseAngle + offset);
    });
    
    // Remover duplicatas e ordenar por proximidade ao ângulo base
    const uniqueAngles = [...new Set(angles)];
    return uniqueAngles.sort((a, b) => {
      const diffA = Math.abs(a - baseAngle);
      const diffB = Math.abs(b - baseAngle);
      return diffA - diffB;
    });
  }

  /**
   * NOVO: Verifica conflitos de uma posição
   */
  private checkPositionConflicts(
    position: { x: number; y: number },
    nodeToMove: AINode,
    allNodes: AINode[]
  ): boolean {
    return allNodes.some(otherNode => {
      if (otherNode.id === nodeToMove.id) return false;
      
      const distance = this.calculateDistance(position, otherNode.position);
      const requiredDist = this.getRequiredDistance(nodeToMove, otherNode);
      
      return distance < requiredDist;
    });
  }

  /**
   * Valida e analisa edges para detectar padrões problemáticos
   */
  validateAndAnalyzeEdges(edges: AIEdge[]): {
    isValid: boolean;
    issues: string[];
    patterns: {
      cycles: boolean;
      disconnectedNodes: string[];
      complexBranching: boolean;
    };
  } {
    const issues: string[] = [];
    const nodeIds = new Set<string>();
    
    // Coletar todos os IDs de nós das edges
    edges.forEach(edge => {
      nodeIds.add(edge.from);
      nodeIds.add(edge.to);
    });
    
    // Detectar ciclos (pode causar problemas de layout)
    const cycles = this.detectCycles(edges);
    
    // Detectar nós desconectados
    const disconnectedNodes: string[] = [];
    
    // Detectar ramificação complexa (nós com muitas saídas)
    const complexBranching = edges.some(edge => {
      const outgoingCount = edges.filter(e => e.from === edge.from).length;
      return outgoingCount > 3; // Mais de 3 saídas = complexo
    });
    
    if (cycles.length > 0) {
      issues.push(`${cycles.length} ciclos detectados que podem causar sobreposições`);
    }
    
    if (complexBranching) {
      issues.push('Ramificação complexa detectada - pode precisar de espaçamento extra');
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      patterns: {
        cycles: cycles.length > 0,
        disconnectedNodes,
        complexBranching
      }
    };
  }

  /**
   * NOVO: Detecta ciclos nas edges
   */
  private detectCycles(edges: AIEdge[]): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    // Construir grafo de adjacência
    const graph = new Map<string, string[]>();
    edges.forEach(edge => {
      if (!graph.has(edge.from)) {
        graph.set(edge.from, []);
      }
      graph.get(edge.from)!.push(edge.to);
    });
    
    // DFS para detectar ciclos
    const dfs = (node: string, path: string[]): void => {
      visited.add(node);
      recursionStack.add(node);
      path.push(node);
      
      const neighbors = graph.get(node) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          dfs(neighbor, [...path]);
        } else if (recursionStack.has(neighbor)) {
          // Ciclo encontrado
          const cycleStart = path.indexOf(neighbor);
          if (cycleStart !== -1) {
            cycles.push(path.slice(cycleStart));
          }
        }
      }
      
      recursionStack.delete(node);
    };
    
    // Executar DFS para todos os nós
    for (const [node] of graph) {
      if (!visited.has(node)) {
        dfs(node, []);
      }
    }
    
    return cycles;
  }

  /**
   * Pré-processamento dos nós com base nas configurações
   */
  private preProcessNodes(aiResponse: AIFlowchartResponse): AIFlowchartResponse {
    console.log('🔄 Pré-processando nós com configurações personalizadas...');
    
    const processedNodes = aiResponse.nodes.map((node, index) => {
      // Aplicar espaçamento baseado no tipo
      const baseSpacing = this.getSpacingForNodeType(node.type);
      
      // Recalcular posição com base no índice e tipo
      const level = Math.floor(index / 3); // Máximo 3 nós por nível
      const positionInLevel = index % 3;
      
      return {
        ...node,
        position: {
          x: 200 + (positionInLevel * (baseSpacing + 50)),
          y: 100 + (level * this.config.levelHeight)
        }
      };
    });

    return {
      ...aiResponse,
      nodes: processedNodes
    };
  }

  /**
   * Retorna espaçamento específico por tipo de nó
   */
  private getSpacingForNodeType(nodeType: string): number {
    switch (nodeType) {
      case 'triangle':
        return this.config.triangleBuffer;
      case 'square':
      case 'circle':
      case 'ellipse':
        return this.config.nodeSpacing;
      default:
        return this.config.nodeSpacing;
    }
  }


  /**
   * Detecta sobreposições com base na configuração atual
   */
  private detectOverlapsWithConfig(nodes: AINode[]): Array<{
    nodeA: AINode;
    nodeB: AINode;
    distance: number;
    requiredDistance: number;
  }> {
    const overlaps = [];
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        const requiredDistance = this.getRequiredDistance(nodeA, nodeB);
        
        if (distance < requiredDistance) {
          overlaps.push({
            nodeA,
            nodeB,
            distance,
            requiredDistance
          });
        }
      }
    }
    
    return overlaps.sort((a, b) => a.distance - b.distance);
  }

  /**
   * Calcula distância necessária entre dois nós
   */
  private getRequiredDistance(nodeA: AINode, nodeB: AINode): number {
    const isTriangleInvolved = nodeA.type === 'triangle' || nodeB.type === 'triangle';
    
    if (isTriangleInvolved) {
      return this.config.triangleBuffer;
    }
    
    return this.config.nodeSpacing;
  }


  /**
   * Gera relatório detalhado de sobreposições
   */
  generateOverlapReport(nodes: AINode[]): OverlapReport {
    const overlaps = this.detectOverlapsWithConfig(nodes);
    const triangleOverlaps = overlaps.filter(o => 
      o.nodeA.type === 'triangle' || o.nodeB.type === 'triangle'
    );
    
    const criticalOverlaps = overlaps.map(overlap => {
      const severity = this.calculateOverlapSeverity(overlap.distance, overlap.requiredDistance);
      return {
        nodeA: overlap.nodeA.id,
        nodeB: overlap.nodeB.id,
        distance: Math.round(overlap.distance),
        severity
      };
    });
    
    const recommendations = this.generateRecommendations(overlaps, triangleOverlaps);
    
    return {
      hasOverlaps: overlaps.length > 0,
      totalOverlaps: overlaps.length,
      triangleOverlaps: triangleOverlaps.length,
      criticalOverlaps,
      recommendations
    };
  }

  /**
   * Calcula severidade da sobreposição
   */
  private calculateOverlapSeverity(distance: number, required: number): 'low' | 'medium' | 'high' | 'critical' {
    const ratio = distance / required;
    
    if (ratio < 0.3) return 'critical';
    if (ratio < 0.5) return 'high';
    if (ratio < 0.7) return 'medium';
    return 'low';
  }

  /**
   * Gera recomendações baseadas nas sobreposições
   */
  private generateRecommendations(
    allOverlaps: any[], 
    triangleOverlaps: any[]
  ): string[] {
    const recommendations = [];
    
    if (triangleOverlaps.length > 0) {
      recommendations.push(
        `Aumente o espaçamento de triângulos para ${this.config.triangleBuffer + 50}px`
      );
    }
    
    if (allOverlaps.length > 3) {
      recommendations.push(
        'Considere usar o preset "Espaçoso" para layouts complexos'
      );
    }
    
    if (allOverlaps.length > 0 && !this.config.autoFix) {
      recommendations.push(
        'Ative a "Correção Automática" nas configurações'
      );
    }
    
    return recommendations;
  }

  /**
   * Exibe feedback para o usuário
   */
  private showUserFeedback(report: OverlapReport): void {
    if (!report.hasOverlaps) {
      console.log('✅ Layout perfeito! Nenhuma sobreposição detectada.');
      return;
    }
    
    const criticalCount = report.criticalOverlaps.filter(o => o.severity === 'critical').length;
    
    if (criticalCount > 0) {
      console.warn(`⚠️ ${criticalCount} sobreposições críticas detectadas!`);
      
      // Mostrar toast ou notificação para o usuário
      if (typeof window !== 'undefined') {
        setTimeout(() => {
          alert(`⚠️ Atenção: ${criticalCount} sobreposições críticas foram detectadas.\n\nAjuste as configurações de espaçamento para melhorar o layout.`);
        }, 1000);
      }
    }
    
    if (report.recommendations.length > 0) {
      console.log('💡 Recomendações:', report.recommendations);
    }
  }

  /**
   * Log de informações de debug
   */
  private logDebugInfo(
    original: AIFlowchartResponse, 
    final: AINode[], 
    report: OverlapReport
  ): void {
    console.group('🐛 Debug - Processamento de Espaçamento');
    console.log('Configuração atual:', this.config);
    console.log('Nós originais:', original.nodes.length);
    console.log('Nós finais:', final.length);
    console.log('Relatório de sobreposições:', report);
    console.log('Nós com posições:');
    final.forEach(node => {
      console.log(`  ${node.id} (${node.type}): (${node.position.x}, ${node.position.y})`);
    });
    console.groupEnd();
  }

  /**
   * Calcula distância entre duas posições
   */
  private calculateDistance(pos1: {x: number, y: number}, pos2: {x: number, y: number}): number {
    return Math.sqrt(
      Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
    );
  }

  /**
   * Parse da resposta da IA com tratamento de erros
   */
  private parseAIResponse(apiResponse: string): AIFlowchartResponse {
    try {
      // Limpar resposta e extrair JSON
      const cleanResponse = apiResponse.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanResponse);
      
      // Validar estrutura básica
      if (!parsed.nodes || !Array.isArray(parsed.nodes)) {
        throw new Error('Resposta da IA não contém nós válidos');
      }
      
      return parsed as AIFlowchartResponse;
    } catch (error) {
      console.error('❌ Erro ao fazer parse da resposta da IA:', error);
      throw new Error('Resposta da IA inválida');
    }
  }

  /**
   * Exporta configurações atuais
   */
  exportConfig(): SpacingConfig {
    return { ...this.config };
  }

  /**
   * Importa configurações
   */
  importConfig(config: SpacingConfig): void {
    this.config = { ...config };
    console.log('📥 Configurações importadas:', this.config);
  }

  /**
   * Reset para configurações padrão
   */
  resetToDefaults(): void {
    this.config = {
      triangleBuffer: 150,
      nodeSpacing: 100,
      levelHeight: 120,
      autoFix: true,
      preventOverlaps: true
    };
    console.log('🔄 Configurações restauradas para padrão');
  }
}

// Export do singleton
export const spacingSystem = SpacingIntegrationSystem.getInstance();

// Export dos tipos
export type { SpacingConfig, OverlapReport };