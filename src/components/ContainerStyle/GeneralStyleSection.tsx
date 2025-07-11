// GeneralStyleSection.tsx - Seção de configurações gerais de estilo
import React from 'react';
import type { ContainerData } from '../../types/containers';
import { colorPalette } from './ContainerStyleConstants';

interface GeneralStyleSectionProps {
  containerData: ContainerData;
  safeUpdate: (updates: Partial<ContainerData>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const GeneralStyleSection: React.FC<GeneralStyleSectionProps> = ({
  containerData,
  safeUpdate,
  isExpanded,
  onToggle
}) => {
  return (
    <div className="border border-gray-200 rounded-lg">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg border-b border-gray-200 flex items-center justify-between"
      >
        <span className="font-medium text-gray-700">🎯 Configurações Gerais</span>
        <span className="text-gray-400">
          {isExpanded ? '−' : '+'}
        </span>
      </button>
      
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* Cor de Fundo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor de Fundo
            </label>
            <div className="grid grid-cols-8 gap-1 mb-3">
              {colorPalette.map((color) => (
                <button
                  key={color}
                  onClick={() => safeUpdate({ backgroundColor: color })}
                  className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                    containerData.backgroundColor === color
                      ? 'border-blue-500 shadow-md'
                      : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <input
              type="color"
              value={containerData.backgroundColor || '#ffffff'}
              onChange={(e) => safeUpdate({ backgroundColor: e.target.value })}
              className="w-full h-8 rounded border border-gray-300"
            />
          </div>

          {/* Auto-encaixe */}
          <div>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={containerData.autoSnap}
                onChange={(e) => safeUpdate({ autoSnap: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                Auto-encaixe de formas
              </span>
            </label>
            
            {containerData.autoSnap && (
              <div className="mt-2 ml-6">
                <label className="block text-xs text-gray-600 mb-1">
                  Sensibilidade ({containerData.snapThreshold}%)
                </label>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={containerData.snapThreshold}
                  onChange={(e) => safeUpdate({ snapThreshold: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Baixa (10%)</span>
                  <span>Alta (90%)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};