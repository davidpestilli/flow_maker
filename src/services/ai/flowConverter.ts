// services/ai/flowConverter.ts - Conversor de dados AI para ReactFlow

import type { Node, Edge } from 'reactflow';
import { MarkerType } from 'reactflow';
import type { AIFlowchartResponse, AINode, AIEdge, ReactFlowResult } from './types';

/**
 * Conversor de dados de IA para formato ReactFlow
 */
export class FlowConverter {
  
  /**
   * Converte resposta da IA para formato ReactFlow
   */
  static convertToReactFlow(aiData: AIFlowchartResponse): ReactFlowResult {
    const nodes = this.convertNodes(aiData.nodes);
    const edges = this.convertEdges(aiData.edges, nodes);
    
    console.log(`✅ Convertido: ${nodes.length} nós, ${edges.length} conexões`);
    return {
      nodes,
      edges,
      title: aiData.title
    };
  }
  
  /**
   * Converte nós AI para ReactFlow
   */
  private static convertNodes(aiNodes: AINode[]): Node[] {
    console.log(`🔄 Convertendo ${aiNodes.length} nós...`);
    
    const convertedNodes: Node[] = [];
    
    aiNodes.forEach((node: AINode, index: number) => {
      try {
        const reactFlowNode = {
          id: this.generateUniqueId('node'),
          type: 'custom' as const,
          position: node.position,
          data: {
            label: node.type,
            text: node.label,
            backgroundColor: node.style?.backgroundColor || this.getDefaultBackgroundColor(node.metadata.category),
            borderColor: this.getBorderColor(node.style?.backgroundColor || this.getDefaultBackgroundColor(node.metadata.category)),
            textColor: node.style?.textColor || '#ffffff',
            fontSize: node.style?.fontSize || 14,
            fontFamily: 'Inter',
            textAlign: 'center' as const,
            isBold: false,
            isItalic: false,
            isStrikethrough: false,
            nodeWidth: 'auto' as const,
            nodeHeight: 'auto' as const,
            padding: 16,
            borderWidth: 2,
            borderRadius: this.getBorderRadius(node.type),
            hasShadow: true,
            shadowOpacity: 0.1,
            nodeOpacity: 1,
            selectedIcon: node.style?.icon || '',
            isInteractive: node.metadata?.isInteractive || false,
            actionType: 'none' as const,
            linkedFlowId: '',
            customContent: {},
            // Metadados para referência
            _aiNodeId: node.id,
            _aiCategory: node.metadata?.category || 'process',
            _aiOrder: node.metadata?.order || index,
            _aiLevel: node.metadata?.level || 0
          }
        };
        
        convertedNodes.push(reactFlowNode);
        
        // Log apenas os primeiros 5 para não spam
        if (index < 5) {
          console.log(`✅ Nó convertido: "${node.label}" (${node.type}) -> ${reactFlowNode.type}`);
        }
        
      } catch (error) {
        console.log(`⚠️ Erro ao converter nó ${index}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    });

    console.log(`📊 Total de nós convertidos: ${convertedNodes.length}/${aiNodes.length}`);
    return convertedNodes;
  }
  
  /**
   * Converte edges AI para ReactFlow
   */
  private static convertEdges(aiEdges: AIEdge[], nodes: Node[]): Edge[] {
    console.log(`🔄 Convertendo ${aiEdges.length} conexões...`);
    
    const convertedEdges: Edge[] = [];
    
    aiEdges.forEach((edge: AIEdge, index: number) => {
      try {
        const sourceNode = nodes.find(n => n.data._aiNodeId === edge.from);
        const targetNode = nodes.find(n => n.data._aiNodeId === edge.to);

        if (!sourceNode || !targetNode) {
          console.warn(`Edge ${edge.from} -> ${edge.to} referencia nós não encontrados`);
          return;
        }

        const edgeColor = edge.style?.color || '#374151';

        const reactFlowEdge = {
          id: this.generateUniqueId('edge'),
          source: sourceNode.id,
          target: targetNode.id,
          sourceHandle: this.calculateSourceHandle(sourceNode, targetNode),
          targetHandle: this.calculateTargetHandle(sourceNode, targetNode),
          type: 'smoothstep' as const,
          animated: edge.style?.animated !== false,
          label: edge.label || '',
          style: {
            stroke: edgeColor,
            strokeWidth: 2,
            opacity: 1
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: edgeColor
          },
          data: {
            originalStroke: edgeColor,
            originalStrokeWidth: 2,
            originalOpacity: 1,
            originalType: 'smoothstep',
            originalAnimated: edge.style?.animated !== false,
            originalMarkerEnd: {
              type: MarkerType.ArrowClosed,
              width: 20,
              height: 20,
              color: edgeColor
            },
            originalLabelStyle: { fill: edgeColor }
          }
        };

        convertedEdges.push(reactFlowEdge);
        
        // Log apenas os primeiros 5 para não spam
        if (index < 5) {
          console.log(`✅ Conexão convertida: ${edge.from} -> ${edge.to} ${edge.label ? `(${edge.label})` : ''}`);
        }
        
      } catch (error) {
        console.log(`⚠️ Erro ao converter conexão ${index}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    });

    console.log(`📊 Total de conexões convertidas: ${convertedEdges.length}/${aiEdges.length}`);
    return convertedEdges;
  }
  
  /**
   * Gera ID único
   */
  private static generateUniqueId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  /**
   * Calcula handle de origem baseado na posição relativa
   */
  private static calculateSourceHandle(sourceNode: Node, targetNode: Node): string | null {
    const dx = targetNode.position.x - sourceNode.position.x;
    const dy = targetNode.position.y - sourceNode.position.y;
    
    // Determinar direção principal
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'right' : 'left';
    } else {
      return dy > 0 ? 'bottom' : 'top';
    }
  }
  
  /**
   * Calcula handle de destino baseado na posição relativa
   */
  private static calculateTargetHandle(sourceNode: Node, targetNode: Node): string | null {
    const dx = targetNode.position.x - sourceNode.position.x;
    const dy = targetNode.position.y - sourceNode.position.y;
    
    // Determinar direção principal (oposta ao source)
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'left' : 'right';
    } else {
      return dy > 0 ? 'top' : 'bottom';
    }
  }
  
