// components/InstructionsPanel.tsx
import type { Node, Edge } from 'reactflow';
import { ContainerUtils } from '../types/containers';

interface InstructionsPanelProps {
  showInstructions: boolean;
  setShowInstructions: (show: boolean) => void;
  isEditMode: boolean;
  isSubFlow: boolean;
  showSubFlowInstructions: boolean;
  setShowSubFlowInstructions: (show: boolean) => void;
  nodes: Node[];
  edges: Edge[];
}

export const InstructionsPanel = ({
  showInstructions,
  setShowInstructions,
  isEditMode,
  isSubFlow,
  showSubFlowInstructions,
  setShowSubFlowInstructions,
  nodes,
  edges
}: InstructionsPanelProps) => {
  return (
    <>
      {/* Instruções de uso para visualização */}
      {showInstructions && !isEditMode && (
        <div className="absolute top-1 right-5 bg-white p-3 rounded-lg shadow-md border max-w-xs z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowInstructions(false);
            }}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full text-sm font-bold transition-colors z-10"
            title="Fechar instruções"
            style={{ zIndex: 10 }}
          >
            ✕
          </button>
          <h3 className="font-semibold text-sm mb-2 text-gray-800">🎯 Modo Interativo</h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• <strong>📍 Nós com pontos</strong> são clicáveis</li>
            <li>• <strong>Clique</strong> para ver conteúdo adicional</li>
            <li>• <strong>Use o scroll</strong> para navegar</li>
            <li>• <strong>ESC ou X</strong> para fechar modais</li>
          </ul>
          
          {/* Debug info - mais detalhado */}
          <div className="mt-2 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Nós: {nodes.length} | Conexões: {edges.length}
            </p>
            <p className="text-xs text-gray-400">
              Conectividade: {edges.filter(e => e.source && e.target).length}/{edges.length}
            </p>
            {/* NOVO: Info sobre containers */}
            <p className="text-xs text-gray-400">
              Containers: {nodes.filter(n => ContainerUtils.isContainerType(n.data?.label)).length}
            </p>
            {/* ✅ ADICIONADO: Info sobre nós interativos */}
            <p className="text-xs text-gray-400">
              Interativos: {nodes.filter(n => n.data.isInteractive && n.data.actionType !== 'none').length}
            </p>
          </div>
        </div>
      )}

      {/* NOVO: Instruções para modo de edição */}
      {showInstructions && isEditMode && (
        <div className="absolute top-1 right-5 bg-blue-50 border border-blue-200 p-3 rounded-lg shadow-md max-w-xs z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowInstructions(false);
            }}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full text-sm font-bold transition-colors z-10"
            title="Fechar instruções"
          >
            ✕
          </button>
          <h3 className="font-semibold text-sm mb-2 text-blue-800">🔧 Modo de Edição</h3>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• <strong>Arraste</strong> formas e containers</li>
            <li>• <strong>Conecte</strong> elementos</li>
            <li>• <strong>Double-click</strong> para editar textos</li>
            <li>• <strong>Auto-encaixe</strong> de formas em containers</li>
          </ul>
        </div>
      )}

      {/* Instruções de uso para sub-fluxograma */}
      {isSubFlow && showSubFlowInstructions && (
        <div className="absolute top-36 right-5 bg-white p-3 rounded-lg shadow-md border max-w-xs z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowSubFlowInstructions(false);
            }}
            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full text-sm font-bold transition-colors z-10"
            title="Fechar instruções"
            style={{ zIndex: 10 }}
          >
            ✕
          </button>
          <h3 className="font-semibold text-sm mb-2 text-gray-800">🔗 Sub-fluxograma</h3>
        </div>
      )}
    </>
  );
};