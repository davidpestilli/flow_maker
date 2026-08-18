// utils/nodeUtils.ts - Corrigido
import React, { useMemo } from 'react';
import type { ComponentType } from 'react';
import type { Node, NodeProps } from 'reactflow';
import { ContainerUtils, Z_INDEX_CONFIG } from '../types/containers';
import { isTextBoxNodeType, resolveTextBoxNodeType } from './textBoxUtils';
import TextBoxNode from '../components/TextBoxNode';
import { buildInteractionHint } from './interactionMeta';

interface PublishedFlowRef {
  id: string;
  title: string;
  nodes: unknown[];
  edges: unknown[];
}

// Função para preparar nós interativos (sem JSX)
export const useInteractiveNodes = (
  flowNodes: Node[],
  isEditMode: boolean,
  publishedFlows?: PublishedFlowRef[]
) => {
  return useMemo(() => {
    return flowNodes.map(node => {
      const isInteractive = node.data.isInteractive && node.data.actionType !== 'none';
      
      // Determinar o tipo correto do nó (containers e caixas de texto)
      let nodeType = node.type || 'custom';
      if (ContainerUtils.isContainerType(node.data.label)) {
        nodeType = node.data.label;
      } else if (isTextBoxNodeType(node.type) || isTextBoxNodeType(node.data.label)) {
        nodeType = resolveTextBoxNodeType(node.type, node.data);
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
          _interactionHint: isInteractive
            ? buildInteractionHint(node.data.actionType, node.data.linkedFlowId, publishedFlows)
            : undefined,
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
  }, [flowNodes, isEditMode, publishedFlows]);
};

// Factory function para criar nodeTypes (será usado no componente principal)
export const createNodeTypes = (
  CustomNode: ComponentType<NodeProps>, 
  ContainerNode: ComponentType<NodeProps>, 
  handleNodeTextUpdate: (nodeId: string, newText: string) => void, 
  handleContainerDataUpdate: (nodeId: string, data: unknown) => void,
  handleNodeResize?: (nodeId: string, width: number, height: number) => void,
) => {
  const renderTextBox = (props: NodeProps) =>
    React.createElement(TextBoxNode, {
      ...props,
      onTextUpdate: handleNodeTextUpdate,
      onNodeResize: handleNodeResize,
    });

  return {
    custom: (props: NodeProps) => CustomNode({ ...props, onTextUpdate: handleNodeTextUpdate }),
    textBox: renderTextBox,
    textBoxDotted: renderTextBox,
    // Containers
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