  /**
   * Obtém cor de fundo padrão baseada na categoria
   */
  private static getDefaultBackgroundColor(category: string): string {
    const colorMap: { [key: string]: string } = {
      'start': '#10b981',
      'process': '#3b82f6',
      'decision': '#f59e0b',
      'end': '#10b981',
      'data': '#8b5cf6'
    };
    
    const color = colorMap[category] || '#3b82f6';
    
    // Log warning para categorias desconhecidas
    if (!colorMap[category]) {
      console.log(`⚠️ Categoria de nó desconhecida '${category}' mapeada para cor padrão`);
    }
    
    return color;
  }
  
  /**
   * Calcula cor da borda baseada na cor de fundo
   */
  private static getBorderColor(backgroundColor: string): string {
    const colorMap: { [key: string]: string } = {
      '#10b981': '#059669', // Verde
      '#3b82f6': '#1d4ed8', // Azul  
      '#f59e0b': '#d97706', // Amarelo
      '#ef4444': '#dc2626', // Vermelho
      '#8b5cf6': '#7c3aed', // Roxo
      '#ec4899': '#be185d', // Rosa
      '#06b6d4': '#0891b2', // Ciano
      '#6b7280': '#374151', // Cinza
      '#374151': '#1f2937'  // Cinza escuro
    };
    return colorMap[backgroundColor] || '#1d4ed8';
  }
  
  /**
   * Obtém border radius baseado no tipo de nó
   */
  private static getBorderRadius(nodeType: string): number {
    const radiusMap: { [key: string]: number } = {
      'square': 8,
      'circle': 50, // Será sobrescrito pelo CSS
      'ellipse': 50, // Será sobrescrito pelo CSS
      'triangle': 0 // Triângulos usam clip-path
    };
    
    const radius = radiusMap[nodeType] || 8;
    
    // Log warning para tipos desconhecidos
    if (!radiusMap[nodeType]) {
      console.log(`⚠️ Tipo de nó desconhecido '${nodeType}' mapeado para border radius padrão`);
    }
    
    return radius;
  }
  
  /**
   * Valida dados antes da conversão
   */
  static validateAIData(aiData: AIFlowchartResponse): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Validar estrutura básica
    if (!aiData.title) {
      errors.push('Título é obrigatório');
    }
    
    if (!Array.isArray(aiData.nodes) || aiData.nodes.length === 0) {
      errors.push('Deve conter pelo menos um nó');
    }
    
    if (!Array.isArray(aiData.edges)) {
      errors.push('Edges deve ser um array');
    }
    
