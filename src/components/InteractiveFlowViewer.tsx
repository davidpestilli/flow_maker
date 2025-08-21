// InteractiveFlowViewer.tsx - Orquestrador principal
import { ReactFlowProvider } from 'reactflow';
import type { InteractiveFlowViewerProps } from '../types/InteractiveFlowViewerTypes';
import { InteractiveFlowViewerContent } from './InteractiveFlowViewerContent';

// Wrapper com ReactFlowProvider
const InteractiveFlowViewer = (props: InteractiveFlowViewerProps) => {
  return (
    <ReactFlowProvider>
      <InteractiveFlowViewerContent {...props} />
    </ReactFlowProvider>
  );
};

export default InteractiveFlowViewer;

// Re-exportações para manter compatibilidade
export type { InteractiveFlowViewerProps } from '../types/InteractiveFlowViewerTypes';
export { ModernContentModal } from './ModernContentModal';
export { SubFlowModal } from './SubFlowModal';
export { normalizeEdgesForViewing } from '../utils/edgeNormalization';
export { InstructionsPanel } from './InstructionsPanel';