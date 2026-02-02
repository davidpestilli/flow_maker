// src/components/edges/index.ts
// Exportações centralizadas dos componentes de edge

export { DraggableStepEdge } from './DraggableStepEdge';
export { SmartEdge } from './SmartEdge';

// Re-exportar tipos úteis
export type { 
  HandleId,
  HandlePosition,
  HandlePositions,
} from '../../utils/edge/handleCalculation';

export type {
  Point,
} from '../../utils/edge/pathCalculation';