    // Validar nós
    const nodeIds = new Set<string>();
    aiData.nodes.forEach((node, index) => {
      if (!node.id) {
        errors.push(`Nó ${index} não tem ID`);
      } else if (nodeIds.has(node.id)) {
        errors.push(`ID duplicado: ${node.id}`);
      } else {
        nodeIds.add(node.id);
      }
      
      if (!node.type || !['square', 'circle', 'ellipse', 'triangle'].includes(node.type)) {
        errors.push(`Nó ${node.id} tem tipo inválido: ${node.type}`);
      }
      
      if (!node.label) {
        errors.push(`Nó ${node.id} não tem label`);
      }
      
      if (!node.position || typeof node.position.x !== 'number' || typeof node.position.y !== 'number') {
        errors.push(`Nó ${node.id} tem posição inválida`);
      }
      
      // Validações de warning
      if (!node.metadata?.category) {
        warnings.push(`Nó ${node.id} não tem categoria definida`);
      }
    });
    
    // Validar edges
    aiData.edges.forEach((edge, index) => {
      if (!edge.from || !edge.to) {
        errors.push(`Edge ${index} não tem origem ou destino`);
      } else {
        if (!nodeIds.has(edge.from)) {
          errors.push(`Edge ${index} referencia nó de origem inexistente: ${edge.from}`);
        }
        if (!nodeIds.has(edge.to)) {
          errors.push(`Edge ${index} referencia nó de destino inexistente: ${edge.to}`);
        }
      }
    });
    
    // Validações de estrutura de fluxo
    const startNodes = aiData.nodes.filter(n => n.metadata?.category === 'start');
    const endNodes = aiData.nodes.filter(n => n.metadata?.category === 'end');
    
    if (startNodes.length === 0) {
      warnings.push('Nenhum nó de início encontrado');
    }
    if (startNodes.length > 1) {
      warnings.push(`Múltiplos nós de início: ${startNodes.length}`);
    }
    if (endNodes.length === 0) {
      warnings.push('Nenhum nó de fim encontrado');
    }
    
