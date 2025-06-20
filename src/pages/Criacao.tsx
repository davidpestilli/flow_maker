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
  console.log('✅ CRIACAO: handleContainerDataUpdate foi chamado!', { nodeId, newContainerData });
  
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
  // ✨ LOG DE DEBUG - Verificar se as funções existem
  console.log('🔧 CRIACAO: nodeTypes sendo criado com:', {
    hasHandleNodeTextUpdate: !!handleNodeTextUpdate,
    hasHandleContainerDataUpdate: !!handleContainerDataUpdate
  });
  
  // ✨ RETORNAR o objeto (mudança: usar return {} em vez de ({}))
  return {
    custom: (props: any) => {
      // ✨ LOG DE DEBUG - Verificar quando CustomNode é criado
      console.log('🎨 CRIACAO: Criando CustomNode, passando callbacks:', {
        hasOnTextUpdate: !!handleNodeTextUpdate,
        hasOnContainerDataUpdate: !!handleContainerDataUpdate
      });
      
      return <CustomNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />;
    },
    
    containerSimple: (props: any) => {
      // ✨ LOG DE DEBUG - Verificar quando ContainerNode é criado
      console.log('📦 CRIACAO: Criando containerSimple');
      return (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      );
    },
    
    poolHorizontal3: (props: any) => {
      console.log('📦 CRIACAO: Criando poolHorizontal3');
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

  // NOVA: Função para carregar dados no canvas
  const loadCanvasData = useCallback((newNodes: Node[], newEdges: Edge[]) => {
    console.log('🎨 CriacaoCanvas: Carregando dados...');
    console.log('📦 Nodes:', newNodes.length, 'Edges:', newEdges.length);
    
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
      
      console.log(`🔧 Node ${index} processado:`, processedNode.data.label);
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
      
      console.log(`🔗 Edge ${index} processado:`, {
        id: processedEdge.id,
        type: processedEdge.type,
        draggable: processedEdge.data.canBeDragged
      });
      
      return processedEdge;
    });

    console.log('✅ Aplicando dados ao canvas');
    setNodes(processedNodes);
    setEdges(processedEdges);
    
    // Limpar seleções
    onNodeSelect(null);
    onEdgeSelect(null);
    
    // Esconder instruções se houver conteúdo
    if (processedNodes.length > 0) {
      setShowInstructions(false);
    }
    
    console.log('🎉 Canvas atualizado com sucesso!');
  }, [setNodes, setEdges, onNodeSelect, onEdgeSelect, setShowInstructions]);

  // Registrar a função de carregamento
  useEffect(() => {
    console.log('🔗 Registrando função loadCanvasData');
    
    if (setLoadCanvasDataFunc) {
      setLoadCanvasDataFunc(loadCanvasData);
      console.log('✅ Função registrada com sucesso');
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
      console.log('Connection params:', params);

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

      console.log('Nova conexão criada:', newEdge);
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

    const newNodeData = { 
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
      id: `node-${+new Date()}`,
      type: "custom",
      position,
      data: newNodeData,
    };

    console.log('Creating new node with data:', newNodeData);
    setNodes((nds) => nds.concat(newNode));
  }, [project, setNodes]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Função para atualizar nós
  const handleUpdateNode = useCallback((nodeId: string, updates: any) => {
    console.log('CriacaoCanvas: Updating node', nodeId, 'with:', updates);
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          const updatedNode = { ...node, data: { ...node.data, ...updates } };
          console.log('CriacaoCanvas: Node updated - Full data:', updatedNode.data);
          return updatedNode;
        }
        return node;
      })
    );
  }, [setNodes]);

  // Função para atualizar edges
  const handleUpdateEdge = useCallback((edgeId: string, updates: any) => {
    console.log('CriacaoCanvas: Updating edge', edgeId, 'with:', updates);
    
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
          console.log('CriacaoCanvas: Edge updated:', updatedEdge);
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
    console.log('Node clicked:', node);
    console.log('Node data on click:', node.data);
    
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
  }, [onNodeSelect, onEdgeSelect, setNodes, setEdges]);

  // Handler para mudanças nos nós
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);
    
    const selectionChange = changes.find(change => change.type === 'select');
    if (selectionChange && selectionChange.selected) {
      const selectedNode = nodes.find(n => n.id === selectionChange.id);
      if (selectedNode) {
        console.log('Node selected via nodes change:', selectedNode);
        onNodeSelect(selectedNode);
      }
    }
  }, [onNodesChange, nodes, onNodeSelect]);

  // Handler para cliques em edges
  const handleEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.stopPropagation();
    console.log('Edge clicked:', edge);
    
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
  }, [onNodeSelect, onEdgeSelect, setNodes, setEdges]);

  // Handler para cliques no pano de fundo
  const handlePaneClick = useCallback(() => {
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
  }, [onNodeSelect, onEdgeSelect, setNodes, setEdges]);

  // Handler para mudanças de seleção múltipla
  const handleSelectionChange = useCallback((selectedElements: any) => {
    const selectedNodes = selectedElements.nodes || [];
    const selectedEdges = selectedElements.edges || [];
    
    console.log('Selection changed:', { nodes: selectedNodes, edges: selectedEdges });
    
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


        
        {/* Instruções */}
        {showInstructions && (
          <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-md border max-w-xs">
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
            <h3 className="font-semibold text-sm mb-2 text-gray-800">🎨 Como usar:</h3>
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
            </ul>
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