import { useState, useRef } from "react";
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";

const App = () => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const updateNodeFuncRef = useRef<((nodeId: string, updates: any) => void) | null>(null);
  const updateEdgeFuncRef = useRef<((edgeId: string, updates: any) => void) | null>(null);

  // NOVO: Estado do template persistente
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
  const copyNodeTemplate = () => {
    if (!selectedNode) return;

    const nodeTemplate = {
      type: 'node',
      data: {
        // Propriedades de estilo
        backgroundColor: selectedNode.data.backgroundColor,
        borderColor: selectedNode.data.borderColor,
        borderWidth: selectedNode.data.borderWidth,
        borderRadius: selectedNode.data.borderRadius,
        
        // Propriedades de texto
        textColor: selectedNode.data.textColor,
        fontSize: selectedNode.data.fontSize,
        fontFamily: selectedNode.data.fontFamily,
        textAlign: selectedNode.data.textAlign,
        isBold: selectedNode.data.isBold,
        isItalic: selectedNode.data.isItalic,
        isStrikethrough: selectedNode.data.isStrikethrough,
        
        // Propriedades de layout
        nodeWidth: selectedNode.data.nodeWidth,
        nodeHeight: selectedNode.data.nodeHeight,
        padding: selectedNode.data.padding,
        
        // Propriedades de efeitos
        hasShadow: selectedNode.data.hasShadow,
        shadowOpacity: selectedNode.data.shadowOpacity,
        nodeOpacity: selectedNode.data.nodeOpacity,
        
        // Ícone
        selectedIcon: selectedNode.data.selectedIcon,
      },
      sourceNodeId: selectedNode.id
    };

    setGlobalTemplate(nodeTemplate);
    
    // Mostrar feedback visual
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  };

  // NOVA: Função para copiar template de edge
  const copyEdgeTemplate = () => {
    if (!selectedEdge) return;

    const edgeTemplate = {
      type: 'edge',
      data: {
        // Propriedades de estilo
        color: selectedEdge.style?.stroke || '#374151',
        width: selectedEdge.style?.strokeWidth || 2,
        style: selectedEdge.style?.strokeDasharray ? 
          (selectedEdge.style.strokeDasharray === "2,2" ? "dotted" : "dashed") : "solid",
        opacity: selectedEdge.style?.opacity || 1,
        
        // Propriedades de comportamento
        type: selectedEdge.type || 'smoothstep',
        animated: selectedEdge.animated || false,
        
        // Propriedades de texto
        label: selectedEdge.label || '',
        labelColor: selectedEdge.labelStyle?.fill || '#374151',
        
        // Propriedades de setas
        markerEnd: selectedEdge.markerEnd,
        markerStart: selectedEdge.markerStart,
      },
      sourceEdgeId: selectedEdge.id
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

  // NOVA: Função para aplicar template em edge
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
      edgeUpdates.labelStyle = { fill: globalTemplate.data.labelColor };
    }

    // Adicionar markers
    if (globalTemplate.data.markerEnd) {
      edgeUpdates.markerEnd = {
        ...globalTemplate.data.markerEnd,
        color: globalTemplate.data.color
      };
    }

    if (globalTemplate.data.markerStart) {
      edgeUpdates.markerStart = {
        ...globalTemplate.data.markerStart,
        color: globalTemplate.data.color
      };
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
            onUpdateNode={handleUpdateNode}
            onUpdateEdge={handleUpdateEdge}
            // NOVO: Props do template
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
          />
        </div>
      </div>
    </div>
  );
};

export default App;