import React, { useState, useCallback, useRef, useMemo } from 'react'; // ← Adicionar apenas useMemo
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  MarkerType,
  addEdge
} from 'reactflow';
import type { Node, Edge, OnConnect, Connection } from 'reactflow';
import CustomNode from '../components/CustomNode';
import ContainerNode from '../components/ContainerNode';
import 'reactflow/dist/style.css';
import { DraggableStepEdge } from "../components/edges/DraggableStepEdge";
import { useContainerLogic } from '../hooks/useContainerLogic';
import { ContainerUtils, Z_INDEX_CONFIG } from '../types/containers';
import type { ContainerData } from '../types/containers';

interface InteractiveFlowViewerProps {
  flow: {
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  }>;
  onClose: () => void;
  isSubFlow?: boolean;
  // NOVAS PROPS OPCIONAIS PARA CONTAINERS
  isEditMode?: boolean;
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
}

interface ModalContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}

// Componente de Modal para exibir conteúdo
const ContentModal = ({ 
  content, 
  onClose 
}: { 
  content: ModalContent; 
  onClose: () => void; 
}) => {
  const hasContent = content.text || content.imageUrl || content.videoUrl;
  
  if (!hasContent) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800">
            📋 Informações do Nó
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="space-y-6">
            {/* Texto */}
            {content.text && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="mr-2">📝</span>
                  Descrição
                </h4>
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {content.text}
                  </p>
                </div>
              </div>
            )}

            {/* Imagem */}
            {content.imageUrl && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="mr-2">🖼️</span>
                  Imagem
                </h4>
                <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                  <img
                    src={content.imageUrl}
                    alt="Conteúdo do nó"
                    className="max-w-full h-auto rounded shadow-sm mx-auto"
                    style={{ maxHeight: '400px' }}
                  />
                </div>
              </div>
            )}

            {/* Vídeo */}
            {content.videoUrl && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="mr-2">🎥</span>
                  Vídeo
                </h4>
                <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                  {content.videoUrl.includes('youtube.com') || content.videoUrl.includes('youtu.be') ? (
                    <div className="aspect-video">
                      <iframe
                        src={content.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                        className="w-full h-full rounded"
                        frameBorder="0"
                        allowFullScreen
                      />
                    </div>
                  ) : content.videoUrl.includes('vimeo.com') ? (
                    <div className="aspect-video">
                      <iframe
                        src={content.videoUrl.replace('vimeo.com/', 'player.vimeo.com/video/')}
                        className="w-full h-full rounded"
                        frameBorder="0"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video
                      src={content.videoUrl}
                      controls
                      className="w-full rounded shadow-sm"
                      style={{ maxHeight: '400px' }}
                    >
                      Seu navegador não suporta o elemento de vídeo.
                    </video>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente de Modal para sub-fluxograma
const SubFlowModal = ({ 
  subFlow, 
  publishedFlows,
  onClose 
}: { 
  subFlow: any; 
  publishedFlows: any[];
  onClose: () => void; 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-xl w-[95vw] h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800">
            🔗 {subFlow.title}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Sub-fluxograma */}
        <div className="h-[calc(90vh-80px)] relative">
          <InteractiveFlowViewer
            flow={subFlow}
            publishedFlows={publishedFlows}
            onClose={() => {}} // Não fecha o modal principal
            isSubFlow={true}
          />
        </div>
      </div>
    </div>
  );
};

// Função para normalizar edges para garantir que sejam visíveis
const normalizeEdgesForViewing = (edges: Edge[]) => {
  return edges.map((edge) => {
    // Preservar valores originais
    const originalStroke = edge.data?.originalStroke || edge.style?.stroke || '#374151';
    const originalStrokeWidth = edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2;
    const originalOpacity = edge.data?.originalOpacity || edge.style?.opacity || 1;
    
    // CORREÇÃO PRINCIPAL: Preservar o tipo original da edge, especialmente draggableStep
    const originalType = edge.data?.originalType || edge.type || 'smoothstep';
    
    // ✅ CRÍTICO: Se a edge é do tipo 'draggableStep', mantê-la assim
    let normalizedType = originalType;
    if (edge.type === 'draggableStep' || originalType === 'draggableStep') {
      normalizedType = 'draggableStep';
    }

    const originalAnimated = edge.data?.originalAnimated !== undefined ? 
      edge.data.originalAnimated : (edge.animated !== false);

    // Construir estilo normalizado
    const normalizedStyle = {
      stroke: originalStroke,
      strokeWidth: originalStrokeWidth,
      opacity: originalOpacity,
      cursor: 'default', // Não é clicável no modo de visualização
      // Preservar strokeDasharray se existir
      ...(edge.style?.strokeDasharray && { strokeDasharray: edge.style.strokeDasharray })
    };

    // Construir marker end normalizado
    let normalizedMarkerEnd = edge.markerEnd;
    if (edge.data?.originalMarkerEnd) {
      normalizedMarkerEnd = {
        ...edge.data.originalMarkerEnd,
        color: originalStroke
      };
    } else if (edge.markerEnd && typeof edge.markerEnd === 'object') {
      normalizedMarkerEnd = {
        ...edge.markerEnd,
        color: originalStroke
      };
    } else if (!edge.markerEnd) {
      // Se não tem marker, usar padrão
      normalizedMarkerEnd = {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: originalStroke,
      };
    }

    // Construir marker start normalizado
    let normalizedMarkerStart = edge.markerStart;
    if (edge.data?.originalMarkerStart && edge.data.originalMarkerStart !== null) {
      normalizedMarkerStart = {
        ...edge.data.originalMarkerStart,
        color: originalStroke
      };
    } else if (edge.markerStart && typeof edge.markerStart === 'object') {
      normalizedMarkerStart = {
        ...edge.markerStart,
        color: originalStroke
      };
    }

    // Construir label style normalizado
    let normalizedLabelStyle = edge.labelStyle;
    if (edge.data?.originalLabelStyle) {
      normalizedLabelStyle = edge.data.originalLabelStyle;
    } else if (!edge.labelStyle && edge.label) {
      normalizedLabelStyle = { fill: originalStroke };
    }

    // Normalizar handles para garantir conexão
    const normalizedSourceHandle = edge.sourceHandle || null;
    const normalizedTargetHandle = edge.targetHandle || null;

    return {
      ...edge,
      type: normalizedType, // ✅ USAR O TIPO CORRETO (preserva draggableStep)
      animated: originalAnimated,
      style: normalizedStyle,
      markerEnd: normalizedMarkerEnd,
      markerStart: normalizedMarkerStart,
      labelStyle: normalizedLabelStyle,
      selected: false, // Garantir que não esteja selecionado
      // Garantir que os handles estejam definidos corretamente
      sourceHandle: normalizedSourceHandle,
      targetHandle: normalizedTargetHandle,
      zIndex: 5, // NOVO: Z-index para conexões
      // Preservar dados originais para referência
      data: {
        ...edge.data,
        _viewerNormalized: true,
        // ✅ Preservar dados específicos do draggableStep
        controlPoints: edge.data?.controlPoints || [],
        canBeDragged: normalizedType === 'draggableStep',
        isDragging: false
      }
    };
  });
};

// ✅ MOVIDO PARA FORA: edgeTypes estático para evitar warnings
const edgeTypes = {
  draggableStep: DraggableStepEdge,
};

// Componente principal do visualizador
const InteractiveFlowViewerContent = ({ 
  flow, 
  publishedFlows, 
  isSubFlow = false,
  isEditMode = false,
  onNodesChange,
  onEdgesChange 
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
  const interactiveNodes = useMemo(() => {
    return flow.nodes.map(node => {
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
  }, [flow.nodes, isEditMode]); // ✅ Dependências corretas

  // ✅ MEMOIZAR: Normalizar edges para garantir visibilidade e handles corretos
  const normalizedEdges = useMemo(() => normalizeEdgesForViewing(flow.edges), [flow.edges]);

  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(interactiveNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(normalizedEdges);

  // NOVO: Hook para lógica de containers (apenas se estiver em modo de edição)
  const containerLogic = isEditMode ? useContainerLogic({ nodes, setNodes }) : null;

  // Callback para atualização de texto inline no modo visualização
  const handleNodeTextUpdate = useCallback((nodeId: string, newText: string) => {
    // Atualizar o nó localmente no visualizador
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                text: newText,
                label: newText, // NOVO: Manter consistência para containers
              },
            }
          : node
      )
    );
  }, [setNodes]);

  // ✨ NOVA FUNÇÃO: Callback para atualização de dados de containers
  const handleContainerDataUpdate = useCallback((nodeId: string, newContainerData: ContainerData) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                containerData: newContainerData,
                // Atualizar também o label/text para consistência
                label: newContainerData.title,
                text: newContainerData.title,
              },
            }
          : node
      )
    );
  }, [setNodes]);

  // ✅ MEMOIZAR: Tipos de nó incluindo containers para evitar warnings
  const nodeTypes = useMemo(() => ({
    custom: (props: any) => <CustomNode {...props} onTextUpdate={handleNodeTextUpdate} />,
    // NOVOS: Containers
    containerSimple: (props: any) => (
      <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
    ),
    poolHorizontal3: (props: any) => (
      <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
    ),
    poolHorizontalAlt: (props: any) => (
      <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
    ),
    poolVertical3: (props: any) => (
      <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
    ),
    poolVerticalAlt: (props: any) => (
      <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
    ),
    listContainer: (props: any) => (
      <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
    )
  }), [handleNodeTextUpdate, handleContainerDataUpdate]); // ✅ Dependências corretas

  // ✅ CORREÇÃO PRINCIPAL: Handler para cliques em nós - remover bloqueio de containers
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();
    
    console.log('🖱️ Clique detectado no nó:', {
      nodeId: node.id,
      isEditMode,
      nodeData: node.data
    });
    
    // CORREÇÃO: Não processar cliques apenas no modo de edição (removido bloqueio de containers)
    if (isEditMode) {
      console.log('🔧 Modo de edição ativo - clique ignorado');
      return;
    }
    
    const nodeData = node.data;

    // CORREÇÃO: Verificar se o nó é interativo independente do tipo
    if (!nodeData.isInteractive || nodeData.actionType === 'none') {
      console.log('🔍 Nó não é interativo:', {
        nodeId: node.id,
        isInteractive: nodeData.isInteractive,
        actionType: nodeData.actionType,
        nodeType: node.type,
        nodeLabel: nodeData.label
      });
      return; // Nó não é clicável
    }

    console.log('🎯 Clique em nó interativo:', {
      nodeId: node.id,
      actionType: nodeData.actionType,
      isContainer: ContainerUtils.isContainerType(nodeData.label)
    });

    if (nodeData.actionType === 'custom') {
      // Mostrar conteúdo personalizado
      const content = nodeData.customContent || {};
      console.log('📝 Abrindo conteúdo personalizado:', content);
      setModalContent(content);
      setShowContentModal(true);
    } else if (nodeData.actionType === 'subflow') {
      // Mostrar sub-fluxograma
      const linkedFlow = publishedFlows.find(f => f.id === nodeData.linkedFlowId);
      
      if (linkedFlow) {
        console.log('📊 Abrindo sub-fluxograma:', linkedFlow.title);
        setSelectedSubFlow(linkedFlow);
        setShowSubFlowModal(true);
      } else {
        console.warn('⚠️ Sub-fluxograma não encontrado:', nodeData.linkedFlowId);
        alert('Sub-fluxograma não encontrado. Verifique se o fluxograma ainda existe.');
      }
    }
  }, [publishedFlows, isEditMode]); // ✅ Dependências corretas

  // NOVO: Handler para conexões (apenas no modo de edição)
  const onConnect: OnConnect = useCallback(
    (params: Edge | Connection) => {
      if (isEditMode) {
        // Criar nova edge com zIndex configurado
        const newEdge = {
          ...params,
          id: 'id' in params ? params.id : `edge-${Date.now()}`,
          type: 'smoothstep',
          zIndex: 5, // ← ADICIONAR Z-INDEX AQUI
          style: { 
            stroke: '#374151', 
            strokeWidth: 2 
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#374151',
          }
        };
        
        setEdges((eds) => addEdge(newEdge, eds));
      }
    },
    [isEditMode, setEdges]
  );

  // NOVO: Handler para drop (criação de novos nós, incluindo containers)
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!isEditMode) return; // Só permitir drop no modo de edição

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const nodeType = event.dataTransfer.getData('application/reactflow');

      if (!nodeType || !reactFlowBounds) return;

      const position = {
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      };

      // NOVO: Criar configuração do nó baseada no tipo (incluindo containers)
      let newNodeData: any = {
        label: nodeType,
        text: nodeType,
        backgroundColor: '#ffffff',
        borderColor: '#d1d5db',
        textColor: '#374151',
        fontSize: 14,
        fontWeight: 'normal',
        padding: 12,
        borderRadius: 8,
        borderWidth: 2,
        hasShadow: true,
        shadowOpacity: 0.1,
        nodeOpacity: 1,
        textAlign: 'center',
        width: 156,
        height: 156,
        resizable: true
      };

      // NOVO: Configurações específicas para containers
      if (ContainerUtils.isContainerType(nodeType)) {
        const containerData = ContainerUtils.createDefaultContainerData(nodeType);
        newNodeData = {
          ...newNodeData,
          containerData,
          width: containerData.minWidth,
          height: containerData.minHeight,
          zIndex: Z_INDEX_CONFIG.CONTAINERS
        };
      }

      const newNode: Node = {
        id: `${nodeType}-${Date.now()}`,
        type: ContainerUtils.isContainerType(nodeType) ? nodeType : 'custom',
        position,
        data: newNodeData,
        zIndex: ContainerUtils.isContainerType(nodeType) ? 
          Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES
      };

      setNodes((nds) => nds.concat(newNode));

      // NOVO: Auto-encaixe se for um nó normal sendo solto sobre um container
      if (!ContainerUtils.isContainerType(nodeType) && containerLogic) {
        // Aguardar um tick para garantir que o nó foi adicionado
        setTimeout(() => {
          containerLogic.autoSnapToContainer(newNode.id, position);
        }, 10);
      }
    },
    [isEditMode, setNodes, containerLogic]
  );

  // NOVO: Handler para drag over
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // NOVO: Handler para quando um nó é movido (para auto-encaixe)
  const handleNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
    if (isEditMode && !ContainerUtils.isContainerType(node.data.label) && containerLogic) {
      
      // Podemos usar o event para modificar o comportamento com base em teclas de modificação
      const isShiftPressed = event.shiftKey;
      
      // Aplicar auto-encaixe quando nó é solto - comportamento modificado se Shift estiver pressionado
      containerLogic.autoSnapToContainer(
        node.id, 
        node.position,
        { snapToGrid: isShiftPressed } // exemplo de uso da informação do evento
      );
    }
  }, [isEditMode, containerLogic]);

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
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChangeInternal}
          onEdgesChange={onEdgesChangeInternal}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          onNodeDragStop={handleNodeDragStop}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes} // ✅ Agora memoizado
          edgeTypes={edgeTypes} // ✅ Agora estático
          nodesDraggable={isEditMode} // ATUALIZADO: Baseado no modo
          nodesConnectable={isEditMode} // ATUALIZADO: Baseado no modo
          elementsSelectable={isEditMode} // ATUALIZADO: Baseado no modo
          edgesUpdatable={isEditMode} // ATUALIZADO: Baseado no modo
          zoomOnScroll={true}
          panOnScroll={true}
          // Configurações para garantir que as edges sejam renderizadas
          defaultEdgeOptions={{
            animated: false, // Será definido individualmente
            type: 'smoothstep',
            zIndex: 5,
            style: { 
              stroke: '#374151', 
              strokeWidth: 2 
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 20,
              height: 20,
              color: '#374151',
            }
          }}
          // Configurações para handles
          connectionMode={'loose' as any}
          snapToGrid={false}
          onlyRenderVisibleElements={false}
          fitView
          fitViewOptions={{
            padding: 0.1,
            includeHiddenNodes: false
          }}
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
          />
          <MiniMap 
            nodeColor={(node) => {
              // NOVO: Cor específica para containers no minimap
              if (ContainerUtils.isContainerType(node.data.label)) {
                return '#e2e8f0';
              }
              if (node.data.backgroundColor) {
                return node.data.backgroundColor;
              }
              return '#6b7280';
            }}
            nodeStrokeWidth={3}
            nodeStrokeColor={(node) => {
              return node.data.borderColor || '#d1d5db';
            }}
            maskColor="rgb(240, 240, 240, 0.6)"
          />
        </ReactFlow>
      </div>

      {/* Instruções de uso */}
      {showInstructions && !isEditMode && (
        <div className="absolute top-1 right-1 bg-white p-3 rounded-lg shadow-md border max-w-xs z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowInstructions(false);
            }}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full text-sm font-bold transition-colors z-10"
            title="Fechar instruções"
            style={{ zIndex: 10 }}
          >
            ✕
          </button>
        <h3 className="font-semibold text-sm mb-2 text-gray-800">🎯 Modo Interativo</h3>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• <strong>📍 Nós com pontos</strong> são clicáveis</li>
          <li>• <strong>Clique</strong> para ver conteúdo adicional</li>
          <li>• <strong>Use o scroll</strong> para navegar</li>
          <li>• <strong>ESC ou X</strong> para fechar modais</li>
        </ul>
        
        {/* Debug info - mais detalhado */}
        <div className="mt-2 pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Nós: {nodes.length} | Conexões: {edges.length}
          </p>
          <p className="text-xs text-gray-400">
            Conectividade: {edges.filter(e => e.source && e.target).length}/{edges.length}
          </p>
          {/* NOVO: Info sobre containers */}
          <p className="text-xs text-gray-400">
            Containers: {nodes.filter(n => ContainerUtils.isContainerType(n.data?.label)).length}
          </p>
          {/* ✅ ADICIONADO: Info sobre nós interativos */}
          <p className="text-xs text-gray-400">
            Interativos: {nodes.filter(n => n.data.isInteractive && n.data.actionType !== 'none').length}
          </p>
        </div>
      </div>
    )}

      {/* NOVO: Instruções para modo de edição */}
      {showInstructions && isEditMode && (
        <div className="absolute top-1 right-1 bg-blue-50 border border-blue-200 p-3 rounded-lg shadow-md max-w-xs z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowInstructions(false);
            }}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full text-sm font-bold transition-colors z-10"
            title="Fechar instruções"
          >
            ✕
          </button>
          <h3 className="font-semibold text-sm mb-2 text-blue-800">🔧 Modo de Edição</h3>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• <strong>Arraste</strong> formas e containers</li>
            <li>• <strong>Conecte</strong> elementos</li>
            <li>• <strong>Double-click</strong> para editar textos</li>
            <li>• <strong>Auto-encaixe</strong> de formas em containers</li>
          </ul>
        </div>
      )}

      {/* Instruções de uso para sub-fluxograma */}
      {isSubFlow && showSubFlowInstructions && (
        <div className="absolute top-36 right-1 bg-white p-3 rounded-lg shadow-md border max-w-xs z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowSubFlowInstructions(false);
            }}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full text-sm font-bold transition-colors z-10"
            title="Fechar instruções"
            style={{ zIndex: 10 }}
          >
            ✕
          </button>
          <h3 className="font-semibold text-sm mb-2 text-gray-800">🔗 Sub-fluxograma</h3>
        </div>
      )}

      {/* Modal de conteúdo personalizado */}
      {showContentModal && (
        <ContentModal
          content={modalContent}
          onClose={() => setShowContentModal(false)}
        />
      )}

      {/* Modal de sub-fluxograma */}
      {showSubFlowModal && selectedSubFlow && (
        <SubFlowModal
          subFlow={selectedSubFlow}
          publishedFlows={publishedFlows}
          onClose={() => setShowSubFlowModal(false)}
        />
      )}
    </>
  );
};

// Wrapper com ReactFlowProvider
const InteractiveFlowViewer = (props: InteractiveFlowViewerProps) => {
  return (
    <ReactFlowProvider>
      <InteractiveFlowViewerContent {...props} />
    </ReactFlowProvider>
  );
};

export default InteractiveFlowViewer;