// TitleStyleSection.tsx - Seção de configurações de título
import React from 'react';
import type { ContainerData } from '../../types/containers';
import { colorPalette } from './ContainerStyleConstants';

interface TitleStyleSectionProps {
  containerData: ContainerData;
  safeUpdate: (updates: Partial<ContainerData>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const TitleStyleSection: React.FC<TitleStyleSectionProps> = ({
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
        <span className="font-medium text-gray-700">📝 Título</span>
        <span className="text-gray-400">
          {isExpanded ? '−' : '+'}
        </span>
      </button>
      
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* Texto do Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Texto do Título
            </label>
            <input
              type="text"
              value={containerData.title}
              onChange={(e) => safeUpdate({ title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Digite o título..."
            />
          </div>

          {/* Edição Inline */}
          <div>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={containerData.titleEditable}
                onChange={(e) => safeUpdate({ titleEditable: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                Permitir edição inline (double-click)
              </span>
            </label>
          </div>

          {/* Cor de Fundo do Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor de Fundo do Título
            </label>
            <div className="grid grid-cols-8 gap-1 mb-3">
              {colorPalette.slice(0, 16).map((color) => (
                <button
                  key={color}
                  onClick={() => safeUpdate({ titleBackgroundColor: color })}
                  className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                    containerData.titleBackgroundColor === color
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
              value={containerData.titleBackgroundColor || '#e2e8f0'}
              onChange={(e) => safeUpdate({ titleBackgroundColor: e.target.value })}
              className="w-full h-8 rounded border border-gray-300"
            />
          </div>

          {/* Cor do Texto do Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor do Texto do Título
            </label>
            <div className="grid grid-cols-8 gap-1 mb-3">
              {colorPalette.slice(5, 15).map((color) => (
                <button
                  key={color}
                  onClick={() => safeUpdate({ titleTextColor: color })}
                  className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                    containerData.titleTextColor === color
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
              value={containerData.titleTextColor || '#1e293b'}
              onChange={(e) => safeUpdate({ titleTextColor: e.target.value })}
              className="w-full h-8 rounded border border-gray-300"
            />
          </div>
        </div>
      )}
    </div>
  );
};