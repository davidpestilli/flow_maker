// ai-assistant/utils/verticalBifurcation/helpers/validationHelpers.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';

/**
 * Classe com funções auxiliares para validação de fluxogramas verticais
 */
export class ValidationHelpers {
  
  /**
   * Detecta edges que podem estar sobrepostas em fluxos verticais
   * Verifica se múltiplas edges do mesmo source têm targets com posições X muito próximas
   */
  static detectOverlappingEdges(flowchart: FlowGenerationResult): string[] {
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
        // Verificar se os targets têm posições muito próximas
        const targets = edges.map(edge => {
          const targetNode = flowchart.nodes.find(node => node.id === edge.target);
          return targetNode ? { id: edge.target, x: targetNode.position.x, y: targetNode.position.y } : null;
        }).filter(t => t !== null);
        
        // Se targets têm X muito próximo (diferença < 50px), pode haver sobreposição
        for (let i = 0; i < targets.length - 1; i++) {
          for (let j = i + 1; j < targets.length; j++) {
            const target1 = targets[i]!;
            const target2 = targets[j]!;
            const xDiff = Math.abs(target1.x - target2.x);
            
            if (xDiff < 50) {
              overlaps.push(`${sourceId} → ${target1.id} & ${target2.id} (xDiff: ${xDiff}px)`);
            }
          }
        }
      }
    });
    
    return overlaps;
  }

  /**
   * Verifica se um fluxograma precisa de correção de bifurcações verticais
   * Analisa a direção do schema e a proximidade dos nós alvo de decisões
   */
  static needsVerticalBifurcationFix(
    flowchart: FlowGenerationResult,
    schema: FlowSchema
  ): boolean {
    if (schema.direction !== 'vertical') {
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
        // Verificar se os nós alvo têm posições X muito próximas
        const targetNodes = outgoingEdges.map(edge => {
          return flowchart.nodes.find(node => node.id === edge.target);
        }).filter(node => node !== undefined);
        
        for (let i = 0; i < targetNodes.length - 1; i++) {
          for (let j = i + 1; j < targetNodes.length; j++) {
            const node1 = targetNodes[i]!;
            const node2 = targetNodes[j]!;
            const xDiff = Math.abs(node1.position.x - node2.position.x);
            
            if (xDiff < 100) { // Se a diferença X é menor que 100px, precisa correção
              return true;
            }
          }
        }
      }
    }
    
    return false;
  }

  /**
   * Encontra nós triangulares (decisões) no fluxograma
   */
  static findTriangleNodes(flowchart: FlowGenerationResult): any[] {
    return flowchart.nodes.filter((node: any) => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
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
}