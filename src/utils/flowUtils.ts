// src/utils/flowUtils.ts - Utilitários para análise de fluxos
import type { Node } from 'reactflow';

interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: any[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
  isPublic?: boolean;
}

/**
 * Verifica se um fluxo é um subfluxo (é referenciado por outros fluxos)
 * @param targetFlowId ID do fluxo a ser verificado
 * @param allFlows Lista de todos os fluxos publicados
 * @returns true se o fluxo for um subfluxo, false caso contrário
 */
export const isSubflow = (targetFlowId: string, allFlows: PublishedFlow[]): boolean => {
  // Percorre todos os fluxos buscando referências ao fluxo atual
  for (const flow of allFlows) {
    // Pula o próprio fluxo
    if (flow.id === targetFlowId) continue;
    
    // Verifica se algum nó deste fluxo referencia o fluxo alvo
    const hasReference = flow.nodes.some(node => 
      node.data?.isInteractive === true &&
      node.data?.actionType === 'subflow' && 
      node.data?.linkedFlowId === targetFlowId
    );
    
    if (hasReference) {
      return true;
    }
  }
  
  return false;
};

/**
 * Retorna lista de fluxos que referenciam o fluxo alvo
 * @param targetFlowId ID do fluxo a ser verificado  
 * @param allFlows Lista de todos os fluxos publicados
 * @returns Array com os fluxos que referenciam o fluxo alvo
 */
export const getParentFlows = (targetFlowId: string, allFlows: PublishedFlow[]): PublishedFlow[] => {
  return allFlows.filter(flow => {
    if (flow.id === targetFlowId) return false;
    
    return flow.nodes.some(node => 
      node.data?.isInteractive === true &&
      node.data?.actionType === 'subflow' && 
      node.data?.linkedFlowId === targetFlowId
    );
  });
};

/**
 * Retorna lista de subfluxos referenciados por um fluxo
 * @param sourceFlowId ID do fluxo fonte
 * @param allFlows Lista de todos os fluxos publicados
 * @returns Array com os IDs dos subfluxos referenciados
 */
export const getSubflowIds = (sourceFlowId: string, allFlows: PublishedFlow[]): string[] => {
  const sourceFlow = allFlows.find(flow => flow.id === sourceFlowId);
  if (!sourceFlow) return [];
  
  const subflowIds: string[] = [];
  
  sourceFlow.nodes.forEach(node => {
    if (node.data?.isInteractive === true &&
        node.data?.actionType === 'subflow' && 
        node.data?.linkedFlowId) {
      subflowIds.push(node.data.linkedFlowId);
    }
  });
  
  return [...new Set(subflowIds)]; // Remove duplicatas
};

/**
 * Analisa a hierarquia de todos os fluxos
 * @param allFlows Lista de todos os fluxos publicados
 * @returns Objeto com análise da hierarquia
 */
export const analyzeFlowHierarchy = (allFlows: PublishedFlow[]) => {
  const subflows = new Set<string>();
  const mainFlows = new Set<string>();
  const flowRelations: Record<string, string[]> = {};
  
  // Primeiro, identifica todos os subfluxos
  allFlows.forEach(flow => {
    const referencedSubflows = getSubflowIds(flow.id, allFlows);
    flowRelations[flow.id] = referencedSubflows;
    
    referencedSubflows.forEach(subflowId => {
      subflows.add(subflowId);
    });
  });
  
  // Fluxos principais são aqueles que não são subfluxos
  allFlows.forEach(flow => {
    if (!subflows.has(flow.id)) {
      mainFlows.add(flow.id);
    }
  });
  
  return {
    subflows: Array.from(subflows),
    mainFlows: Array.from(mainFlows),
    relations: flowRelations,
    totalFlows: allFlows.length,
    subflowCount: subflows.size,
    mainFlowCount: mainFlows.size
  };
};