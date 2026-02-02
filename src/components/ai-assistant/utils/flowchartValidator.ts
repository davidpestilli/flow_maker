// ai-assistant/utils/flowchartValidator.ts
import type { FlowSchema, FlowGenerationResult } from '../services/types/flowTypes';
import { defaultEdgeType } from '../../../config/reactFlowConfig';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  correctedSchema?: FlowSchema;
  correctedFlowchart?: FlowGenerationResult;
}

export class FlowchartValidator {
  
  /**
   * Valida e corrige o schema para garantir conectividade
   */
  static validateAndFixSchema(schema: FlowSchema): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    let correctedSchema = JSON.parse(JSON.stringify(schema)); // Deep clone
    
    // 1. Mapear todos os IDs existentes
    const existingIds = new Set(schema.steps.map(step => step.id));
    
    // 2. Validar e corrigir referências nextStep
    for (const step of correctedSchema.steps) {
      if (step.nextStep && !existingIds.has(step.nextStep)) {
        warnings.push(`Step ${step.id} referencia nextStep inexistente: ${step.nextStep}`);
        step.nextStep = this.findBestNextStep(step, correctedSchema.steps);
      }
      
      // 3. Validar e corrigir branches de decisões
      if (step.branches) {
        for (const branch of step.branches) {
          if (!existingIds.has(branch.nextStep)) {
            warnings.push(`Branch "${branch.condition}" do step ${step.id} referencia step inexistente: ${branch.nextStep}`);
            branch.nextStep = this.findBestNextStep(step, correctedSchema.steps);
          }
        }
      }
    }
    
    // 4. Verificar conectividade geral
    const connectivityResult = this.validateConnectivity(correctedSchema);
    errors.push(...connectivityResult.errors);
    warnings.push(...connectivityResult.warnings);
    
