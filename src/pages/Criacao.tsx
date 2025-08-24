
import { ReactFlowProvider } from "reactflow";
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
  onClipboardCopy,
  onClipboardPaste,
  detachableMode,
  setDetachableMode,
  onCancelDetachableOperation,
  activateReconnectionMode,
  reconnectionMode,
  startEdgeDetaching,
  headerCollapsed
}: CriacaoCanvasProps) => {
  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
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
          onClipboardCopy={onClipboardCopy}
          onClipboardPaste={onClipboardPaste}
          detachableMode={detachableMode}
          setDetachableMode={setDetachableMode}
          onCancelDetachableOperation={onCancelDetachableOperation}
          activateReconnectionMode={activateReconnectionMode}
          reconnectionMode={reconnectionMode}
          startEdgeDetaching={startEdgeDetaching}
          headerCollapsed={headerCollapsed}
        />
      </ReactFlowProvider>
    </div>
  );
};

export default Criacao;
