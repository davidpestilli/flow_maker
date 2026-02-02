import { useState, useCallback, useEffect, useMemo } from "react";
import { ReconnectionMode } from '../../types/detachableConnections';
import ReactFlow, {
  Controls,
  Background,
  BackgroundVariant,
  useReactFlow,
  useNodesState,
  useEdgesState,
  ConnectionMode,
  reconnectEdge,
  useViewport,
} from "reactflow";
import type { Connection } from "reactflow";
import type { Node, Edge } from "reactflow";
import { ContainerUtils, Z_INDEX_CONFIG } from '../../types/containers';

import { SelectionBox } from '../../components/SelectionBox';
import { useAreaSelection } from '../../hooks/useAreaSelection';
import { useCanvasHistory } from '../../hooks/useCanvasHistory';
import { useCanvasKeyboard } from '../../hooks/useCanvasKeyboard';

import { DetachableConnectionsOverlay } from './DetachableConnectionsOverlay';
import InstructionsPanel from './InstructionsPanel';

import { useDetachableConnections } from '../hooks/useDetachableConnections';
import { useZIndexManagement } from '../hooks/useZIndexManagement';
import { useCanvasUtils } from '../utils/canvasUtils';
import { useNodeFactory } from '../utils/nodeFactory';
import { useEdgeUtils, edgeTypes, initialEdges } from '../utils/edgeUtils';
import { defaultEdgeType } from '../../config/reactFlowConfig';
import { useCanvasHandlers } from '../hooks/useCanvasHandlers';

import type { CriacaoCanvasProps } from '../types/criacaoTypes';

const initialNodes: Node[] = [];

