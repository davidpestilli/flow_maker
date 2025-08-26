// handlers/useCanvasHandlers.ts - Hook principal que orquestra todos os handlers
import { useCallback, useEffect } from "react";
import type { Node, Edge, NodeChange } from "reactflow";
import type { ContainerData } from '../../../types/containers';

import { useNodeUpdateHandlers } from './nodeUpdateHandlers';
import { useNodeInteractionHandlers } from './nodeInteractionHandlers';
import { useEdgeInteractionHandlers } from './edgeInteractionHandlers';
import { useCanvasInteractionHandlers } from './canvasInteractionHandlers';
import { useSelectionHandlers } from './selectionHandlers';

export const useCanvasHandlers = (
  nodes: Node[],
  edges: Edge[],
  setNodes: any,
  setEdges: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  onMultipleNodesSelect: any,
  onMultipleEdgesSelect: any,
  onCanvasDataUpdate: any,
  detachableMode: boolean,
  reconnectionMode: any,
  draggedEdge: string | null,
  originalEdge: Edge | null,
  setDraggedEdge: any,
  setOriginalEdge: any,
  setHoveredNode: any,
  setMousePosition: any,
  addToHistory?: () => void
) => {
  // Handlers para atualização de nós e edges
  const nodeUpdateHandlers = useNodeUpdateHandlers(setNodes, setEdges, undefined, addToHistory);
  
  // Handlers para interação com nós
  const nodeInteractionHandlers = useNodeInteractionHandlers(
    nodes,
    edges,
    setNodes,
    setEdges,
    onNodeSelect,
    onEdgeSelect,
    detachableMode,
    draggedEdge,
    originalEdge,
    setDraggedEdge,
    setOriginalEdge,
    setHoveredNode,
    setMousePosition
  );
  
  // Handlers para interação com edges
  const edgeInteractionHandlers = useEdgeInteractionHandlers(
    setNodes,
    setEdges,
    onNodeSelect,
    onEdgeSelect,
    detachableMode,
    reconnectionMode,
    draggedEdge,
    setDraggedEdge,
    setOriginalEdge,
    setMousePosition
  );
  
  // Handlers para interação com canvas
  const canvasInteractionHandlers = useCanvasInteractionHandlers(
    draggedEdge,
    originalEdge,
    setEdges,
    setNodes,
    onNodeSelect,
    onEdgeSelect,
    setDraggedEdge,
    setOriginalEdge,
    setHoveredNode
  );
  
  // Handlers para seleção
  const selectionHandlers = useSelectionHandlers(
    nodes,
    setNodes,
    onNodeSelect,
    onEdgeSelect,
    onMultipleNodesSelect,
    onMultipleEdgesSelect
  );

  // Enviar dados do canvas para o App quando houver mudanças
  useEffect(() => {
    if (onCanvasDataUpdate) {
      onCanvasDataUpdate(nodes, edges);
    }
  }, [nodes, edges, onCanvasDataUpdate]);

  return {
    // Node update handlers
    handleNodeTextUpdate: nodeUpdateHandlers.handleNodeTextUpdate,
    handleNodeResize: nodeUpdateHandlers.handleNodeResize,
    handleContainerDataUpdate: nodeUpdateHandlers.handleContainerDataUpdate,
    handleUpdateNode: nodeUpdateHandlers.handleUpdateNode,
    handleUpdateEdge: nodeUpdateHandlers.handleUpdateEdge,
    
    // Node interaction handlers
    handleNodeClick: nodeInteractionHandlers.handleNodeClick,
    handleNodeMouseEnter: nodeInteractionHandlers.handleNodeMouseEnter,
    handleNodeMouseLeave: nodeInteractionHandlers.handleNodeMouseLeave,
    handleNodesChange: nodeInteractionHandlers.handleNodesChange,
    
    // Edge interaction handlers
    handleEdgeClick: edgeInteractionHandlers.handleEdgeClick,
    handleEdgeClickWithMode: edgeInteractionHandlers.handleEdgeClickWithMode,
    
    // Canvas interaction handlers
    handlePaneClick: canvasInteractionHandlers.handlePaneClick,
    
    // Selection handlers
    handleSelectionChange: selectionHandlers.handleSelectionChange
  };
};