import { useState, useRef } from "react";
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";

const App = () => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<Node[]>([]);
  const [selectedEdges, setSelectedEdges] = useState<Edge[]>([]);
  const updateNodeFuncRef = useRef<((nodeId: string, updates: any) => void) | null>(null);
  const updateEdgeFuncRef = useRef<((edgeId: string, updates: any) => void) | null>(null);

  // Estado do template persistente
  const [globalTemplate, setGlobalTemplate] = useState<any>(null);
  const [showTemplateSuccess, setShowTemplateSuccess] = useState(false);

  const handleNodeSelect = (node: Node | null) => {
    console.log('App: Node selected:', node); // Debug
    setSelectedNode(node);
    // Quando seleciona um nó, desseleciona edge
    if (node) {
      setSelectedEdge(null);
    }
  };

  const handleEdgeSelect = (edge: Edge | null) => {
    console.log('App: Edge selected:', edge); // Debug
    setSelectedEdge(edge);
    // Quando seleciona um edge, desseleciona nó
    if (edge) {
      setSelectedNode(null);
    }
  };

  const handleUpdateNode = (nodeId: string, updates: any) => {
    console.log('App: handleUpdateNode called with:', nodeId, updates); // Debug
    
    // Chama a função real de atualização do canvas
    if (updateNodeFuncRef.current) {
      updateNodeFuncRef.current(nodeId, updates);
    }
  };

  const handleUpdateEdge = (edgeId: string, updates: any) => {
    console.log('App: handleUpdateEdge called with:', edgeId, updates); // Debug
    
    // Chama a função real de atualização do canvas
    if (updateEdgeFuncRef.current) {
      updateEdgeFuncRef.current(edgeId, updates);
    }
  };

  const setUpdateNodeFunc = (func: (nodeId: string, updates: any) => void) => {
    updateNodeFuncRef.current = func;
  };

  const setUpdateEdgeFunc = (func: (edgeId: string, updates: any) => void) => {
    updateEdgeFuncRef.current = func;
  };

  // NOVA: Função para copiar template de nó
const copyNodeTemplate = (templateData: any) => {
  const nodeTemplate = {
    type: 'node',
    data: templateData,
    sourceNodeId: selectedNode?.id
  };

  setGlobalTemplate(nodeTemplate);
  
  // Mostrar feedback visual
  setShowTemplateSuccess(true);
  setTimeout(() => setShowTemplateSuccess(false), 2000);
};

  // NOVA: Função para copiar template de edge
const copyEdgeTemplate = (templateData: any) => {
  const edgeTemplate = {
    type: 'edge',
    data: templateData,
    sourceEdgeId: selectedEdge?.id
  };

  setGlobalTemplate(edgeTemplate);
  
  // Mostrar feedback visual
  setShowTemplateSuccess(true);
  setTimeout(() => setShowTemplateSuccess(false), 2000);
};

  // NOVA: Função para aplicar template em nó
  const applyNodeTemplate = () => {
    if (!globalTemplate || globalTemplate.type !== 'node' || !selectedNode) return;

    handleUpdateNode(selectedNode.id, globalTemplate.data);

    // Mostrar feedback visual
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  };

