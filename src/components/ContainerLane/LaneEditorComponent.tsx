// ===== ARQUIVO 4: PainelResumo/LaneEditorComponent.tsx =====
// Editor detalhado para uma lane específica
import React from 'react';
import type { LaneData } from '../../types/containers';
import { laneColorPalette, getColorPaletteSlice } from './LaneColorPalette';

interface LaneEditorProps {
  lane: LaneData;
  onUpdateLane: (laneId: string, updates: Partial<LaneData>) => void;
}

export const LaneEditor: React.FC<LaneEditorProps> = ({
  lane,
  onUpdateLane
}) => {
  return (
    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
      <h3 className="text-sm font-semibold text-blue-800 mb-4">
        ✏️ Editando: {lane.label}
      </h3>

      <div className="space-y-4">
        {/* Nome da Lane */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nome da Lane
          </label>
          <input
            type="text"
            value={lane.label}
            onChange={(e) => onUpdateLane(lane.id, { label: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            placeholder="Digite o nome da lane..."
          />
        </div>

        {/* Cor de Fundo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cor de Fundo da Lane
          </label>
          <div className="grid grid-cols-10 gap-1 mb-3">
            {laneColorPalette.map((color) => (
              <button
                key={color}
                onClick={() => onUpdateLane(lane.id, { backgroundColor: color })}
                className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                  lane.backgroundColor === color
                    ? 'border-blue-600 shadow-md'
                    : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <input
            type="color"
            value={lane.backgroundColor || '#f1f5f9'}
            onChange={(e) => onUpdateLane(lane.id, { backgroundColor: e.target.value })}
            className="w-full h-8 rounded border border-gray-300"
          />
        </div>

        {/* Cor da Borda */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cor da Borda da Lane
          </label>
          <div className="grid grid-cols-10 gap-1 mb-3">
            {getColorPaletteSlice(4, 14).map((color) => (
              <button
                key={color}
                onClick={() => onUpdateLane(lane.id, { borderColor: color })}
                className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                  lane.borderColor === color
                    ? 'border-blue-600 shadow-md'
                    : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <input
            type="color"
            value={lane.borderColor || '#64748b'}
            onChange={(e) => onUpdateLane(lane.id, { borderColor: e.target.value })}
            className="w-full h-8 rounded border border-gray-300"
          />
        </div>

        {/* Cor do Texto */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cor do Texto da Lane
          </label>
          <div className="grid grid-cols-10 gap-1 mb-3">
            {getColorPaletteSlice(8, 18).map((color) => (
              <button
                key={color}
                onClick={() => onUpdateLane(lane.id, { textColor: color })}
                className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                  lane.textColor === color
                    ? 'border-blue-600 shadow-md'
                    : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <input
            type="color"
            value={lane.textColor || '#1e293b'}
            onChange={(e) => onUpdateLane(lane.id, { textColor: e.target.value })}
            className="w-full h-8 rounded border border-gray-300"
          />
        </div>

        {/* Preview da Lane */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preview
          </label>
          <div
            className="w-full h-16 rounded border-2 flex items-center justify-center"
            style={{
              backgroundColor: lane.backgroundColor,
              borderColor: lane.borderColor,
              color: lane.textColor
            }}
          >
            <span className="text-sm font-medium">
              {lane.label}
            </span>
          </div>
        </div>

        {/* Informações da Lane */}
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <h4 className="text-xs font-semibold text-gray-700 mb-2">
            📊 Estatísticas da Lane
          </h4>
          <div className="text-xs text-gray-600 space-y-1">
            <div>• <strong>ID:</strong> {lane.id}</div>
            <div>• <strong>Nós contidos:</strong> {lane.containedNodes.length}</div>
            {lane.containedNodes.length > 0 && (
              <div>• <strong>IDs dos nós:</strong> {lane.containedNodes.join(', ')}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};