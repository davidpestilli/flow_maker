import { useState, useCallback, useEffect } from "react";
import { ReconnectionMode } from '../../types/detachableConnections';
import ReactFlow, {
  Controls,
  Background,
  BackgroundVariant,
  useReactFlow,
  useNodesState,
  useEdgesState,
  ConnectionMode,
} from "reactflow";
import type { Node, Edge } from "reactflow";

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
  onClipboardCopy,
  onClipboardPaste,
  detachableMode: propDetachableMode,
  setDetachableMode: propSetDetachableMode,
  onCancelDetachableOperation: propOnCancelDetachableOperation,
  activateReconnectionMode: propActivateReconnectionMode,
  reconnectionMode: propReconnectionMode,
  startEdgeDetaching: propStartEdgeDetaching,
  headerCollapsed = false
}: CriacaoCanvasProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { project } = useReactFlow();
  const [showInstructions, setShowInstructions] = useState(false);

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

  // Factory de nós
  const { nodeTypes } = useNodeFactory(
    useCallback(() => {}, []), // será preenchido pelos handlers
    useCallback(() => {}, [])  // será preenchido pelos handlers
  );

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
    console.log('🎯 startEdgeDetaching chamado:', { edgeId, mode });
    
    // Encontrar a edge pelo ID
    const targetEdge = edges.find(e => e.id === edgeId);
    if (targetEdge && detachableMode) {
      console.log('✅ Executando detaching direto para edge:', edgeId);
      
      // Simular evento de clique na edge
      const fakeEvent = {
        preventDefault: () => {},
        stopPropagation: () => {},
        clientX: window.innerWidth / 2,
        clientY: window.innerHeight / 2
      } as any;
      
      handleEdgeClickWithMode(fakeEvent, targetEdge, mode);
    } else {
      console.warn('❌ Não foi possível executar detaching:', { targetEdge: !!targetEdge, detachableMode });
    }
  }, [edges, detachableMode, handleEdgeClickWithMode]);

  // Atualizar nodeTypes com os handlers corretos
  const updatedNodeTypes = useNodeFactory(handleNodeTextUpdate, handleContainerDataUpdate).nodeTypes;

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
      console.log('🔧 startEdgeDetaching registrada');
    }
  }, [handleUpdateNode, handleUpdateEdge, setUpdateNodeFunc, setUpdateEdgeFunc, setLoadCanvasDataFunc, propStartEdgeDetaching, startEdgeDetaching]);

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
    console.log('🎯 Selecionados todos os elementos');
  }, [setNodes, setEdges]);

  // Função para cancelar operações (Escape)
  const handleEscape = useCallback(() => {
    // Desselecionar todos os elementos
    setNodes(prev => prev.map(node => ({ ...node, selected: false })));
    setEdges(prev => prev.map(edge => ({ ...edge, selected: false })));
    
    // Cancelar modo de reconexão se ativo
    if (detachableMode) {
      onCancelDetachableOperation();
    }
    
    console.log('⏭️ Operação cancelada (Escape)');
  }, [setNodes, setEdges, detachableMode, onCancelDetachableOperation]);

  // Hook de atalhos de teclado
  useCanvasKeyboard({
    onUndo: undo,
    onRedo: redo,
    onCopy: copySelection,
    onCut: cutSelection,
    onPaste: pasteSelection,
    onDelete: deleteSelection,
    onSelectAll: selectAll,
    onEscape: handleEscape,
    // Clipboard handlers (cross-tab)
    onClipboardCopy: onClipboardCopy,
    onClipboardPaste: onClipboardPaste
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
        edges={edges}
        onNodesChange={wrappedHandleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={wrappedOnConnect}
        onDrop={wrappedOnDrop}
        onDragOver={handleDragOver}
        onPaneClick={handlePaneClick}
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
        snapToGrid={true}
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          animated: true,
          type: 'draggableStep',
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