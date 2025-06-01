import { useState, useRef } from "react";
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";

const App = () => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<Node[]>([]); // NOVO
  const [selectedEdges, setSelectedEdges] = useState<Edge[]>([]); // NOVO
  const updateNodeFuncRef = useRef<((nodeId: string, updates: any) => void) | null>(null);
  const updateEdgeFuncRef = useRef<((edgeId: string, updates: any) => void) | null>(null);

  const handleNodeSelect = (node: Node | null) => {
    console.log('App: Node selected:', node);
    setSelectedNode(node);
    if (node) {
      setSelectedEdge(null);
    }
  };

  const handleEdgeSelect = (edge: Edge | null) => {
    console.log('App: Edge selected:', edge);
    setSelectedEdge(edge);
    if (edge) {
      setSelectedNode(null);
    }
  };

  const handleUpdateNode = (nodeId: string, updates: any) => {
    console.log('App: handleUpdateNode called with:', nodeId, updates);
    if (updateNodeFuncRef.current) {
      updateNodeFuncRef.current(nodeId, updates);
    }
  };

  const handleUpdateEdge = (edgeId: string, updates: any) => {
    console.log('App: handleUpdateEdge called with:', edgeId, updates);
    if (updateEdgeFuncRef.current) {
      updateEdgeFuncRef.current(edgeId, updates);
    }
  };

  // NOVO: Funções para atualização múltipla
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

  const setUpdateNodeFunc = (func: (nodeId: string, updates: any) => void) => {
    updateNodeFuncRef.current = func;
  };

  const setUpdateEdgeFunc = (func: (edgeId: string, updates: any) => void) => {
    updateEdgeFuncRef.current = func;
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', 
      width: '100vw',
      overflow: 'hidden'
    }}>
      {/* Navbar */}
      <div style={{ flexShrink: 0, zIndex: 10 }}>
        <Navbar />
      </div>
      
      {/* Content */}
      <div style={{ 
        display: 'flex', 
        flex: 1, 
        minHeight: 0,
        width: '100%'
      }}>
        {/* Sidebar */}
        <div style={{ 
          width: '320px', 
          minWidth: '320px',
          maxWidth: '320px',
          height: '100%',
          overflow: 'hidden',
          backgroundColor: '#f3f4f6',
          borderRight: '1px solid #d1d5db'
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
          />
        </div>
        
        {/* Canvas */}
        <div style={{ 
          flex: 1,
          height: '100%',
          minWidth: 0,
          position: 'relative'
        }}>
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