// PainelResumo/flowDataProcessing.ts - Processamento e sanitização de dados
import type { Node, Edge } from 'reactflow'
import type { FlowRecord } from './flowTypes'
import { ContainerUtilities } from './containerUtilities'

export class FlowDataProcessing {
  /**
   * Sanitiza dados dos nós para salvar no banco (atualizado para containers)
   */
  static sanitizeNodes(nodes: Node[]): any[] {
    return nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      zIndex: node.zIndex,
      data: {
        // Dados básicos
        label: node.data.label,
        text: node.data.text,
        
        // Estilo visual
        backgroundColor: node.data.backgroundColor,
        borderColor: node.data.borderColor,
        borderWidth: node.data.borderWidth,
        borderRadius: node.data.borderRadius,
        textColor: node.data.textColor,
        fontSize: node.data.fontSize,
        fontFamily: node.data.fontFamily,
        textAlign: node.data.textAlign,
        isBold: node.data.isBold,
        isItalic: node.data.isItalic,
        isStrikethrough: node.data.isStrikethrough,
        
        // Layout
        nodeWidth: node.data.nodeWidth,
        nodeHeight: node.data.nodeHeight,
        padding: node.data.padding,
        
        // Efeitos
        hasShadow: node.data.hasShadow,
        shadowOpacity: node.data.shadowOpacity,
        nodeOpacity: node.data.nodeOpacity,
        
        // Ícones e extras
        selectedIcon: node.data.selectedIcon,
        
        // Interatividade
        isInteractive: node.data.isInteractive,
        actionType: node.data.actionType,
        linkedFlowId: node.data.linkedFlowId,
        customContent: node.data.customContent,
        
        // Dados de containers (NOVO)
        containerData: node.data.containerData,
        
        // Metadados internos (para debugging)
        _originalData: node.data
      },
      selected: false,
      dragging: false
    }))
  }

  /**
   * Sanitiza dados das edges para salvar no banco
   */
  static sanitizeEdges(edges: Edge[]): any[] {
    return edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
      type: edge.type,
      animated: edge.animated,
      label: edge.label,
      style: edge.style,
      labelStyle: edge.labelStyle,
      markerEnd: edge.markerEnd,
      markerStart: edge.markerStart,
      data: edge.data,
      selected: false
    }))
  }

  /**
   * Analisa metadados do fluxo (atualizado para containers)
   */
  static analyzeFlowMetadata(nodes: Node[], edges: Edge[]) {
    const interactiveNodes = nodes.filter(node => node.data.isInteractive && node.data.actionType !== 'none')
    const usedShapes = [...new Set(nodes.map(node => node.data.label || 'square'))]
    const containerNodes = nodes.filter(node => ContainerUtilities.isContainerType(node.data?.label))
    const containedNodes = containerNodes.reduce((total, container) => 
      total + (container.data?.containerData?.containedNodes?.length || 0), 0)
    
    let complexity: 'simple' | 'medium' | 'complex' = 'simple'
    if (nodes.length > 10 || edges.length > 15 || interactiveNodes.length > 5 || containerNodes.length > 3) {
      complexity = 'complex'
    } else if (nodes.length > 5 || edges.length > 7 || interactiveNodes.length > 2 || containerNodes.length > 1) {
      complexity = 'medium'
    }

    return {
      node_count: nodes.length,
      edge_count: edges.length,
      has_interactive_nodes: interactiveNodes.length > 0,
      interactive_nodes_count: interactiveNodes.length,
      used_shapes: usedShapes,
      flow_complexity: complexity,
      // Novos campos para containers
      container_count: containerNodes.length,
      used_container_types: [...new Set(containerNodes.map(n => n.data?.label))],
      total_contained_nodes: containedNodes
    }
  }

  /**
   * Migra dados antigos para suporte a containers
   */
  static migrateToContainerSupport(record: any): any {
    return {
      ...record,
      metadata: {
        ...record.metadata,
        version: '2.0',
        container_count: 0,
        used_container_types: [],
        total_contained_nodes: 0
      },
      settings: {
        ...record.settings,
        container_settings: {
          default_snap_threshold: 20,
          auto_snap_enabled: true,
          container_z_index: 1
        }
      }
    };
  }
}