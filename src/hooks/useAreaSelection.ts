// useAreaSelection.ts - Hook personalizado para gerenciar seleção por área
import { useState, useCallback, useRef } from 'react';
import type { Node, Edge } from 'reactflow';
import { useReactFlow } from 'reactflow';

interface SelectionState {
  isSelecting: boolean;
  startPosition: { x: number; y: number };
  currentPosition: { x: number; y: number };
  selectedNodes: Node[];
  selectedEdges: Edge[];
}

export const useAreaSelection = (
  nodes: Node[],
  edges: Edge[],
  onSelectionChange: (selectedElements: { nodes: Node[]; edges: Edge[] }) => void
) => {
  const reactFlowInstance = useReactFlow();
  const screenToFlowPosition = reactFlowInstance?.screenToFlowPosition;
  const [selectionState, setSelectionState] = useState<SelectionState>({
    isSelecting: false,
    startPosition: { x: 0, y: 0 },
    currentPosition: { x: 0, y: 0 },
    selectedNodes: [],
    selectedEdges: []
  });

  const selectionRef = useRef<HTMLDivElement>(null);

  // Função para verificar se um ponto está dentro do retângulo de seleção
  const isPointInSelection = useCallback((
    point: { x: number; y: number }, 
    start: { x: number; y: number }, 
    end: { x: number; y: number }
  ) => {
    const minX = Math.min(start.x, end.x);
    const maxX = Math.max(start.x, end.x);
    const minY = Math.min(start.y, end.y);
    const maxY = Math.max(start.y, end.y);

    return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
  }, []);

  // Função para verificar se um nó está dentro da área de seleção
  const isNodeInSelection = useCallback((
    node: Node, 
    start: { x: number; y: number }, 
    end: { x: number; y: number }
  ) => {
    const nodeCenter = {
      x: node.position.x + (node.width || 100) / 2,
      y: node.position.y + (node.height || 50) / 2
    };
    return isPointInSelection(nodeCenter, start, end);
  }, [isPointInSelection]);

  // Função para verificar se uma edge está dentro da área de seleção
  const isEdgeInSelection = useCallback((
    edge: Edge, 
    start: { x: number; y: number }, 
    end: { x: number; y: number }
  ) => {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);
    
    if (!sourceNode || !targetNode) return false;

    const sourcePoint = {
      x: sourceNode.position.x + (sourceNode.width || 100) / 2,
      y: sourceNode.position.y + (sourceNode.height || 50) / 2
    };
    
    const targetPoint = {
      x: targetNode.position.x + (targetNode.width || 100) / 2,
      y: targetNode.position.y + (targetNode.height || 50) / 2
    };

    // Verifica se pelo menos um dos pontos da edge está na seleção
    return isPointInSelection(sourcePoint, start, end) || isPointInSelection(targetPoint, start, end);
  }, [nodes, isPointInSelection]);

  // Iniciar seleção
  const startSelection = useCallback((event: React.MouseEvent) => {
    // Só inicia seleção se não está clicando em um nó ou edge
    const target = event.target as HTMLElement;
    if (target.closest('.react-flow__node') || target.closest('.react-flow__edge')) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const startPos = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    setSelectionState({
      isSelecting: true,
      startPosition: startPos,
      currentPosition: startPos,
      selectedNodes: [],
      selectedEdges: []
    });

    event.preventDefault();
  }, []);

  // Atualizar seleção durante o arraste
  const updateSelection = useCallback((event: MouseEvent) => {
    if (!selectionState.isSelecting) return;

    const rect = selectionRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentPos = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    // Converter posições da tela para coordenadas do flow
    if (!screenToFlowPosition) return;
    
    const startFlowPos = screenToFlowPosition(selectionState.startPosition);
    const currentFlowPos = screenToFlowPosition(currentPos);

    // Encontrar nós e edges dentro da área de seleção
    const selectedNodes = nodes.filter(node => isNodeInSelection(node, startFlowPos, currentFlowPos));
    const selectedEdges = edges.filter(edge => isEdgeInSelection(edge, startFlowPos, currentFlowPos));

    setSelectionState(prev => ({
      ...prev,
      currentPosition: currentPos,
      selectedNodes,
      selectedEdges
    }));
  }, [
    selectionState.isSelecting, 
    selectionState.startPosition, 
    screenToFlowPosition, 
    nodes, 
    edges, 
    isNodeInSelection, 
    isEdgeInSelection
  ]);

  // Finalizar seleção
  const endSelection = useCallback(() => {
    if (!selectionState.isSelecting) return;

    // Notificar sobre a seleção final
    onSelectionChange({
      nodes: selectionState.selectedNodes,
      edges: selectionState.selectedEdges
    });

    setSelectionState(prev => ({
      ...prev,
      isSelecting: false
    }));
  }, [
    selectionState.isSelecting, 
    selectionState.selectedNodes, 
    selectionState.selectedEdges, 
    onSelectionChange
  ]);

  return {
    selectionState,
    startSelection,
    updateSelection,
    endSelection,
    selectionRef
  };
};