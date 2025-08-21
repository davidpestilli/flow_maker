// components/InstructionsPanel.tsx

interface InstructionsPanelProps {
  showInstructions: boolean;
  setShowInstructions: (show: boolean) => void;
  isEditMode: boolean;
}

export const InstructionsPanel = ({
  showInstructions,
  setShowInstructions,
  isEditMode
}: InstructionsPanelProps) => {
  return (
    <>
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
    </>
  );
};