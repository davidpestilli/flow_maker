// components/SubFlowModal.tsx
import React from 'react';

// Import dinâmico para evitar circular dependency
const InteractiveFlowViewer = React.lazy(() => import('./InteractiveFlowViewer'));

interface SubFlowModalProps {
  subFlow: any;
  publishedFlows: any[];
  onClose: () => void;
}

export const SubFlowModal = ({ subFlow, publishedFlows, onClose }: SubFlowModalProps) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-xl w-[95vw] h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800">
            🔗 {subFlow.title}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Sub-fluxograma */}
        <div className="h-[calc(90vh-80px)] relative">
          <React.Suspense fallback={<div>Carregando...</div>}>
            <InteractiveFlowViewer
              flow={subFlow}
              publishedFlows={publishedFlows}
              onClose={() => {}} // Não fecha o modal principal
              isSubFlow={true}
            />
          </React.Suspense>
        </div>
      </div>
    </div>
  );
};