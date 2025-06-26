import React, { useCallback, useEffect, useState, useMemo } from "react";
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useReactFlow,
  useNodesState,
  useEdgesState,
  MarkerType,
  ConnectionMode,
} from "reactflow";
import type { Edge, Node, Connection, NodeChange } from "reactflow";
import CustomNode from "../components/CustomNode";
import "reactflow/dist/style.css";
import { DraggableStepEdge } from "../components/edges/DraggableStepEdge";
import { SelectionBox } from '../components/SelectionBox';
import { useAreaSelection } from '../hooks/useAreaSelection';
import ContainerNode from '../components/ContainerNode';
import type { ContainerData } from '../types/containers';
import { ContainerUtils, Z_INDEX_CONFIG } from '../types/containers';

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

const edgeTypes = {
  draggableStep: DraggableStepEdge,
};

interface CriacaoCanvasProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  onNodeSelect: (node: Node | null) => void;
  onEdgeSelect: (edge: Edge | null) => void;
  setUpdateNodeFunc: (func: (nodeId: string, updates: any) => void) => void;
  setUpdateEdgeFunc: (func: (edgeId: string, updates: any) => void) => void;
  onMultipleNodesSelect?: (nodes: Node[]) => void;
  onMultipleEdgesSelect?: (edges: Edge[]) => void;
  onCanvasDataUpdate?: (nodes: Node[], edges: Edge[]) => void;
  setLoadCanvasDataFunc?: (func: (nodes: Node[], edges: Edge[]) => void) => void;
}

