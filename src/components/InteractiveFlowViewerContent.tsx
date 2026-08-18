// components/InteractiveFlowViewerContent.tsx - Corrigido
import React, { useState, useRef, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Imports dos componentes necessários
import CustomNode from '../components/CustomNode';
import ContainerNode from '../components/ContainerNode';

import type { InteractiveFlowViewerProps, ModalContent } from '../types/InteractiveFlowViewerTypes';
import { useContainerLogic } from '../hooks/useContainerLogic';

import { ModernContentModal } from './ModernContentModal';
import { SubFlowModal } from './SubFlowModal';
import { InstructionsPanel } from './InstructionsPanel';

import { useInteractiveNodes, createNodeTypes } from '../utils/nodeUtils';
import { normalizeEdgesForViewing } from '../utils/edgeNormalization';
import { useNodeHandlers } from '../hooks/useNodeHandlers';
import { useEditHandlers } from '../hooks/useEditHandlers';
import { edgeTypes, defaultEdgeOptions, reactFlowConfig } from '../config/reactFlowConfig';

// Componente principal do visualizador
export const InteractiveFlowViewerContent = ({ 
  flow, 
  publishedFlows, 
  isSubFlow = false,
  isEditMode = false,
  onNodesChange,
  onEdgesChange,
  subFlowLevel = 0,
  onOpenSubFlow,
}: InteractiveFlowViewerProps) => {
  // ✅ TODOS OS HOOKS SEMPRE NO TOPO - SEM CONDICIONAIS
  const [showContentModal, setShowContentModal] = useState(false);
  const [showSubFlowModal, setShowSubFlowModal] = useState(false);
  const [modalContent, setModalContent] = useState<ModalContent>({});
  const [selectedSubFlow, setSelectedSubFlow] = useState<any>(null);
  const [showInstructions, setShowInstructions] = useState(true);
  const [showSubFlowInstructions, setShowSubFlowInstructions] = useState(true);

  // NOVO: Referência para o wrapper do ReactFlow (para containers)
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  // ✅ MEMOIZAR: Preparar nós com indicadores visuais para interatividade e suporte a containers
  const interactiveNodes = useInteractiveNodes(flow.nodes, isEditMode, publishedFlows);

  // ✅ MEMOIZAR: Normalizar edges para garantir visibilidade e handles corretos
  const normalizedEdges = useMemo(() => normalizeEdgesForViewing(flow.edges), [flow.edges]);

  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(interactiveNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(normalizedEdges);

  // Sincronizar canvas quando o fluxo ativo muda (navegação por breadcrumb)
  React.useEffect(() => {
    setNodes(interactiveNodes);
    setEdges(normalizedEdges);
  }, [flow.id, interactiveNodes, normalizedEdges, setNodes, setEdges]);

  // NOVO: Hook para lógica de containers (apenas se estiver em modo de edição)
  const containerLogic = isEditMode ? useContainerLogic({ nodes, setNodes }) : null;

  const useStackNavigation = Boolean(onOpenSubFlow);

  // Hooks customizados para handlers
  const {
    handleNodeTextUpdate,
    handleContainerDataUpdate,
    handleNodeClick
  } = useNodeHandlers({
    setNodes,
    publishedFlows,
    isEditMode,
    setModalContent,
    setShowContentModal,
    ...(useStackNavigation
      ? { onOpenSubFlow }
      : {
          setSelectedSubFlow,
          setShowSubFlowModal,
        }),
  });

  const {
    onConnect,
    onDrop,
    onDragOver,
    handleNodeDragStop
  } = useEditHandlers({
    isEditMode,
    setNodes,
    setEdges,
    containerLogic,
    reactFlowWrapper
  });

  // ✅ CORRIGIDO: Criar nodeTypes usando a factory function
  const nodeTypes = useMemo(() => 
    createNodeTypes(CustomNode, ContainerNode, handleNodeTextUpdate, handleContainerDataUpdate),
    [handleNodeTextUpdate, handleContainerDataUpdate]
  );

  // NOVO: Propagar mudanças para o componente pai (modo de edição)
  React.useEffect(() => {
    if (isEditMode && onNodesChange) {
      onNodesChange(nodes);
    }
  }, [nodes, isEditMode, onNodesChange]);

  React.useEffect(() => {
    if (isEditMode && onEdgesChange) {
      onEdgesChange(edges);
    }
  }, [edges, isEditMode, onEdgesChange]);

  return (
    <>
      {/* NOVO: Wrapper com ref para drag and drop de containers */}
      <div ref={reactFlowWrapper} className="w-full h-full">
        <ReactFlow
          key={flow.id}
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChangeInternal}
          onEdgesChange={isEditMode ? onEdgesChangeInternal : undefined}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          onNodeDragStop={handleNodeDragStop}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodesDraggable={isEditMode}
          nodesConnectable={isEditMode}
          elementsSelectable={isEditMode}
          edgesUpdatable={isEditMode}
          defaultEdgeOptions={defaultEdgeOptions}
          {...reactFlowConfig}
          fitView
          style={{ width: '100%', height: '100%' }}
        >
          <Background 
            variant={BackgroundVariant.Dots} 
            gap={12} 
            size={1} 
            color="#e5e7eb"
          />
          <Controls 
            showInteractive={false}
            showZoom={false}
            showFitView={false}
            style={{ display: 'none' }}
          />
        </ReactFlow>
      </div>

      {/* Painel de Instruções */}
      <InstructionsPanel
        showInstructions={showInstructions}
        setShowInstructions={setShowInstructions}
        isEditMode={isEditMode}
      />

      {/* Modal de conteúdo personalizado */}
      {showContentModal && (
        <ModernContentModal
          content={modalContent}
          onClose={() => setShowContentModal(false)}
        />
      )}

      {/* Modal de sub-fluxograma (fallback legado sem navegação em pilha) */}
      {!useStackNavigation && showSubFlowModal && selectedSubFlow && (
        <SubFlowModal
          subFlow={selectedSubFlow}
          publishedFlows={publishedFlows}
          onClose={() => setShowSubFlowModal(false)}
          level={subFlowLevel + 1}
        />
      )}
    </>
  );
};