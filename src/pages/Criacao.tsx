
// ReactFlowProvider removed - already provided by App.tsx
import "reactflow/dist/style.css";
import { CriacaoCanvas } from "../pages/components/CriacaoCanvas";
import type { CriacaoCanvasProps } from "../pages/types/criacaoTypes";

// Componente principal exportado (orquestrador)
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
  setLoadCanvasDataFunc,
  detachableMode,
  setDetachableMode,
  onCancelDetachableOperation,
  activateReconnectionMode,
  reconnectionMode,
  startEdgeDetaching,
  registerAddShape, // NOVO
  headerCollapsed
}: CriacaoCanvasProps) => {
  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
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
        detachableMode={detachableMode}
        setDetachableMode={setDetachableMode}
        onCancelDetachableOperation={onCancelDetachableOperation}
        activateReconnectionMode={activateReconnectionMode}
        reconnectionMode={reconnectionMode}
        startEdgeDetaching={startEdgeDetaching}
        registerAddShape={registerAddShape} // NOVO
        headerCollapsed={headerCollapsed}
      />
    </div>
  );
};

export default Criacao;
