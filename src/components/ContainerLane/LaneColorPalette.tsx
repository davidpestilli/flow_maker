// ===== ARQUIVO 2: PainelResumo/LaneColorPalette.ts =====
// Paleta de cores e utilidades relacionadas
export const laneColorPalette = [
  '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b',
  '#fef2f2', '#fee2e2', '#fecaca', '#f87171', '#ef4444',
  '#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706',
  '#ecfdf5', '#d1fae5', '#a7f3d0', '#34d399', '#10b981',
  '#eff6ff', '#dbeafe', '#bfdbfe', '#60a5fa', '#3b82f6',
  '#f3e8ff', '#e9d5ff', '#d8b4fe', '#a855f7', '#9333ea'
];

export const getColorPaletteSlice = (start: number, end: number) => {
  return laneColorPalette.slice(start, end);
};

// ===== ARQUIVO 3: PainelResumo/LaneListComponent.tsx =====
// Componente para listagem e manipulação básica das lanes
import React from 'react';
import type { LaneData } from '../../types/containers';

interface LaneListProps {
  lanes: LaneData[];
  selectedLaneId: string | null;
  onSelectLane: (laneId: string) => void;
  onAddLane: () => void;
  onRemoveLane: (laneId: string) => void;
  onMoveLane: (fromIndex: number, toIndex: number) => void;
}

export const LaneList: React.FC<LaneListProps> = ({
  lanes,
  selectedLaneId,
  onSelectLane,
  onAddLane,
  onRemoveLane,
  onMoveLane
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">
          Lanes ({lanes.length})
        </h3>
        <div className="flex space-x-2">
          {lanes.length < 5 && (
            <button
              onClick={onAddLane}
              className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
              title="Adicionar Nova Lane"
            >
              + Adicionar
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {lanes.map((lane, index) => (
          <div
            key={lane.id}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              selectedLaneId === lane.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
            onClick={() => onSelectLane(lane.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* Preview da cor */}
                <div
                  className="w-4 h-4 rounded border"
                  style={{ 
                    backgroundColor: lane.backgroundColor,
                    borderColor: lane.borderColor 
                  }}
                />
                
                {/* Nome da lane */}
                <div>
                  <div className="font-medium text-sm text-gray-800">
                    {lane.label}
                  </div>
                  <div className="text-xs text-gray-500">
                    {lane.containedNodes.length} nó(s) contido(s)
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {/* Botões de reordenação */}
                <div className="flex flex-col space-y-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (index > 0) onMoveLane(index, index - 1);
                    }}
                    disabled={index === 0}
                    className={`text-xs px-1 py-0.5 rounded ${
                      index === 0 
                        ? 'text-gray-300 cursor-not-allowed' 
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                    title="Mover para cima"
                  >
                    ↑
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (index < lanes.length - 1) onMoveLane(index, index + 1);
                    }}
                    disabled={index === lanes.length - 1}
                    className={`text-xs px-1 py-0.5 rounded ${
                      index === lanes.length - 1 
                        ? 'text-gray-300 cursor-not-allowed' 
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                    title="Mover para baixo"
                  >
                    ↓
                  </button>
                </div>

                {/* Botão de remoção */}
                {lanes.length > 2 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveLane(lane.id);
                    }}
                    className="text-red-500 hover:bg-red-100 rounded px-2 py-1 text-xs"
                    title="Remover Lane"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};