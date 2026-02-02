// config/reactFlowConfig.ts
import { MarkerType } from 'reactflow';
import { SmartEdge } from "../components/edges/SmartEdge";

// ===========================
// EDGE TYPES
// ===========================

// ✅ SISTEMA SMARTEDGE PERMANENTE (legado DraggableStepEdge removido)
export const edgeTypes = {
  default: SmartEdge,
  smartEdge: SmartEdge,
};

// Tipo de edge padrão para novas conexões
export const defaultEdgeType = 'smartEdge';

// Configurações padrão para ReactFlow
export const defaultEdgeOptions = {
  animated: false, // Será definido individualmente
  type: defaultEdgeType,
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
};

export const reactFlowConfig = {
  zoomOnScroll: true,
  panOnScroll: true,
  connectionMode: 'loose' as any,
  snapToGrid: false,
  onlyRenderVisibleElements: false,
  fitViewOptions: {
    padding: 0.1,
    includeHiddenNodes: false
  }
};