    // Log warnings se existirem
    if (warnings.length > 0) {
      console.log(`⚠️ ${warnings.length} avisos de validação:`, warnings);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  /**
   * Otimiza dados AI antes da conversão
   */
  static optimizeAIData(aiData: AIFlowchartResponse): AIFlowchartResponse {
    // Remover nós duplicados
    const seenIds = new Set<string>();
    const uniqueNodes = aiData.nodes.filter(node => {
      if (seenIds.has(node.id)) {
        console.warn(`Removendo nó duplicado: ${node.id}`);
        return false;
      }
      seenIds.add(node.id);
      return true;
    });
    
    // Remover edges inválidas
    const nodeIds = new Set(uniqueNodes.map(n => n.id));
    const validEdges = aiData.edges.filter(edge => {
      const isValid = nodeIds.has(edge.from) && nodeIds.has(edge.to) && edge.from !== edge.to;
      if (!isValid) {
        console.warn(`Removendo edge inválida: ${edge.from} -> ${edge.to}`);
      }
      return isValid;
    });
    
    // Corrigir posições negativas
    const correctedNodes = uniqueNodes.map(node => ({
      ...node,
      position: {
        x: Math.max(50, node.position.x),
        y: Math.max(50, node.position.y)
      }
    }));
    
    return {
      ...aiData,
      nodes: correctedNodes,
      edges: validEdges
    };
  }
  
  /**
   * Converte dados com validação e otimização automática
   */
  static convertWithValidation(aiData: AIFlowchartResponse): {
    result: ReactFlowResult | null;
    validation: {
      isValid: boolean;
      errors: string[];
      warnings: string[];
    };
  } {
    // Log início da conversão
    console.log('🔄 Iniciando conversão para formato ReactFlow...');
    
    try {
      // 1. Validar dados originais
      console.log('🔄 Validando estrutura da resposta da IA...');
      const validation = this.validateAIData(aiData);
      
      if (!validation.isValid) {
        console.log(`❌ Validação inicial falhou: ${validation.errors.join(', ')}`);
        return {
          result: null,
          validation
        };
      }
      
      console.log('✅ Estrutura da IA validada com sucesso');
      
      // 2. Otimizar dados
      console.log('🔄 Otimizando dados antes da conversão...');
      const optimizedData = this.optimizeAIData(aiData);
      
      // 3. Converter para ReactFlow
      console.log('🔄 Iniciando conversão dos elementos...');
      const result = this.convertToReactFlow(optimizedData);
      
      // 4. Validar resultado
      console.log('🔄 Validando resultado da conversão...');
      if (result.nodes.length === 0) {
        const finalValidation = {
          ...validation,
          errors: [...validation.errors, 'Nenhum nó foi gerado']
        };
        console.log(`❌ Validação final falhou: ${finalValidation.errors.join(', ')}`);
        return {
          result: null,
          validation: finalValidation
        };
      }
      
      // Log de sucesso da conversão
      console.log(`✅ Convertido: ${result.nodes.length} nós, ${result.edges.length} conexões`);
      console.log('✅ Conversão bem-sucedida: estrutura ReactFlow gerada');
      
      // Adicionar metadados ao resultado
      const enhancedResult = {
        ...result,
        metadata: {
          nodeTypes: this.analyzeNodeTypes(result.nodes),
          complexity: this.calculateComplexity(result.nodes, result.edges),
          layoutType: 'hierarchical' as const
        }
      };
      
      // Log de estatísticas detalhadas
      this.logConversionStats(enhancedResult);
      
      return {
        result: enhancedResult,
        validation
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.log(`❌ Erro durante conversão: ${errorMessage}`);
      
      const validation = {
        isValid: false,
        errors: [`Erro na conversão: ${errorMessage}`],
        warnings: []
      };
      
      return {
        result: null,
        validation
      };
    }
  }
  
  /**
   * Analisa tipos de nós no resultado final
   */
  private static analyzeNodeTypes(nodes: Node[]): Record<string, number> {
    const typeCount: Record<string, number> = {};
    
    nodes.forEach(node => {
      const type = node.data._aiCategory || 'unknown';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    console.log('📊 Análise de tipos de nós:', typeCount);
    return typeCount;
  }
  
  /**
   * Calcula complexidade do fluxograma
   */
  private static calculateComplexity(nodes: Node[], edges: Edge[]): 'simple' | 'medium' | 'complex' {
    const nodeCount = nodes.length;
    const edgeCount = edges.length;
    const decisionNodes = nodes.filter(n => n.data._aiCategory === 'decision').length;
    
    let complexity: 'simple' | 'medium' | 'complex' = 'simple';
    
    if (nodeCount > 15 || edgeCount > 20 || decisionNodes > 5) {
      complexity = 'complex';
    } else if (nodeCount > 8 || edgeCount > 10 || decisionNodes > 2) {
      complexity = 'medium';
    }

    console.log(`📊 Complexidade calculada: ${complexity} (${nodeCount} nós, ${edgeCount} edges, ${decisionNodes} decisões)`);
    return complexity;
  }
  
  /**
   * Log detalhado das estatísticas de conversão
   */
  private static logConversionStats(result: ReactFlowResult): void {
    const stats = {
      totalNodes: result.nodes.length,
      totalEdges: result.edges.length,
      nodeTypes: result.metadata?.nodeTypes || {},
      complexity: result.metadata?.complexity || 'simple',
      layoutType: result.metadata?.layoutType || 'hierarchical'
    };

    console.log('📊 Estatísticas da conversão:', stats);
    
    // Log de resumo formatado
    const nodeTypesStr = Object.entries(stats.nodeTypes)
      .map(([type, count]) => `${count} ${type}`)
      .join(', ');
      
    console.log(`📈 Resumo: ${stats.totalNodes} nós (${nodeTypesStr}), ${stats.totalEdges} conexões, complexidade ${stats.complexity}`);
  }
  
  /**
   * Gera estatísticas dos dados convertidos
   */
  static generateStats(result: ReactFlowResult): {
    nodeStats: {
      total: number;
      byType: Record<string, number>;
      byCategory: Record<string, number>;
    };
    edgeStats: {
      total: number;
      withLabels: number;
      animated: number;
    };
    layoutStats: {
      width: number;
      height: number;
      density: number;
    };
  } {
    const nodeStats = {
      total: result.nodes.length,
      byType: {} as Record<string, number>,
      byCategory: {} as Record<string, number>
    };
    
    result.nodes.forEach(node => {
      const type = node.data.label || 'unknown';
      const category = node.data._aiCategory || 'unknown';
      
      nodeStats.byType[type] = (nodeStats.byType[type] || 0) + 1;
      nodeStats.byCategory[category] = (nodeStats.byCategory[category] || 0) + 1;
    });
    
    const edgeStats = {
      total: result.edges.length,
      withLabels: result.edges.filter(e => e.label).length,
      animated: result.edges.filter(e => e.animated).length
    };
    
    // Calcular dimensões do layout
    const positions = result.nodes.map(n => n.position);
    const minX = Math.min(...positions.map(p => p.x));
    const maxX = Math.max(...positions.map(p => p.x));
    const minY = Math.min(...positions.map(p => p.y));
    const maxY = Math.max(...positions.map(p => p.y));
    
    const width = maxX - minX + 200; // +200 para padding
    const height = maxY - minY + 200;
    const area = width * height;
    const density = result.nodes.length / (area / 10000); // nós por 100x100 pixels
    
    const layoutStats = {
      width: Math.round(width),
      height: Math.round(height),
      density: Math.round(density * 100) / 100
    };
    
    return {
      nodeStats,
      edgeStats,
      layoutStats
    };
  }
}