// 🚀 NOVO: Componente de feedback visual para conexões desacopláveis
const DetachableConnectionsOverlay = ({ 
  detachableMode, 
  draggedEdge, 
  hoveredNode,
  mousePosition 
}: {
  detachableMode: boolean;
  draggedEdge: string | null;
  hoveredNode: string | null;
  mousePosition: { x: number; y: number };
}) => {
  if (!detachableMode && !draggedEdge) return null;
  
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1000 }}>
      {/* Indicador de modo ativo */}
      {detachableMode && !draggedEdge && (
        <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-lg">
          🔗 Modo Reconexão Ativo
        </div>
      )}
      
      {/* Feedback durante drag */}
      {draggedEdge && (
        <>
          {/* Indicador de instrução */}
          <div className="absolute top-4 left-4 bg-yellow-500 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg">
            🎯 Aproxime de um nó para reconectar • ESC para cancelar
          </div>
          
          {/* Cursor personalizado */}
          <div 
            className="absolute w-4 h-4 bg-yellow-500 border-2 border-white rounded-full shadow-lg transform -translate-x-2 -translate-y-2 pointer-events-none"
            style={{
              left: mousePosition.x,
              top: mousePosition.y,
              transition: 'left 0.1s ease, top 0.1s ease'
            }}
          />
          
          {/* Indicador de target válido */}
          {hoveredNode && (
            <div className="absolute top-16 left-4 bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-lg">
              ✅ Clique para reconectar aqui
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Componente CriacaoCanvas
const CriacaoCanvas = ({ 
  selectedNode: _selectedNode,
  onNodeSelect, 
  onEdgeSelect, 
  setUpdateNodeFunc, 
  setUpdateEdgeFunc,
  onMultipleNodesSelect,
  onMultipleEdgesSelect,
  onCanvasDataUpdate,
  setLoadCanvasDataFunc
}: CriacaoCanvasProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { project } = useReactFlow();
  const [showInstructions, setShowInstructions] = useState(true);

  // 🚀 NOVO: Estado para conexões desacopláveis
  const [detachableMode, setDetachableMode] = useState(false);
  const [draggedEdge, setDraggedEdge] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [originalEdge, setOriginalEdge] = useState<Edge | null>(null);

// Callback para atualização de texto inline
const handleNodeTextUpdate = useCallback((nodeId: string, newText: string) => {
  setNodes((nodes) =>
    nodes.map((node) =>
      node.id === nodeId
        ? {
            ...node,
            data: {
              ...node.data,
              text: newText,
            },
          }
        : node
    )
  );
}, [setNodes]);

const handleContainerDataUpdate = useCallback((nodeId: string, newContainerData: ContainerData) => {

  
  setNodes((nodes) =>
    nodes.map((node) =>
      node.id === nodeId
        ? {
            ...node,
            data: {
              ...node.data,
              containerData: newContainerData,
              // ✅ PRESERVAR o label original (tipo do container)
              // NÃO sobrescrever: label: newContainerData.title,
              // ✅ ATUALIZAR apenas o texto exibido
              text: newContainerData.title,
            },
          }
        : node
    )
  );
}, [setNodes]);


const nodeTypes = useMemo(() => {
  
  // ✨ RETORNAR o objeto (mudança: usar return {} em vez de ({}))
  return {
    custom: (props: any) => {
      return <CustomNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />;
    },
    
    containerSimple: (props: any) => {
      // ✨ LOG DE DEBUG - Verificar quando ContainerNode é criado
      return (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      );
    },
    
    poolHorizontal3: (props: any) => {
      return (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      );
    },
    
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
  }; // ✨ Note o ; aqui em vez de })
}, [handleNodeTextUpdate, handleContainerDataUpdate]);

  // 🚀 NOVO: Eventos globais simples para drag (versão simplificada)
  useEffect(() => {
    if (!draggedEdge) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY
      });
    };

    const handleMouseUp = () => {
      // Auto-cancelar se não conectou em um nó
      if (draggedEdge && originalEdge && !hoveredNode) {
        console.log('🚫 Cancelando reconexão - não conectado');
        setEdges(eds => [...eds, originalEdge]);
        setDraggedEdge(null);
        setOriginalEdge(null);
        setHoveredNode(null);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggedEdge, originalEdge, hoveredNode, setEdges]);

  // 🚀 NOVO: Handler para teclas (ESC para cancelar)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && draggedEdge && originalEdge) {
        console.log('🚫 Cancelando reconexão via ESC');
        setEdges(eds => [...eds, originalEdge]);
        setDraggedEdge(null);
        setOriginalEdge(null);
        setHoveredNode(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [draggedEdge, originalEdge, setEdges]);

  // NOVA: Função para carregar dados no canvas
  const loadCanvasData = useCallback((newNodes: Node[], newEdges: Edge[]) => {
    
    if (!newNodes || !newEdges) {
      console.error('❌ Dados inválidos recebidos');
      return;
    }

    // Processar nós para garantir compatibilidade
    const processedNodes = newNodes.map((node, index) => {
      const processedNode = {
        ...node,
        id: node.id || `node-${Date.now()}-${index}`,
        type: node.type || 'custom',
        position: node.position || { x: 100 + index * 200, y: 100 },
        data: {
          label: 'Nó',
          backgroundColor: '#ffffff',
          borderColor: '#9ca3af',
          borderWidth: 2,
          borderRadius: 8,
          fontSize: 14,
          fontFamily: 'Inter',
          textAlign: 'center',
          textColor: '#000000',
          nodeWidth: 'auto',
          nodeHeight: 'auto',
          padding: 16,
          hasShadow: true,
          shadowOpacity: 0.1,
          nodeOpacity: 1,
          isBold: false,
          isItalic: false,
          isStrikethrough: false,
          selectedIcon: '',
          isInteractive: false,
          actionType: 'none',
          linkedFlowId: '',
          customContent: {},
          ...node.data
        }
      };
      
      return processedNode;
    });

    // Processar edges
    const processedEdges = newEdges.map((edge, index) => {
      const shouldBeDraggable = edge.type === 'draggableStep' || edge.data?.canBeDragged === true;

      const processedEdge = {
        ...edge,
        id: edge.id || `edge-${Date.now()}-${index}`,
        type: shouldBeDraggable ? 'draggableStep' : (edge.type || 'smoothstep'),
        style: {
          stroke: '#b1b1b7',
          strokeWidth: 2,
          ...edge.style
        },
        markerEnd: edge.markerEnd || {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: edge.style?.stroke || '#b1b1b7'
        },
        data: {
          ...edge.data,
          controlPoints: edge.data?.controlPoints || [],
          canBeDragged: shouldBeDraggable,
          isDragging: false,
          originalStroke: edge.data?.originalStroke || edge.style?.stroke || '#b1b1b7',
          originalStrokeWidth: edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2,
          originalOpacity: edge.data?.originalOpacity || edge.style?.opacity || 1,
          originalType: edge.data?.originalType || edge.type || 'smoothstep',
          originalAnimated: edge.data?.originalAnimated !== undefined ? edge.data.originalAnimated : (edge.animated || false),
          originalMarkerEnd: edge.data?.originalMarkerEnd || edge.markerEnd,
          originalMarkerStart: edge.data?.originalMarkerStart || edge.markerStart,
          originalLabelStyle: edge.data?.originalLabelStyle || {}
        }
      };
      
      
      return processedEdge;
    });

    setNodes(processedNodes);
    setEdges(processedEdges);
    
    // Limpar seleções
    onNodeSelect(null);
    onEdgeSelect(null);
    
    // Esconder instruções se houver conteúdo
    if (processedNodes.length > 0) {
      setShowInstructions(false);
    }
    

  }, [setNodes, setEdges, onNodeSelect, onEdgeSelect, setShowInstructions]);

  // Registrar a função de carregamento
  useEffect(() => {

    
    if (setLoadCanvasDataFunc) {
      setLoadCanvasDataFunc(loadCanvasData);
    }
    
    return () => {
      if (setLoadCanvasDataFunc) {
        setLoadCanvasDataFunc(() => {});
      }
    };
  }, [loadCanvasData, setLoadCanvasDataFunc]);

  // Função para conectar nós
  const onConnect = useCallback(
    (params: Edge | Connection) => {

      if (!params.source || !params.target) {
        console.error('Invalid connection params:', params);
        return;
      }

      const newEdge: Edge = {
        id: `edge-${+new Date()}`,
        source: params.source,
        target: params.target,
        sourceHandle: params.sourceHandle || null,
        targetHandle: params.targetHandle || null,
        type: 'smoothstep',
        animated: true,
        style: { 
          stroke: '#374151', 
          strokeWidth: 2,
          opacity: 1,
          cursor: 'pointer'
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#374151',
        },
        data: {
          controlPoints: [],
          canBeDragged: false,
          isDragging: false,
          originalStroke: '#374151',
          originalStrokeWidth: 2,
          originalOpacity: 1,
          originalType: 'smoothstep',
          originalAnimated: true,
          originalMarkerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#374151',
          }
        }
      };

      setEdges((edges) => addEdge(newEdge, edges));
    },
    [setEdges]
  );

  // Função para drop de elementos
const handleDrop = useCallback((event: React.DragEvent) => {
  event.preventDefault();
  const type = event.dataTransfer.getData("application/reactflow");
  if (!type) return;

  const bounds = event.currentTarget.getBoundingClientRect();
  const position = project({
    x: event.clientX - bounds.left,
    y: event.clientY - bounds.top,
  });

  // ✨ NOVO: Detectar se é container
  const isContainer = ContainerUtils.isContainerType(type);

  let newNodeData: any = {  // ← MUDANÇA: usar 'any' ou criar tipo mais flexível
    label: type,
    text: type,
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

  // ✨ NOVO: Configurações específicas para containers
  if (isContainer) {
    const containerData = ContainerUtils.createDefaultContainerData(type);
    newNodeData = {
      ...newNodeData,  // ← SPREAD do objeto base
      containerData,   // ← Adicionar containerData
      width: containerData.minWidth,   // ← Adicionar width
      height: containerData.minHeight, // ← Adicionar height
    };
  }

  // Customizações específicas para post-it
  if (type === 'postit') {
    newNodeData.text = "Nova anotação";
    newNodeData.backgroundColor = "#fbbf24";
    newNodeData.borderColor = "#f59e0b";
    newNodeData.textColor = "#1f2937";
    newNodeData.fontSize = 12;
    newNodeData.textAlign = "left";
    newNodeData.nodeWidth = "140";
    newNodeData.nodeHeight = "120";
    newNodeData.padding = 12;
    newNodeData.borderWidth = 1;
    newNodeData.borderRadius = 4;
    newNodeData.shadowOpacity = 0.15;
    newNodeData.nodeOpacity = 0.95;
    newNodeData.selectedIcon = "📝";
  }

  const newNode: Node = {
    id: `${type}-${Date.now()}`,
    type: isContainer ? type : "custom",
    position,
    data: newNodeData,
    zIndex: isContainer ? Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES
  };

  setNodes((nds) => nds.concat(newNode));
}, [project, setNodes]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Função para atualizar nós
  const handleUpdateNode = useCallback((nodeId: string, updates: any) => {

    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          const updatedNode = { ...node, data: { ...node.data, ...updates } };

          return updatedNode;
        }
        return node;
      })
    );
  }, [setNodes]);

  // Função para atualizar edges
  const handleUpdateEdge = useCallback((edgeId: string, updates: any) => {

    
    setEdges((eds) =>
      eds.map((edge) => {
        if (edge.id === edgeId) {
          const updatedEdge = { 
            ...edge, 
            ...updates,
            style: edge.style ? { ...edge.style, ...updates.style } : updates.style,
            markerEnd: updates.markerEnd === null ? undefined : 
              (updates.markerEnd ? 
                (edge.markerEnd && typeof edge.markerEnd === 'object' && typeof updates.markerEnd === 'object' ? 
                  { ...edge.markerEnd, ...updates.markerEnd } : 
                  updates.markerEnd) 
                : edge.markerEnd),
            markerStart: updates.markerStart === null ? undefined :
              (updates.markerStart ? 
                (edge.markerStart && typeof edge.markerStart === 'object' && typeof updates.markerStart === 'object' ? 
                  { ...edge.markerStart, ...updates.markerStart } : 
                  updates.markerStart) 
                : edge.markerStart),
            data: {
              ...edge.data,
              controlPoints: updates.controlPoints !== undefined ? 
                updates.controlPoints : 
                edge.data?.controlPoints || [],
              canBeDragged: updates.canBeDragged !== undefined ? 
                updates.canBeDragged : 
                edge.data?.canBeDragged || false,
              isDragging: updates.isDragging !== undefined ? 
                updates.isDragging : 
                edge.data?.isDragging || false,
              originalStroke: updates.style?.stroke || edge.data?.originalStroke || edge.style?.stroke,
              originalStrokeWidth: updates.style?.strokeWidth || edge.data?.originalStrokeWidth || edge.style?.strokeWidth,
              originalOpacity: updates.style?.opacity || edge.data?.originalOpacity || edge.style?.opacity,
              originalType: updates.type || edge.data?.originalType || edge.type,
              originalAnimated: updates.animated !== undefined ? updates.animated : edge.data?.originalAnimated,
              originalMarkerEnd: updates.markerEnd === null ? null : 
                (updates.markerEnd ? 
                  { ...edge.data?.originalMarkerEnd, ...updates.markerEnd } :
                  edge.data?.originalMarkerEnd),
              originalMarkerStart: updates.markerStart === null ? null :
                (updates.markerStart !== undefined ? 
                  updates.markerStart : 
                  edge.data?.originalMarkerStart),
              originalLabelStyle: updates.labelStyle ? 
                { ...edge.data?.originalLabelStyle, ...updates.labelStyle } :
                edge.data?.originalLabelStyle,
            }
          };

          return updatedEdge;
        }
        return edge;
      })
    );
  }, [setEdges]);

  // Registrar funções de atualização
  useEffect(() => {
    setUpdateNodeFunc(handleUpdateNode);
    setUpdateEdgeFunc(handleUpdateEdge); 
    if (setLoadCanvasDataFunc) {
      setLoadCanvasDataFunc(loadCanvasData); 
    }
  }, [handleUpdateNode, handleUpdateEdge, setUpdateNodeFunc, setUpdateEdgeFunc, loadCanvasData, setLoadCanvasDataFunc]);

  // Enviar dados do canvas para o App quando houver mudanças
  useEffect(() => {
    if (onCanvasDataUpdate) {
      onCanvasDataUpdate(nodes, edges);
    }
  }, [nodes, edges, onCanvasDataUpdate]);

  // Handler para cliques em nós
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();

    // 🚀 NOVO: Processar reconexão se estiver em modo de drag
    if (detachableMode && draggedEdge && originalEdge) {
      event.preventDefault();
      
      // Validar se pode reconectar (não pode conectar nó a ele mesmo)
      if (node.id === originalEdge.source) {
        console.log('❌ Não é possível conectar nó a ele mesmo');
        return;
      }
      
      // Verificar se já existe conexão
      const existingConnection = edges.find(e => 
        e.source === originalEdge.source && e.target === node.id
      );
      
      if (existingConnection) {
        console.log('❌ Já existe uma conexão entre estes nós');
        return;
      }

      // 🚀 MELHORADO: Detectar o handle mais próximo do clique
      const rect = event.currentTarget.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickY = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Determinar qual handle está mais próximo do clique
      let targetHandle = null;
      const handleThreshold = 20; // pixels de tolerância
      
      // Calcular distâncias para cada handle
      const handles = {
        top: { x: centerX, y: 0, id: 'top' },
        right: { x: rect.width, y: centerY, id: 'right' }, 
        bottom: { x: centerX, y: rect.height, id: 'bottom' },
        left: { x: 0, y: centerY, id: 'left' }
      };
      
      let minDistance = Infinity;
      let closestHandle = null;
      
      Object.values(handles).forEach(handle => {
        const distance = Math.sqrt(
          Math.pow(clickX - handle.x, 2) + Math.pow(clickY - handle.y, 2)
        );
        
        if (distance < minDistance && distance <= handleThreshold) {
          minDistance = distance;
          closestHandle = handle.id;
        }
      });
      
      // Se não clicou próximo de um handle específico, usar conexão automática
      if (closestHandle) {
        targetHandle = closestHandle;
        console.log(`🎯 Conectando no handle específico: ${targetHandle}`);
      } else {
        console.log('🎯 Usando conexão automática (centro do nó)');
      }
      
      // Criar nova edge reconectada
      const reconnectedEdge: Edge = {
        ...originalEdge,
        target: node.id,
        targetHandle: targetHandle // null = automático, string = handle específico
      };
      
      console.log('✅ Reconectando edge:', {
        from: originalEdge.source,
        to: node.id,
        targetHandle: targetHandle,
        edgeId: draggedEdge,
        clickPosition: { x: clickX, y: clickY },
        detectedHandle: closestHandle
      });
      
      // Adicionar nova edge e limpar estado
      setEdges(eds => [...eds, reconnectedEdge]);
      setDraggedEdge(null);
      setOriginalEdge(null);
      setHoveredNode(null);
      
      return;
    }
    
    onNodeSelect(node);
    onEdgeSelect(null);

    // Selecionar apenas o nó clicado
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        selected: n.id === node.id,
      }))
    );
    
    // Desselecionar todos os edges e restaurar propriedades originais
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        selected: false,
        type: edge.data?.originalType || edge.type || 'smoothstep',
        animated: edge.data?.originalAnimated !== undefined ? edge.data.originalAnimated : edge.animated,
        style: {
          ...edge.style,
          stroke: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          strokeWidth: edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2,
          opacity: edge.data?.originalOpacity || edge.style?.opacity || 1,
        },
        markerEnd: edge.markerEnd ? 
          (typeof edge.markerEnd === 'object' && edge.markerEnd !== null ? {
            ...edge.markerEnd,
            color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          } : edge.markerEnd)
          : edge.markerEnd,
        markerStart: edge.markerStart ? 
          (typeof edge.markerStart === 'object' && edge.markerStart !== null ? {
            ...edge.markerStart,
            color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          } : edge.markerStart)
          : edge.markerStart,
        labelStyle: edge.data?.originalLabelStyle || edge.labelStyle || { fill: '#374151' },
      }))
    );
  }, [detachableMode, draggedEdge, originalEdge, edges, setEdges, onNodeSelect, onEdgeSelect, setNodes]);

  // 🚀 NOVO: Handlers para hover em nós (modo desacoplável)
  const handleNodeMouseEnter = useCallback((event: React.MouseEvent, node: Node) => {
    if (detachableMode && draggedEdge && originalEdge) {
      // Validar se é um target válido
      if (node.id !== originalEdge.source) {
        setHoveredNode(node.id);
      }
    }
  }, [detachableMode, draggedEdge, originalEdge]);

  const handleNodeMouseLeave = useCallback(() => {
    if (detachableMode && draggedEdge) {
      setHoveredNode(null);
    }
  }, [detachableMode, draggedEdge]);

  // Handler para mudanças nos nós
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);
    
    const selectionChange = changes.find(change => change.type === 'select');
    if (selectionChange && selectionChange.selected) {
      const selectedNode = nodes.find(n => n.id === selectionChange.id);
      if (selectedNode) {

        onNodeSelect(selectedNode);
      }
    }
  }, [onNodesChange, nodes, onNodeSelect]);

  // Handler para cliques em edges
  const handleEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    console.log('🔗 Edge clicada - DEBUG:', {
      edgeId: edge.id,
      detachableMode,
      draggedEdge: !!draggedEdge
    });

    event.stopPropagation();

    // 🚀 NOVO: Processar desacoplamento se estiver em modo detachable
    if (detachableMode && !draggedEdge) {
      event.preventDefault();
      
      console.log('✅ Iniciando desacoplamento da edge:', edge.id);
      
      // Remover edge do canvas e iniciar modo de drag
      setEdges(eds => {
        console.log('📝 Removendo edge do canvas');
        return eds.filter(e => e.id !== edge.id);
      });
      setDraggedEdge(edge.id);
      setOriginalEdge(edge);
      
      // Capturar posição inicial do mouse
      setMousePosition({
        x: event.clientX,
        y: event.clientY
      });
      
      return;
    }
    
    // Lógica original de seleção
    onEdgeSelect(edge);
    onNodeSelect(null);
    
    // Desselecionar todos os nós
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        selected: false,
      }))
    );
    
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        selected: e.id === edge.id,
        type: e.id === edge.id ? e.type : (e.data?.originalType || e.type || 'smoothstep'),
        animated: e.id === edge.id ? e.animated : (e.data?.originalAnimated !== undefined ? e.data.originalAnimated : e.animated),
        style: {
          ...e.style,
          stroke: e.id === edge.id ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
          strokeWidth: e.id === edge.id ? 4 : (e.data?.originalStrokeWidth || e.style?.strokeWidth || 2),
          opacity: e.id === edge.id ? e.style?.opacity : (e.data?.originalOpacity || e.style?.opacity || 1),
        },
        markerEnd: e.markerEnd ? 
          (typeof e.markerEnd === 'object' ? {
            ...e.markerEnd,
            color: e.id === edge.id ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
          } : e.markerEnd)
          : e.markerEnd,
        markerStart: e.markerStart ? 
          (typeof e.markerStart === 'object' ? {
            ...e.markerStart,
            color: e.id === edge.id ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
          } : e.markerStart)
          : e.markerStart,
        labelStyle: e.id === edge.id ? 
          e.labelStyle : 
          (e.data?.originalLabelStyle || e.labelStyle || { fill: '#374151' }),
      }))
    );
  }, [detachableMode, draggedEdge, setEdges, onNodeSelect, onEdgeSelect, setNodes]);

  // Handler para cliques no pano de fundo
  const handlePaneClick = useCallback(() => {
    // 🚀 NOVO: Cancelar operação de reconexão se houver
    if (draggedEdge && originalEdge) {
      console.log('🚫 Cancelando reconexão via clique no canvas');
      setEdges(eds => [...eds, originalEdge]);
      setDraggedEdge(null);
      setOriginalEdge(null);
      setHoveredNode(null);
      return;
    }

    // Limpar seleção individual
    onNodeSelect(null);
    onEdgeSelect(null);
    
    // Desselecionar todos os nós
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        selected: false,
      }))
    );
    
    // Desselecionar todos os edges e restaurar propriedades originais
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        selected: false,
        type: edge.data?.originalType || edge.type || 'smoothstep',
        animated: edge.data?.originalAnimated !== undefined ? edge.data.originalAnimated : edge.animated,
        style: {
          ...edge.style,
          stroke: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          strokeWidth: edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2,
          opacity: edge.data?.originalOpacity || edge.style?.opacity || 1,
        },
        markerEnd: edge.markerEnd && typeof edge.markerEnd === 'object' ? {
          ...edge.markerEnd,
          color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
        } : edge.markerEnd,
        markerStart: edge.markerStart && typeof edge.markerStart === 'object' ? {
          ...edge.markerStart,
          color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
        } : edge.markerStart,
        labelStyle: edge.data?.originalLabelStyle || edge.labelStyle || { fill: '#374151' },
      }))
    );
  }, [draggedEdge, originalEdge, setEdges, onNodeSelect, onEdgeSelect, setNodes]);

  // Handler para mudanças de seleção múltipla
  const handleSelectionChange = useCallback((selectedElements: any) => {
    const selectedNodes = selectedElements.nodes || [];
    const selectedEdges = selectedElements.edges || [];
    
    // Notificar callbacks se existirem
    if (typeof onMultipleNodesSelect === 'function') {
      onMultipleNodesSelect(selectedNodes);
    }
    if (typeof onMultipleEdgesSelect === 'function') {
      onMultipleEdgesSelect(selectedEdges);
    }
    
    // Lógica de seleção individual
    if (selectedNodes.length === 1 && selectedEdges.length === 0) {
      onNodeSelect(selectedNodes[0]);
      onEdgeSelect(null);
    } else if (selectedEdges.length === 1 && selectedNodes.length === 0) {
      onEdgeSelect(selectedEdges[0]);
      onNodeSelect(null);
    } else if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      onNodeSelect(null);
      onEdgeSelect(null);
    } else {
      // Múltiplos elementos selecionados - limpar seleção individual
      onNodeSelect(null);
      onEdgeSelect(null);
    }
  }, [onNodeSelect, onEdgeSelect, onMultipleNodesSelect, onMultipleEdgesSelect]);

  // Hook de área de seleção (CORRETO - chamado apenas uma vez)
  const {
    selectionState,
    startSelection,
    updateSelection,
    endSelection,
    selectionRef
  } = useAreaSelection(nodes, edges, handleSelectionChange);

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