export const CriacaoCanvas = ({ 
  selectedNode: _selectedNode,
  onNodeSelect, 
  onEdgeSelect, 
  setUpdateNodeFunc, 
  setUpdateEdgeFunc,
  onMultipleNodesSelect,
  onMultipleEdgesSelect,
  onCanvasDataUpdate,
  setLoadCanvasDataFunc,
  detachableMode: propDetachableMode,
  setDetachableMode: propSetDetachableMode,
  onCancelDetachableOperation: propOnCancelDetachableOperation,
  activateReconnectionMode: propActivateReconnectionMode,
  reconnectionMode: propReconnectionMode,
  startEdgeDetaching: propStartEdgeDetaching,
  registerAddShape: propRegisterAddShape, // NOVO
  headerCollapsed = false
}: CriacaoCanvasProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { project } = useReactFlow();
  const [showInstructions, setShowInstructions] = useState(false);
  
  // NOVO: Sistema de foco para SmartEdge
  const [focusedEdgeId, setFocusedEdgeId] = useState<string | null>(null);

  // Hook para conexões desacopláveis
  const detachableHook = useDetachableConnections(setEdges);
  
  // Usar as props se disponíveis, senão usar o hook local
  const detachableMode = propDetachableMode !== undefined ? propDetachableMode : detachableHook.detachableMode;
  const setDetachableMode = propSetDetachableMode || detachableHook.setDetachableMode;
  const reconnectionMode = propReconnectionMode || 'target'; // Default para target se não especificado
  const onCancelDetachableOperation = propOnCancelDetachableOperation || detachableHook.cancelDetachableOperation;
  
  // Outras propriedades do hook
  const {
    draggedEdge,
    setDraggedEdge,
    hoveredNode,
    setHoveredNode,
    mousePosition,
    setMousePosition,
    originalEdge,
    setOriginalEdge
  } = detachableHook;

  // Hook para gerenciar z-index
  useZIndexManagement(nodes);

  // Utils do canvas
  const { loadCanvasData, handleDrop, handleDragOver } = useCanvasUtils();

  // Factory de nós será inicializada após os handlers estarem prontos

  // Utils de edges
  const { onConnect, isValidConnection } = useEdgeUtils(setEdges);

  // Obter nós e edges selecionados (movido para cima)
  const selectedNodes = nodes.filter(node => node.selected);
  const selectedEdges = edges.filter(edge => edge.selected);

  // Hook de histórico e clipboard (movido para cima para estar disponível nos handlers)
  const {
    addToHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    copySelection,
    cutSelection,
    pasteSelection,
    deleteSelection,
    hasClipboard,
    clipboardType,
    historyLength,
    currentHistoryIndex
  } = useCanvasHistory(nodes, edges, setNodes, setEdges, selectedNodes, selectedEdges);

  // Handlers do canvas
  const {
    handleNodeTextUpdate,
    handleNodeResize,
    handleContainerDataUpdate,
    handleUpdateNode,
    handleUpdateEdge,
    handleNodeClick,
    handleNodeMouseEnter,
    handleNodeMouseLeave,
    handleNodesChange,
    handleEdgeClick,
    handleEdgeClickWithMode,
    handlePaneClick,
    handleSelectionChange
  } = useCanvasHandlers(
    nodes,
    edges,
    setNodes,
    setEdges,
    onNodeSelect,
    onEdgeSelect,
    onMultipleNodesSelect,
    onMultipleEdgesSelect,
    onCanvasDataUpdate,
    detachableMode,
    reconnectionMode,
    draggedEdge,
    originalEdge,
    setDraggedEdge,
    setOriginalEdge,
    setHoveredNode,
    setMousePosition,
    addToHistory
  );

  // Função para iniciar detaching diretamente
  const startEdgeDetaching = useCallback((edgeId: string, mode: ReconnectionMode) => {
    
    // Encontrar a edge pelo ID
    const targetEdge = edges.find(e => e.id === edgeId);
    if (targetEdge && detachableMode) {
      
      // Simular evento de clique na edge
      const fakeEvent = {
        preventDefault: () => {},
        stopPropagation: () => {},
        clientX: window.innerWidth / 2,
        clientY: window.innerHeight / 2
      } as any;
      
      handleEdgeClickWithMode(fakeEvent, targetEdge, mode);
    } else {
    }
  }, [edges, detachableMode, handleEdgeClickWithMode]);

  // Factory de nós com handlers corretos e memoização adequada
  const { nodeTypes: updatedNodeTypes } = useNodeFactory(
    handleNodeTextUpdate, 
    handleContainerDataUpdate, 
    handleNodeResize
  );
  
  // NOVO: Função para adicionar forma com clique (sem arrastar)
  const { x, y, zoom } = useViewport();
  const handleAddShape = useCallback((shapeType: string) => {
    // Calcular posição no centro do viewport visível
    const viewportCenter = {
      x: (window.innerWidth / 2 - x) / zoom,
      y: (window.innerHeight / 2 - y) / zoom
    };
    
    // Detectar se é container
    const isContainer = ContainerUtils.isContainerType(shapeType);

    let newNodeData: any = {
      label: shapeType,
      text: shapeType,
      backgroundColor: "#ffffff",
      borderColor: "#9ca3af",
      textColor: "#000000",
      fontSize: 14,
      fontFamily: "Inter",
      textAlign: "center",
      isBold: false,
      isItalic: false,
      isStrikethrough: false,
      nodeWidth: "auto",
      nodeHeight: "auto",
      padding: 24,
      borderWidth: 2,
      borderRadius: 8,
      hasShadow: true,
      shadowOpacity: 0.1,
      nodeOpacity: 1,
      selectedIcon: "",
      isInteractive: false,
      actionType: 'none',
      linkedFlowId: '',
      customContent: {},
    };

    // Configurações específicas para containers
    if (isContainer) {
      const containerData = ContainerUtils.createDefaultContainerData(shapeType);
      newNodeData = {
        ...newNodeData,
        containerData,
        width: containerData.minWidth,
        height: containerData.minHeight,
      };
    }

    // Customizações específicas para paralelogramo
    if (shapeType === 'parallelogram') {
      newNodeData.text = "parallelogram";
    }

    // Configurações específicas para TextBox
    if (shapeType === 'textBox') {
      newNodeData = {
        ...newNodeData,
        label: 'textBox',
        text: 'Digite seu texto aqui...',
        width: 200,
        height: 100,
        minWidth: 100,
        minHeight: 50,
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        borderWidth: 0,
        padding: 8,
        hasShadow: false,
      };
    }

    const newNode: Node = {
      id: `${shapeType}-${Date.now()}`,
      type: isContainer ? shapeType : (shapeType === 'textBox' ? 'textBox' : "custom"),
      position: viewportCenter,
      data: newNodeData,
      zIndex: isContainer ? Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES
    };

    setNodes((nds: Node[]) => nds.concat(newNode));
    addToHistory(); // Adicionar ao histórico
  }, [x, y, zoom, setNodes, addToHistory]);
  
  // NOVO: Função para limpar todas as conexões
  const handleClearConnections = useCallback(() => {
    if (window.confirm('Tem certeza que deseja remover TODAS as conexões do canvas?')) {
      addToHistory(); // Adicionar ao histórico antes da mudança
      setEdges([]); // Limpar todas as edges
      setFocusedEdgeId(null); // Limpar foco
    }
  }, [setEdges, addToHistory]);
  
  // NOVO: Função para alinhar automaticamente todas as conexões
  const handleAlignConnections = useCallback(() => {
    // Para SmartEdge, recalcular o melhor alinhamento para cada conexão
    setEdges(edges => edges.map(edge => {
      if (edge.type === 'smartEdge' || defaultEdgeType === 'smartEdge') {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);
        
        if (sourceNode && targetNode) {
          // Determinar melhor tipo de conexão baseado nas posições
          const dx = targetNode.position.x - sourceNode.position.x;
          const dy = targetNode.position.y - sourceNode.position.y;
          
          const absX = Math.abs(dx);
          const absY = Math.abs(dy);
          
          let sourceHandle: string, targetHandle: string, connectionSide: string;
          
          // Alinhar baseado na distância maior
          if (absY > absX) {
            // Vertical
            if (dy < 0) {
              sourceHandle = 'top';
              targetHandle = 'bottom';
              connectionSide = 'top';
            } else {
              sourceHandle = 'bottom';
              targetHandle = 'top';
              connectionSide = 'bottom';
            }
          } else {
            // Horizontal
            if (dx < 0) {
              sourceHandle = 'left';
              targetHandle = 'right';
              connectionSide = 'side';
            } else {
              sourceHandle = 'right';
              targetHandle = 'left';
              connectionSide = 'side';
            }
          }
          
          return {
            ...edge,
            type: 'smartEdge',
            sourceHandle,
            targetHandle,
            data: {
              ...edge.data,
              connectionSide
            }
          };
        }
      }
      return edge;
    }));
    
    addToHistory(); // Adicionar ao histórico
  }, [edges, nodes, setEdges, addToHistory]);
  
  // NOVO: Sistema de foco para SmartEdge - Callback para focar em uma edge
  const handleEdgeFocus = useCallback((edgeId: string) => {
    setFocusedEdgeId(edgeId);
  }, []);
  
  // NOVO: Mapear edges com informação de foco para SmartEdge
  const edgesWithFocus = useMemo(() => {
    return edges.map(edge => ({
      ...edge,
      data: {
        ...edge.data,
        isFocused: edge.id === focusedEdgeId,
        onFocus: handleEdgeFocus
      }
    }));
  }, [edges, focusedEdgeId, handleEdgeFocus]);
  
  // NOVO: Limpar foco quando clicar no canvas
  const handlePaneClickExtended = useCallback((event: any) => {
    setFocusedEdgeId(null); // Limpar foco ao clicar fora
    handlePaneClick(event);
  }, [handlePaneClick]);

  // Registrar funções de atualização
  useEffect(() => {
    setUpdateNodeFunc(handleUpdateNode);
    setUpdateEdgeFunc(handleUpdateEdge); 
    if (setLoadCanvasDataFunc) {
      setLoadCanvasDataFunc((newNodes: Node[], newEdges: Edge[]) => 
        loadCanvasData(newNodes, newEdges, setNodes, setEdges, onNodeSelect, onEdgeSelect, setShowInstructions)
      );
    }
    // Registrar função de detaching se fornecida
    if (propStartEdgeDetaching) {
      propStartEdgeDetaching(startEdgeDetaching);
    }
    // NOVO: Registrar função de adicionar formas se fornecida
    if (propRegisterAddShape) {
      propRegisterAddShape(handleAddShape);
    }
  }, [handleUpdateNode, handleUpdateEdge, setUpdateNodeFunc, setUpdateEdgeFunc, setLoadCanvasDataFunc, propStartEdgeDetaching, startEdgeDetaching, propRegisterAddShape, handleAddShape]);

  // Hook de área de seleção
  const {
    selectionState,
    startSelection,
    updateSelection,
    endSelection,
    selectionRef
  } = useAreaSelection(nodes, edges, handleSelectionChange);

  // Função para selecionar todos os elementos
  const selectAll = useCallback(() => {
    setNodes(prev => prev.map(node => ({ ...node, selected: true })));
    setEdges(prev => prev.map(edge => ({ ...edge, selected: true })));
  }, [setNodes, setEdges]);

  // Função para cancelar operações (Escape)
  const handleEscape = useCallback(() => {
    // Desselecionar todos os elementos
    setNodes(prev => prev.map(node => ({ ...node, selected: false })));
    setEdges(prev => prev.map(edge => ({ ...edge, selected: false })));
    
    // Limpar foco de edges
    setFocusedEdgeId(null);
    
    // Cancelar modo de reconexão se ativo
    if (detachableMode) {
      onCancelDetachableOperation();
    }
    
  }, [setNodes, setEdges, detachableMode, onCancelDetachableOperation]);
  
  // Wrapper customizado para deleteSelection que também deleta edge focada
  const handleDelete = useCallback(() => {
    // Se há uma edge focada, deletá-la
    if (focusedEdgeId) {
      setEdges(prev => prev.filter(edge => edge.id !== focusedEdgeId));
      setFocusedEdgeId(null);
    }
    
    // Deletar elementos selecionados normalmente
    deleteSelection();
  }, [focusedEdgeId, deleteSelection, setEdges]);

  // Hook de atalhos de teclado
  useCanvasKeyboard({
    onUndo: undo,
    onRedo: redo,
    onCopy: copySelection,
    onCut: cutSelection,
    onPaste: pasteSelection,
    onDelete: handleDelete, // Usar o wrapper customizado
    onSelectAll: selectAll,
    onEscape: handleEscape
  }, true); // Sempre habilitado quando o canvas está ativo

  // Wrapper para handleNodesChange que adiciona histórico quando necessário
  const wrappedHandleNodesChange = useCallback((changes: any[]) => {
    // Verificar se há mudanças de posição (que devem ser registradas no histórico)
    const hasPositionChanges = changes.some(change => 
      change.type === 'position' && change.dragging === false
    );
    
    // Adicionar ao histórico se há mudanças de posição finalizadas
    if (hasPositionChanges) {
      addToHistory();
    }
    
    // Chamar o handler original
    handleNodesChange(changes);
  }, [handleNodesChange, addToHistory]);

  // Wrapper para onConnect que adiciona histórico
  const wrappedOnConnect = useCallback((connection: any) => {
    // Adicionar ao histórico antes de criar a conexão
    addToHistory();
    
    // Chamar o handler original
    onConnect(connection);
  }, [onConnect, addToHistory]);

  // Wrapper para onDrop que adiciona histórico
  const wrappedOnDrop = useCallback((event: any) => {
    // Adicionar ao histórico antes de adicionar novo elemento
    addToHistory();
    
    // Chamar o handler original
    handleDrop(event, project, setNodes);
  }, [handleDrop, project, setNodes, addToHistory]);

  // Handler para reconexão nativa de edges (arrastar extremidades)
  const onReconnect = useCallback(
    (oldEdge: Edge, newConnection: Connection) => {
      // Adicionar ao histórico antes da reconexão
      addToHistory();
      // Usar reconnectEdge do ReactFlow para atualizar a edge
      setEdges((edges) => reconnectEdge(oldEdge, newConnection, edges));
    },
    [setEdges, addToHistory]
  );

  // Event listeners para seleção por área
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      updateSelection(event);
    };

    const handleMouseUp = () => {
      endSelection();
    };

    if (selectionState.isSelecting) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [selectionState.isSelecting, updateSelection, endSelection]);

  return (
    <div 
      ref={selectionRef}
      style={{ width: '100%', height: '100%', position: 'relative' }}
      onMouseDown={startSelection}
    >
      <ReactFlow
        nodes={nodes}
        edges={edgesWithFocus}
        onNodesChange={wrappedHandleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={wrappedOnConnect}
        onDrop={wrappedOnDrop}
        onDragOver={handleDragOver}
        onPaneClick={handlePaneClickExtended}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
        onSelectionChange={handleSelectionChange}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
        selectionOnDrag={false}
        panOnDrag={!selectionState.isSelecting}
        nodesDraggable={!selectionState.isSelecting}
        multiSelectionKeyCode={['Shift']}
        nodeTypes={updatedNodeTypes}
        edgeTypes={edgeTypes}
        connectionMode={ConnectionMode.Loose}
        connectOnClick={false}
        elementsSelectable={true}
        nodesConnectable={true}
        edgesUpdatable={true}
        edgesReconnectable={true}
        reconnectRadius={15}
        onReconnect={onReconnect}
        snapToGrid={true}
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          animated: true,
          type: defaultEdgeType,
          style: { cursor: 'pointer' },
        }}
        selectNodesOnDrag={false}
        deleteKeyCode="Delete"
        isValidConnection={isValidConnection}
        fitView
        style={{ width: '100%', height: '100%' }}
      >
        <Controls 
          showInteractive={false}
        />
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={12} 
          size={1} 
          color="#e5e7eb"
        />

        {/* Painel de instruções com histórico e clipboard integrados */}
        <InstructionsPanel
          showInstructions={showInstructions}
          setShowInstructions={setShowInstructions}
          detachableMode={detachableMode}
          canUndo={canUndo}
          canRedo={canRedo}
          hasClipboard={hasClipboard}
          clipboardType={clipboardType}
          historyLength={historyLength}
          currentHistoryIndex={currentHistoryIndex}
          headerCollapsed={headerCollapsed}
          onClearConnections={handleClearConnections} // NOVO
          onAlignConnections={handleAlignConnections} // NOVO
        />
        
        {/* Componente de seleção visual */}
        <SelectionBox 
          startPosition={selectionState.startPosition}
          currentPosition={selectionState.currentPosition}
          isVisible={selectionState.isSelecting}
        />
      </ReactFlow>

      {/* Overlay para feedback de conexões desacopláveis */}
      <DetachableConnectionsOverlay
        detachableMode={detachableMode}
        draggedEdge={draggedEdge}
        hoveredNode={hoveredNode}
        mousePosition={mousePosition}
      />
    </div>
  );
};