// ai-assistant/utils/horizontalBifurcation/helpers/horizontalValidationHelpers.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';

/**
 * Classe com funções auxiliares para validação de fluxogramas horizontais
 * Foca na detecção de sobreposições verticais (Y) em fluxos horizontais
 */
export class HorizontalValidationHelpers {
  
  /**
   * Detecta edges que podem estar sobrepostas em fluxos horizontais
   * Verifica se múltiplas edges do mesmo source têm targets com posições Y muito próximas
   */
  static detectHorizontalOverlappingEdges(flowchart: FlowGenerationResult): string[] {
    const overlaps: string[] = [];
    
    // Agrupar edges por source node
    const edgesBySource = new Map<string, any[]>();
    
    flowchart.edges.forEach(edge => {
      if (!edgesBySource.has(edge.source)) {
        edgesBySource.set(edge.source, []);
      }
      edgesBySource.get(edge.source)!.push(edge);
    });
    
    // Verificar se há múltiplas edges do mesmo source (possível bifurcação)
    edgesBySource.forEach((edges, sourceId) => {
      if (edges.length > 1) {
        // Verificar se os targets têm posições Y muito próximas (problema em horizontais)
        const targets = edges.map(edge => {
          const targetNode = flowchart.nodes.find(node => node.id === edge.target);
          return targetNode ? { id: edge.target, x: targetNode.position.x, y: targetNode.position.y } : null;
        }).filter(t => t !== null);
        
        // Se targets têm Y muito próximo (diferença < 50px), pode haver sobreposição
        for (let i = 0; i < targets.length - 1; i++) {
          for (let j = i + 1; j < targets.length; j++) {
            const target1 = targets[i]!;
            const target2 = targets[j]!;
            const yDiff = Math.abs(target1.y - target2.y);
            
            if (yDiff < 50) {
              overlaps.push(`${sourceId} → ${target1.id} & ${target2.id} (yDiff: ${yDiff}px)`);
            }
          }
        }
      }
    });
    
    return overlaps;
  }

  /**
   * Verifica se um fluxograma horizontal precisa de correção de bifurcações
   * Analisa a direção do schema e a proximidade vertical dos nós alvo de decisões
   */
  static needsHorizontalBifurcationFix(
    flowchart: FlowGenerationResult,
    schema: FlowSchema
  ): boolean {
    if (schema.direction !== 'horizontal') {
      return false;
    }
    
    // Verificar se há nós triangulares com múltiplas edges de saída
    const triangleNodes = flowchart.nodes.filter((node: any) => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
    
    if (triangleNodes.length === 0) {
      return false;
    }
    
    // Verificar se há edges de bifurcação que podem se sobrepor
    for (const triangleNode of triangleNodes) {
      const outgoingEdges = flowchart.edges.filter((edge: any) => edge.source === triangleNode.id);
      
      if (outgoingEdges.length >= 2) {
        // Verificar se os nós alvo têm posições Y muito próximas
        const targetNodes = outgoingEdges.map(edge => {
          return flowchart.nodes.find(node => node.id === edge.target);
        }).filter(node => node !== undefined);
        
        for (let i = 0; i < targetNodes.length - 1; i++) {
          for (let j = i + 1; j < targetNodes.length; j++) {
            const node1 = targetNodes[i]!;
            const node2 = targetNodes[j]!;
            const yDiff = Math.abs(node1.position.y - node2.position.y);
            
            if (yDiff < 100) { // Se a diferença Y é menor que 100px, precisa correção
              return true;
            }
          }
        }
      }
    }
    
    return false;
  }

  /**
   * Encontra nós triangulares em fluxogramas horizontais
   */
  static findHorizontalTriangleNodes(flowchart: FlowGenerationResult): any[] {
    return flowchart.nodes.filter((node: any) => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
  }

  /**
   * Verifica se dois nós estão verticalmente próximos (para fluxos horizontais)
   */
  static areNodesVerticallyClose(node1: any, node2: any, threshold: number = 100): boolean {
    return Math.abs(node1.position.y - node2.position.y) < threshold;
  }

  /**
   * Calcula a separação vertical entre nós
   */
  static calculateVerticalSeparation(nodes: any[]): number[] {
    const yPositions = nodes.map(node => node.position.y).sort((a, b) => a - b);
    const separations: number[] = [];
    
    for (let i = 1; i < yPositions.length; i++) {
      separations.push(yPositions[i] - yPositions[i - 1]);
    }
    
    return separations;
  }

  /**
   * Encontra edges de saída de um nó específico
   */
  static findOutgoingEdges(nodeId: string, flowchart: FlowGenerationResult): any[] {
    return flowchart.edges.filter((edge: any) => edge.source === nodeId);
  }

  /**
   * Encontra edges de entrada de um nó específico
   */
  static findIncomingEdges(nodeId: string, flowchart: FlowGenerationResult): any[] {
    return flowchart.edges.filter((edge: any) => edge.target === nodeId);
  }

  /**
   * Calcula a extensão vertical total do fluxograma
   */
  static calculateVerticalRange(flowchart: FlowGenerationResult): { min: number; max: number; range: number } {
    const yPositions = flowchart.nodes.map(node => node.position.y);
    const min = Math.min(...yPositions);
    const max = Math.max(...yPositions);
    
    return {
      min,
      max,
      range: max - min
    };
  }

  /**
   * Verifica se as bifurcações têm separação adequada
   */
  static validateBifurcationSeparation(
    flowchart: FlowGenerationResult,
    minSeparation: number = 100
  ): {
    isValid: boolean;
    inadequateSeparations: Array<{
      sourceId: string;
      targetIds: string[];
      actualSeparation: number;
    }>;
  } {
    const inadequateSeparations: Array<{
      sourceId: string;
      targetIds: string[];
      actualSeparation: number;
    }> = [];

    const triangleNodes = this.findHorizontalTriangleNodes(flowchart);

    triangleNodes.forEach(triangleNode => {
      const outgoingEdges = this.findOutgoingEdges(triangleNode.id, flowchart);
      
      if (outgoingEdges.length >= 2) {
        const targetNodes = outgoingEdges.map(edge => 
          flowchart.nodes.find(node => node.id === edge.target)
        ).filter(node => node !== undefined);

        const separations = this.calculateVerticalSeparation(targetNodes);
        const minActualSeparation = Math.min(...separations);

        if (minActualSeparation < minSeparation) {
          inadequateSeparations.push({
            sourceId: triangleNode.id,
            targetIds: targetNodes.map(node => node!.id),
            actualSeparation: minActualSeparation
          });
        }
      }
    });

    return {
      isValid: inadequateSeparations.length === 0,
      inadequateSeparations
    };
  }
}