// BorderStyleSection.tsx - Seção de configurações de bordas
import React from 'react';
import type { ContainerData } from '../../types/containers';
import { colorPalette, borderStyles } from './ContainerStyleConstants';

interface BorderStyleSectionProps {
  containerData: ContainerData;
  safeUpdate: (updates: Partial<ContainerData>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const BorderStyleSection: React.FC<BorderStyleSectionProps> = ({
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
        <span className="font-medium text-gray-700">🔲 Bordas</span>
        <span className="text-gray-400">
          {isExpanded ? '−' : '+'}
        </span>
      </button>
      
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* Cor da Borda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor da Borda
            </label>
            <div className="grid grid-cols-8 gap-1 mb-3">
              {colorPalette.slice(4, 20).map((color) => (
                <button
                  key={color}
                  onClick={() => safeUpdate({ borderColor: color })}
                  className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                    containerData.borderColor === color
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
              value={containerData.borderColor || '#64748b'}
              onChange={(e) => safeUpdate({ borderColor: e.target.value })}
              className="w-full h-8 rounded border border-gray-300"
            />
          </div>

          {/* Largura da Borda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Largura da Borda ({containerData.borderWidth || 2}px)
            </label>
            <input
              type="range"
              min="0"
              max="8"
              value={containerData.borderWidth || 2}
              onChange={(e) => safeUpdate({ borderWidth: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0px</span>
              <span>8px</span>
            </div>
          </div>

          {/* Estilo da Borda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estilo da Borda
            </label>
            <div className="grid grid-cols-3 gap-2">
              {borderStyles.map((style) => (
                <button
                  key={style.value}
                  onClick={() => safeUpdate({ borderStyle: style.value as any })}
                  className={`p-3 text-center border-2 rounded-lg transition-colors ${
                    containerData.borderStyle === style.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-lg font-mono mb-1">{style.preview}</div>
                  <div className="text-xs">{style.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};