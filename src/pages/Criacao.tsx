import React, { useCallback, useEffect, useState } from "react";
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

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

// Definir nodeTypes fora do componente para evitar recriação
const nodeTypes = {
  custom: CustomNode,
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
  // NOVA prop para carregamento de dados
  setLoadCanvasDataFunc?: (func: (nodes: Node[], edges: Edge[]) => void) => void;
}

const CriacaoCanvas = ({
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
        ...node.data // Sobrescrever com dados originais
      }
    };
    
    console.log(`🔧 Node ${index} processado:`, processedNode.data.label);
    return processedNode;
  });

  console.log('✅ Aplicando nodes ao canvas:', processedNodes.length);
  setNodes(processedNodes);
  setEdges(newEdges);
  
  // Limpar seleções
  onNodeSelect(null);
  onEdgeSelect(null);
  
  // Esconder instruções se houver conteúdo
  if (processedNodes.length > 0) {
    setShowInstructions(false);
  }
  
  console.log('🎉 Canvas atualizado com sucesso!');
}, [setNodes, setEdges, onNodeSelect, onEdgeSelect]);

  // Registrar a função de carregamento no App
useEffect(() => {
  console.log('🔗 Registrando função loadCanvasData');
  
  if (setLoadCanvasDataFunc) {
    setLoadCanvasDataFunc(loadCanvasData);
    console.log('✅ Função registrada com sucesso');
  } else {
    console.warn('⚠️ setLoadCanvasDataFunc não disponível');
  }
  
  // Cleanup function para evitar vazamentos
  return () => {
    if (setLoadCanvasDataFunc) {
      setLoadCanvasDataFunc(() => {});
    }
  };
}, [loadCanvasData, setLoadCanvasDataFunc]);

  const onConnect = useCallback(
    (params: Edge | Connection) => {
      console.log('Connection params:', params);

      if (!params.source || !params.target) {
        console.error('Invalid connection params:', params);
        return;
      }

      // Criar conexão normal (sem inversão)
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
          },
          originalLabelStyle: { fill: '#374151' },
        }
      };

      console.log('Creating edge:', newEdge);
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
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

      const newNode: Node = {
        id: `node-${+new Date()}`,
        type: "custom",
        position,
        data: newNodeData,
      };

      console.log('Creating new node with data:', newNodeData);
      setNodes((nds) => nds.concat(newNode));
    },
    [project, setNodes]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Função que realmente atualiza os nodes no canvas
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

  // Função que realmente atualiza os edges no canvas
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

  // Registra as funções de atualização no App
  useEffect(() => {
    setUpdateNodeFunc(handleUpdateNode);
    setUpdateEdgeFunc(handleUpdateEdge);
  }, [handleUpdateNode, handleUpdateEdge, setUpdateNodeFunc, setUpdateEdgeFunc]);

  // Enviar dados do canvas para o App quando houver mudanças
  useEffect(() => {
    if (onCanvasDataUpdate) {
      onCanvasDataUpdate(nodes, edges);
    }
  }, [nodes, edges, onCanvasDataUpdate]);

  // Detecta seleção através do clique no nó
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();
    console.log('Node clicked:', node);
    console.log('Node data on click:', node.data);
    onNodeSelect(node);
    onEdgeSelect(null);
    
    // Desseleciona todos os edges mas volta para suas propriedades originais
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
  }, [onNodeSelect, onEdgeSelect, setEdges]);

  // CORREÇÃO: Simplificar captura de mudanças nos nós
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);
    
    // Apenas processa seleções simples, sem sincronização complexa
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
  }, [setEdges, onNodeSelect, onEdgeSelect]);

  // Captura cliques no pano de fundo para desselecionar
  const handlePaneClick = useCallback(() => {
    onNodeSelect(null);
    onEdgeSelect(null);
    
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
  }, [onNodeSelect, onEdgeSelect, setEdges]);

  // Handler para mudanças de seleção múltipla
  const handleSelectionChange = useCallback((selectedElements: any) => {
    const selectedNodes = selectedElements.nodes || [];
    const selectedEdges = selectedElements.edges || [];
    
    console.log('Selection changed:', { nodes: selectedNodes, edges: selectedEdges });
    
    if (typeof onMultipleNodesSelect === 'function') {
      onMultipleNodesSelect(selectedNodes);
    }
    if (typeof onMultipleEdgesSelect === 'function') {
      onMultipleEdgesSelect(selectedEdges);
    }
    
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
      onNodeSelect(null);
      onEdgeSelect(null);
    }
  }, [onNodeSelect, onEdgeSelect, onMultipleNodesSelect, onMultipleEdgesSelect]);

  // Função personalizada para validar conexões
  const isValidConnection = useCallback(() => {
    // Permite conectar qualquer handle a qualquer handle
    // Mesmo que ambos sejam do tipo "source"
    return true;
  }, []);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={handleNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onPaneClick={handlePaneClick}
      onNodeClick={handleNodeClick}
      onEdgeClick={handleEdgeClick}
      onSelectionChange={handleSelectionChange}
      nodeTypes={nodeTypes}
      connectionMode={ConnectionMode.Loose}
      connectOnClick={false}
      elementsSelectable={true}
      nodesDraggable={true}
      nodesConnectable={true}
      edgesUpdatable={true}
      snapToGrid={true}
      snapGrid={[15, 15]}
      defaultEdgeOptions={{
        animated: true,
        type: 'smoothstep',
        style: { cursor: 'pointer' },
      }}
      selectNodesOnDrag={false}
      multiSelectionKeyCode="Shift"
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
      
{showInstructions && (
  <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-md border max-w-xs">
    {/* Botão X para fechar */}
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
        </ul>
        <div className="mt-2 pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            💡 <strong>Dica:</strong> Use os templates para começar rapidamente!
          </p>
        </div>
      </div>
      )}
    </ReactFlow>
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