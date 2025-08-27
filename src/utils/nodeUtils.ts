// utils/nodeUtils.ts - Corrigido
import { useMemo } from 'react';
import type { ComponentType } from 'react';
import type { Node, NodeProps } from 'reactflow';
import { ContainerUtils, Z_INDEX_CONFIG } from '../types/containers';

// Função para preparar nós interativos (sem JSX)
export const useInteractiveNodes = (flowNodes: Node[], isEditMode: boolean) => {
  return useMemo(() => {
    return flowNodes.map(node => {
      const isInteractive = node.data.isInteractive && node.data.actionType !== 'none';
      
      // NOVO: Determinar o tipo correto do nó (incluindo containers)
      let nodeType = 'custom';
      if (ContainerUtils.isContainerType(node.data.label)) {
        nodeType = node.data.label; // containerSimple, poolHorizontal3, etc.
      }
      
      return {
        ...node,
        type: nodeType, // ATUALIZADO: Usar tipo específico para containers
        data: {
          ...node.data,
          // Não modificar o texto do nó - mantém original
          text: node.data.text || node.data.label,
          // Adicionar flag para renderização especial no modo interativo
          _isInteractiveMode: !isEditMode,
          _isClickable: isInteractive,
          // NOVO: Garantir que containers tenham Z-index baixo
          zIndex: ContainerUtils.isContainerType(node.data.label) ? 
            Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES,
          // NOVO: Inicializar containerData se for um container
          containerData: ContainerUtils.isContainerType(node.data.label) ? 
            (node.data.containerData || ContainerUtils.createDefaultContainerData(node.data.label)) : 
            undefined
        },
        selected: false, // Garantir que não esteja selecionado
        dragging: false,
        // NOVO: Containers têm Z-index baixo
        zIndex: ContainerUtils.isContainerType(node.data.label) ? 
          Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES
      };
    });
  }, [flowNodes, isEditMode]);
};

// Factory function para criar nodeTypes (será usado no componente principal)
export const createNodeTypes = (
  CustomNode: ComponentType<NodeProps>, 
  ContainerNode: ComponentType<NodeProps>, 
  handleNodeTextUpdate: (nodeId: string, newText: string) => void, 
  handleContainerDataUpdate: (nodeId: string, data: unknown) => void
) => {
  return {
    custom: (props: NodeProps) => CustomNode({ ...props, onTextUpdate: handleNodeTextUpdate }),
    // NOVOS: Containers
    containerSimple: (props: NodeProps) => (
      ContainerNode({ ...props, onTextUpdate: handleNodeTextUpdate, onContainerDataUpdate: handleContainerDataUpdate })
    ),
    poolHorizontal3: (props: NodeProps) => (
      ContainerNode({ ...props, onTextUpdate: handleNodeTextUpdate, onContainerDataUpdate: handleContainerDataUpdate })
    ),
    poolHorizontalAlt: (props: NodeProps) => (
      ContainerNode({ ...props, onTextUpdate: handleNodeTextUpdate, onContainerDataUpdate: handleContainerDataUpdate })
    ),
    poolVertical3: (props: NodeProps) => (
      ContainerNode({ ...props, onTextUpdate: handleNodeTextUpdate, onContainerDataUpdate: handleContainerDataUpdate })
    ),
    poolVerticalAlt: (props: NodeProps) => (
      ContainerNode({ ...props, onTextUpdate: handleNodeTextUpdate, onContainerDataUpdate: handleContainerDataUpdate })
    ),
    listContainer: (props: NodeProps) => (
      ContainerNode({ ...props, onTextUpdate: handleNodeTextUpdate, onContainerDataUpdate: handleContainerDataUpdate })
    )
  };
};