// ✨ NOVO: useEffect para manter hierarquia de z-index
useEffect(() => {
  const enforceZIndexHierarchy = () => {
    // Força containers para z-index baixo
    const containers = document.querySelectorAll(
      '.react-flow__node[data-id*="poolHorizontal"], .react-flow__node[data-id*="poolVertical"], .react-flow__node[data-id*="container"], .react-flow__node[data-id*="list"]'
    );
    
    containers.forEach(container => {
      const element = container as HTMLElement;
      const isSelected = element.classList.contains('selected');
      element.style.zIndex = isSelected ? '3' : '2';
    });

    // Força nós normais para z-index alto
    const normalNodes = document.querySelectorAll(
      '.react-flow__node[data-id*="square-"], .react-flow__node[data-id*="circle-"], .react-flow__node[data-id*="ellipse-"], .react-flow__node[data-id*="triangle-"], .react-flow__node[data-id*="postit-"]'
    );
    
    normalNodes.forEach(node => {
      const element = node as HTMLElement;
      const isSelected = element.classList.contains('selected');
      element.style.zIndex = isSelected ? '14' : '12';
    });
  };

  // Executa após mudanças
  const timer = setTimeout(enforceZIndexHierarchy, 100);
  
  // Monitora mudanças contínuas
  const interval = setInterval(enforceZIndexHierarchy, 2000);

  return () => {
    clearTimeout(timer);
    clearInterval(interval);
  };
}, [nodes]);  

  // Função personalizada para validar conexões
  const isValidConnection = useCallback(() => {
    return true;
  }, []);

  return (
    <div 
      ref={selectionRef}
      style={{ width: '100%', height: '100%', position: 'relative' }}
      onMouseDown={startSelection}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onPaneClick={handlePaneClick}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
        onSelectionChange={handleSelectionChange}
        // 🚀 NOVO: Handlers para conexões desacopláveis
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
        selectionOnDrag={false}
        panOnDrag={!selectionState.isSelecting}
        nodesDraggable={!selectionState.isSelecting}
        multiSelectionKeyCode={['Shift']}
        nodeTypes={nodeTypes}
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
        <MiniMap 
          nodeColor={(node) => {
            if (node.data.backgroundColor) {
              return node.data.backgroundColor;
            }
            switch (node.data.label) {
              case 'rectangle': return '#3b82f6';
              case 'ellipse': return '#10b981';
              case 'circle': return '#6366f1';
              case 'triangle': return '#f59e0b';
              default: return '#6b7280';
            }
          }}
          nodeStrokeWidth={3}
          maskColor="rgb(240, 240, 240, 0.6)"
        />
        <Controls 
          showInteractive={false}
        />
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={12} 
          size={1} 
          color="#e5e7eb"
        />

        {/* Instruções - Versão Fechada (Ícone) */}
        {!showInstructions && (
          <div 
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              console.log('🔍 Abrindo instruções');
              setShowInstructions(true);
            }}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              backgroundColor: '#ffffff',
              padding: '8px',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb',
              cursor: 'pointer',
              transition: 'all 0.2s',
              zIndex: 1001,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            title="Clique para abrir instruções"
          >
            <span style={{ fontSize: '18px' }}>🎨</span>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>Instruções</span>
            {detachableMode && (
              <span 
                style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#10b981',
                  borderRadius: '50%'
                }}
                title="Modo reconexão ativo"
              ></span>
            )}
          </div>
        )}

        {/* Instruções - Versão Expandida */}
        {showInstructions && (
          <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-md border max-w-xs" style={{ zIndex: 1001 }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-sm text-gray-800">🎨 Como usar:</h3>
              <div className="flex items-center space-x-1">
                {/* Botão Fechar */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    console.log('❌ Fechando instruções');
                    setShowInstructions(false);
                  }}
                  style={{
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#9ca3af',
                    zIndex: 1002,
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fee2e2';
                    e.currentTarget.style.color = '#dc2626';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#9ca3af';
                  }}
                  title="Fechar instruções"
                >
                  ✕
                </button>
              </div>
            </div>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• <strong>Arraste</strong> formas da barra lateral</li>
              <li>• <strong>Clique</strong> para selecionar e editar nós</li>
              <li>• <strong>Clique</strong> nas conexões para editá-las</li>
              <li>• <strong>Arraste</strong> entre pontos azuis para conectar</li>
              <li>• <strong>Delete</strong> para remover selecionados</li>
              <li>• <strong>Use as abas</strong> no painel para personalizar</li>
              <li>• <strong>Templates</strong> rápidos na aba Estilo</li>
              <li>• <strong>Shift+Click</strong> para seleção múltipla</li>
              <li>• <strong>🆕 Arraste em área vazia</strong> para seleção por retângulo</li>
              <li>• <strong>🆕 Clique em área vazia</strong> para limpar seleções</li>
              {/* 🚀 NOVO: Instrução sobre conexões desacopláveis */}
              {detachableMode && (
                <li>• <strong>🔗 Clique em conexões</strong> para desacoplar</li>
              )}
            </ul>
            
            {/* 🚀 NOVO: Toggle para modo de conexões desacopláveis */}
            <div className="mt-3 pt-2 border-t border-gray-200">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  console.log('🔘 Toggle clicado! Estado atual:', detachableMode);
                  setDetachableMode(!detachableMode);
                  // Cancelar operação em andamento se houver
                  if (draggedEdge && originalEdge) {
                    setEdges(eds => [...eds, originalEdge]);
                    setDraggedEdge(null);
                    setOriginalEdge(null);
                    setHoveredNode(null);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '500',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  border: 'none',
                  outline: 'none',
                  zIndex: 1000,
                  position: 'relative',
                  backgroundColor: detachableMode ? '#10b981' : '#e5e7eb',
                  color: detachableMode ? '#ffffff' : '#374151'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = detachableMode ? '#059669' : '#d1d5db';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = detachableMode ? '#10b981' : '#e5e7eb';
                }}
              >
                🔗 Reconexão {detachableMode ? 'ATIVA' : 'INATIVA'}
              </button>
              {detachableMode && (
                <p className="text-xs text-green-600 mt-1 text-center">
                  Clique em conexões para desacoplar
                </p>
              )}
            </div>

            <div className="mt-2 pt-2 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                💡 <strong>Dica:</strong> Use a seleção por área para mover múltiplos elementos!
              </p>
            </div>
          </div>
        )}


        
        {/* Componente de seleção visual */}
        <SelectionBox 
          startPosition={selectionState.startPosition}
          currentPosition={selectionState.currentPosition}
          isVisible={selectionState.isSelecting}
        />
      </ReactFlow>

      {/* 🚀 NOVO: Overlay para feedback de conexões desacopláveis */}
      <DetachableConnectionsOverlay
        detachableMode={detachableMode}
        draggedEdge={draggedEdge}
        hoveredNode={hoveredNode}
        mousePosition={mousePosition}
      />
    </div>
  );
};

// Componente principal exportado
const Criacao = ({ 
  selectedNode, 
  selectedEdge, 
  onNodeSelect, 
  onEdgeSelect, 
  setUpdateNodeFunc, 
  setUpdateEdgeFunc,
  onMultipleNodesSelect,
  onMultipleEdgesSelect,
  onCanvasDataUpdate,
  setLoadCanvasDataFunc
}: CriacaoCanvasProps) => {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlowProvider>
        <CriacaoCanvas 
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onNodeSelect={onNodeSelect}
          onEdgeSelect={onEdgeSelect}
          setUpdateNodeFunc={setUpdateNodeFunc}
          setUpdateEdgeFunc={setUpdateEdgeFunc}
          onMultipleNodesSelect={onMultipleNodesSelect}
          onMultipleEdgesSelect={onMultipleEdgesSelect}
          onCanvasDataUpdate={onCanvasDataUpdate}
          setLoadCanvasDataFunc={setLoadCanvasDataFunc}
        />
      </ReactFlowProvider>
    </div>
  );
};

export default Criacao;