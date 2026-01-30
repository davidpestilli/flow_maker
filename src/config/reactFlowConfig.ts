// config/reactFlowConfig.ts
import { MarkerType } from 'reactflow';
import { DraggableStepEdge } from "../components/edges/DraggableStepEdge";

// ✅ MOVIDO PARA FORA: edgeTypes estático para evitar warnings
export const edgeTypes = {
  draggableStep: DraggableStepEdge,
};

// Configurações padrão para ReactFlow
export const defaultEdgeOptions = {
  animated: false, // Será definido individualmente
  type: 'draggableStep',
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