    if (connectivityResult.hasIssues) {
      correctedSchema = this.fixConnectivity(correctedSchema);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      correctedSchema
    };
  }
  
  /**
   * Valida e corrige o fluxograma gerado para garantir que todos os nós estejam conectados
   */
  static validateAndFixFlowchart(flowchart: FlowGenerationResult, schema: FlowSchema): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    let correctedFlowchart = JSON.parse(JSON.stringify(flowchart)); // Deep clone
    
    // 1. Mapear nós existentes
    const nodeIds = new Set(flowchart.nodes.map(node => node.id));
    
    // 2. Verificar se todas as edges referenciam nós existentes
    const validEdges = flowchart.edges.filter((edge: any) => {
      const sourceExists = nodeIds.has(edge.source);
      const targetExists = nodeIds.has(edge.target);
      
      if (!sourceExists) {
        errors.push(`Edge ${edge.id} referencia source inexistente: ${edge.source}`);
      }
      if (!targetExists) {
        errors.push(`Edge ${edge.id} referencia target inexistente: ${edge.target}`);
      }
      
      return sourceExists && targetExists;
    });
    
    correctedFlowchart.edges = validEdges;
    
    // 3. Encontrar nós desconectados
    const disconnectedNodes = this.findDisconnectedNodes(correctedFlowchart);
    
    if (disconnectedNodes.length > 0) {
      warnings.push(`Encontrados ${disconnectedNodes.length} nós desconectados: ${disconnectedNodes.join(', ')}`);
      
      // 4. Corrigir nós desconectados
      const fixedFlowchart = this.fixDisconnectedNodes(correctedFlowchart, schema, disconnectedNodes);
      correctedFlowchart = fixedFlowchart;
    }
    
    // 5. Validar nós triangulares (decisões) especificamente
    const triangleValidation = this.validateTriangleNodes(correctedFlowchart, schema);
    errors.push(...triangleValidation.errors);
    warnings.push(...triangleValidation.warnings);
    
    if (triangleValidation.needsFix) {
      correctedFlowchart = this.fixTriangleNodes(correctedFlowchart, schema);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      correctedFlowchart
    };
  }
  
  /**
   * Encontra nós que não têm conexões de entrada nem de saída
   */
  private static findDisconnectedNodes(flowchart: FlowGenerationResult): string[] {
    const connectedNodes = new Set<string>();
    
    // Marcar todos os nós que aparecem em edges
    flowchart.edges.forEach((edge: any) => {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    });
    
    // Encontrar nós que não aparecem em nenhuma edge
    return flowchart.nodes
      .map(node => node.id)
      .filter(nodeId => !connectedNodes.has(nodeId));
  }
  
  /**
   * Valida especificamente nós triangulares (decisões)
   */
  private static validateTriangleNodes(flowchart: FlowGenerationResult, schema: FlowSchema) {
    const errors: string[] = [];
    const warnings: string[] = [];
    let needsFix = false;
    
    // Encontrar nós triangulares
    const triangleNodes = flowchart.nodes.filter(node => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
    
    triangleNodes.forEach((triangleNode: any) => {
      // Verificar se o triângulo tem edges de saída
      const outgoingEdges = flowchart.edges.filter((edge: any) => edge.source === triangleNode.id);
      
      if (outgoingEdges.length === 0) {
        warnings.push(`Nó triangular ${triangleNode.id} não tem conexões de saída`);
        needsFix = true;
      } else if (outgoingEdges.length === 1) {
        warnings.push(`Nó triangular ${triangleNode.id} tem apenas 1 conexão de saída (decisões devem ter 2)`);
      }
      
      // Verificar se o triângulo tem edge de entrada
      const incomingEdges = flowchart.edges.filter((edge: any) => edge.target === triangleNode.id);
      
      if (incomingEdges.length === 0) {
        warnings.push(`Nó triangular ${triangleNode.id} não tem conexões de entrada`);
        needsFix = true;
      }
    });
    
    return { errors, warnings, needsFix };
  }
  
  /**
   * Corrige nós triangulares desconectados
   */
  private static fixTriangleNodes(flowchart: FlowGenerationResult, schema: FlowSchema): FlowGenerationResult {
    const corrected = JSON.parse(JSON.stringify(flowchart));
    
    const triangleNodes = corrected.nodes.filter((node: any) => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
    
    triangleNodes.forEach((triangleNode: any) => {
      const outgoingEdges = corrected.edges.filter((edge: any) => edge.source === triangleNode.id);
      const incomingEdges = corrected.edges.filter((edge: any) => edge.target === triangleNode.id);
      
      // Se não tem edges de entrada, conectar ao nó anterior
      if (incomingEdges.length === 0) {
        const previousNode = this.findPreviousNode(triangleNode, corrected, schema);
        if (previousNode) {
          const newEdge = this.createEdge(previousNode.id, triangleNode.id, schema.direction);
          corrected.edges.push(newEdge);
        }
      }
      
      // Se não tem edges de saída, criar conexões para próximos nós
      if (outgoingEdges.length === 0) {
        const nextNodes = this.findNextNodes(triangleNode, corrected, schema);
        nextNodes.forEach((nextNode, index) => {
          const label = index === 0 ? 'Sim' : 'Não';
          const color = index === 0 ? '#059669' : '#dc2626';
          const newEdge = this.createDecisionEdge(triangleNode.id, nextNode.id, schema.direction, label, color);
          corrected.edges.push(newEdge);
        });
      }
    });
    
    return corrected;
  }
  
  /**
   * Corrige nós desconectados em geral
   */
  private static fixDisconnectedNodes(
    flowchart: FlowGenerationResult, 
    schema: FlowSchema, 
    disconnectedNodes: string[]
  ): FlowGenerationResult {
    const corrected = JSON.parse(JSON.stringify(flowchart));
    
    disconnectedNodes.forEach(nodeId => {
      const node = corrected.nodes.find((n: any) => n.id === nodeId);
      if (!node) return;
      
      // Tentar conectar ao fluxo principal
      const previousNode = this.findPreviousNode(node, corrected, schema);
      const nextNode = this.findNextNode(node, corrected, schema);
      
      if (previousNode) {
        const edgeIn = this.createEdge(previousNode.id, nodeId, schema.direction);
        corrected.edges.push(edgeIn);
      }
      
      if (nextNode) {
        const edgeOut = this.createEdge(nodeId, nextNode.id, schema.direction);
        corrected.edges.push(edgeOut);
      }
    });
    
    return corrected;
  }
  
  /**
   * Validar conectividade geral do schema
   */
  private static validateConnectivity(schema: FlowSchema) {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Verificar se existe um nó de início
    const startNodes = schema.steps.filter(step => step.type === 'start');
    if (startNodes.length === 0) {
      errors.push('Schema não possui nó de início');
    } else if (startNodes.length > 1) {
      warnings.push('Schema possui múltiplos nós de início');
    }
    
    // Verificar se existe pelo menos um nó de fim
    const endNodes = schema.steps.filter(step => step.type === 'end');
    if (endNodes.length === 0) {
      warnings.push('Schema não possui nó de fim');
    }
    
    // Verificar se existem nós órfãos (sem referências)
    const referencedIds = new Set<string>();
    schema.steps.forEach(step => {
      if (step.nextStep) referencedIds.add(step.nextStep);
      if (step.branches) {
        step.branches.forEach(branch => referencedIds.add(branch.nextStep));
      }
    });
    
    const orphanNodes = schema.steps.filter(step => 
      step.type !== 'start' && !referencedIds.has(step.id)
    );
    
    if (orphanNodes.length > 0) {
      warnings.push(`Nós órfãos encontrados: ${orphanNodes.map(n => n.id).join(', ')}`);
    }
    
    return {
      errors,
      warnings,
      hasIssues: errors.length > 0 || warnings.length > 0
    };
  }
  
  /**
   * Corrige problemas de conectividade no schema
   */
  private static fixConnectivity(schema: FlowSchema): FlowSchema {
    const corrected = JSON.parse(JSON.stringify(schema));
    
    // Garantir ordem sequencial baseada na posição
    corrected.steps.sort((a: any, b: any) => a.position - b.position);
    
    // Corrigir nextStep baseado na sequência
    for (let i = 0; i < corrected.steps.length - 1; i++) {
      const currentStep = corrected.steps[i];
      const nextStep = corrected.steps[i + 1];
      
      if (currentStep.type !== 'decision' && currentStep.type !== 'end') {
        if (!currentStep.nextStep) {
          currentStep.nextStep = nextStep.id;
        }
      }
    }
    
    return corrected;
  }
  
  /**
   * Utilitários auxiliares
   */
  private static findBestNextStep(currentStep: any, allSteps: any[]): string {
    // Encontrar próximo step baseado na posição
    const nextSteps = allSteps
      .filter(step => step.position > currentStep.position)
      .sort((a, b) => a.position - b.position);
    
    return nextSteps.length > 0 ? nextSteps[0].id : allSteps[allSteps.length - 1].id;
  }
  
  private static findPreviousNode(targetNode: any, flowchart: FlowGenerationResult, schema: FlowSchema) {
    // Lógica para encontrar nó anterior baseado na posição ou proximidade
    const nodes = flowchart.nodes.sort((a, b) => {
      if (schema.direction === 'horizontal') {
        return a.position.x - b.position.x;
      } else {
        return a.position.y - b.position.y;
      }
    });
    
    const targetIndex = nodes.findIndex(n => n.id === targetNode.id);
    return targetIndex > 0 ? nodes[targetIndex - 1] : null;
  }
  
  private static findNextNode(sourceNode: any, flowchart: FlowGenerationResult, schema: FlowSchema) {
    const nodes = flowchart.nodes.sort((a, b) => {
      if (schema.direction === 'horizontal') {
        return a.position.x - b.position.x;
      } else {
        return a.position.y - b.position.y;
      }
    });
    
    const sourceIndex = nodes.findIndex(n => n.id === sourceNode.id);
    return sourceIndex < nodes.length - 1 ? nodes[sourceIndex + 1] : null;
  }
  
  private static findNextNodes(sourceNode: any, flowchart: FlowGenerationResult, schema: FlowSchema) {
    const nextNode = this.findNextNode(sourceNode, flowchart, schema);
    const nodes = flowchart.nodes.filter(n => n.id !== sourceNode.id);
    
    if (nextNode) {
      // Tentar encontrar mais um nó para a segunda branch
      const remainingNodes = nodes.filter(n => n.id !== nextNode.id);
      const secondNode = remainingNodes.length > 0 ? remainingNodes[0] : null;
      return secondNode ? [nextNode, secondNode] : [nextNode];
    }
    
    return nodes.slice(0, 2); // Retorna até 2 nós
  }
  
  private static createEdge(sourceId: string, targetId: string, direction: string) {
    const isHorizontal = direction === 'horizontal';
    return {
      id: `edge-${sourceId}-${targetId}`,
      source: sourceId,
      target: targetId,
      sourceHandle: isHorizontal ? 'right' : 'bottom',
      targetHandle: isHorizontal ? 'left' : 'top',
      type: defaultEdgeType,
      animated: false,
      style: { stroke: '#374151', strokeWidth: 2 },
      markerEnd: { type: 'arrowclosed', width: 20, height: 20, color: '#374151' }
    };
  }
  
  private static createDecisionEdge(sourceId: string, targetId: string, direction: string, label: string, color: string) {
    const isHorizontal = direction === 'horizontal';
    return {
      id: `edge-${sourceId}-${targetId}-${label.toLowerCase()}`,
      source: sourceId,
      target: targetId,
      sourceHandle: isHorizontal ? 'right' : 'bottom',
      targetHandle: isHorizontal ? 'left' : 'top',
      type: defaultEdgeType,
      animated: true,
      label,
      style: { stroke: color, strokeWidth: 2 },
      markerEnd: { type: 'arrowclosed', width: 20, height: 20, color }
    };
  }
}