// ATUALIZADA: Função para aplicar template em edge
const applyEdgeTemplate = () => {
  if (!globalTemplate || globalTemplate.type !== 'edge' || !selectedEdge) return;

  const edgeUpdates: any = {
    style: {
      stroke: globalTemplate.data.color,
      strokeWidth: globalTemplate.data.width,
      opacity: globalTemplate.data.opacity,
    },
    type: globalTemplate.data.type,
    animated: globalTemplate.data.animated,
  };

  // Adicionar strokeDasharray baseado no estilo
  if (globalTemplate.data.style === "dashed") {
    edgeUpdates.style.strokeDasharray = "5,5";
  } else if (globalTemplate.data.style === "dotted") {
    edgeUpdates.style.strokeDasharray = "2,2";
  }

  // Adicionar label se existir
  if (globalTemplate.data.label) {
    edgeUpdates.label = globalTemplate.data.label;
    edgeUpdates.labelStyle = { 
      fill: globalTemplate.data.labelColor,
      fontWeight: globalTemplate.data.labelBold ? 'bold' : 'normal',
      fontStyle: globalTemplate.data.labelItalic ? 'italic' : 'normal',
      textDecoration: globalTemplate.data.labelUnderline ? 'underline' : 'none'
    };
  }

  // CORRIGIR: Adicionar markers com verificação do arrowType
  if (globalTemplate.data.arrowType && globalTemplate.data.arrowType !== "none") {
    edgeUpdates.markerEnd = {
      type: globalTemplate.data.arrowType,
      width: globalTemplate.data.arrowSize || 20,
      height: globalTemplate.data.arrowSize || 20,
      color: globalTemplate.data.color
    };

    // Adicionar seta inicial se necessário
    if (globalTemplate.data.hasStartArrow) {
      edgeUpdates.markerStart = {
        type: globalTemplate.data.arrowType,
        width: globalTemplate.data.arrowSize || 20,
        height: globalTemplate.data.arrowSize || 20,
        color: globalTemplate.data.color
      };
    } else {
      edgeUpdates.markerStart = null;
    }
  } else {
    // Remover setas se o template não tem setas
    edgeUpdates.markerEnd = null;
    edgeUpdates.markerStart = null;
  }

  handleUpdateEdge(selectedEdge.id, edgeUpdates);

  // Mostrar feedback visual
  setShowTemplateSuccess(true);
  setTimeout(() => setShowTemplateSuccess(false), 1500);
};

  // NOVA: Função para limpar template
  const clearTemplate = () => {
    setGlobalTemplate(null);
  };

  // Funções para atualização múltipla
  const handleUpdateMultipleNodes = (nodeIds: string[], updates: any) => {
    nodeIds.forEach(nodeId => {
      if (updateNodeFuncRef.current) {
        updateNodeFuncRef.current(nodeId, updates);
      }
    });
  };

  const handleUpdateMultipleEdges = (edgeIds: string[], updates: any) => {
    edgeIds.forEach(edgeId => {
      if (updateEdgeFuncRef.current) {
        updateEdgeFuncRef.current(edgeId, updates);
      }
    });
  };

  // Handlers para seleção múltipla
  const handleMultipleNodesSelect = (nodes: Node[]) => {
    setSelectedNodes(nodes);
  };

  const handleMultipleEdgesSelect = (edges: Edge[]) => {
    setSelectedEdges(edges);
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* SIDEBAR COM LARGURA FIXA */}
        <div style={{ 
          width: '320px', 
          flexShrink: 0, 
          backgroundColor: 'white', 
          borderRight: '1px solid #d1d5db',
          height: '100%'
        }}>
          <Sidebar 
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            selectedNodes={selectedNodes}  // NOVO
            selectedEdges={selectedEdges}  // NOVO
            onUpdateNode={handleUpdateNode}
            onUpdateEdge={handleUpdateEdge}
            onUpdateMultipleNodes={handleUpdateMultipleNodes}  // NOVO
            onUpdateMultipleEdges={handleUpdateMultipleEdges}  // NOVO
            // Props do template
            globalTemplate={globalTemplate}
            showTemplateSuccess={showTemplateSuccess}
            onCopyNodeTemplate={copyNodeTemplate}
            onCopyEdgeTemplate={copyEdgeTemplate}
            onApplyNodeTemplate={applyNodeTemplate}
            onApplyEdgeTemplate={applyEdgeTemplate}
            onClearTemplate={clearTemplate}
          />
        </div>
        
        {/* CANVAS OCUPA O RESTO DO ESPAÇO */}
        <div style={{ flex: 1, height: '100%' }}>
          <Criacao 
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onNodeSelect={handleNodeSelect}
            onEdgeSelect={handleEdgeSelect}
            setUpdateNodeFunc={setUpdateNodeFunc}
            setUpdateEdgeFunc={setUpdateEdgeFunc}
            onMultipleNodesSelect={handleMultipleNodesSelect} // NOVO
            onMultipleEdgesSelect={handleMultipleEdgesSelect} // NOVO
          />
        </div>
      </div>
    </div>
  );
};

export default App;