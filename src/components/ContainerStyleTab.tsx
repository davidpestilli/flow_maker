// ContainerStyleTab.tsx - Tab para edição de estilos de containers
import React, { useState } from 'react';
import type { ContainerData } from '../types/containers';

interface ContainerStyleTabProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

export const ContainerStyleTab: React.FC<ContainerStyleTabProps> = ({
  containerData,
  onUpdate
}) => {
  const [expandedSections, setExpandedSections] = useState({
    general: true,
    title: false,
    border: false,
    dimensions: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Cores predefinidas
  const colorPalette = [
    '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8',
    '#64748b', '#475569', '#334155', '#1e293b', '#0f172a', '#000000',
    '#fef2f2', '#fee2e2', '#fecaca', '#f87171', '#ef4444', '#dc2626',
    '#b91c1c', '#991b1b', '#7f1d1d', '#fef3c7', '#fde68a', '#fcd34d',
    '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f', '#ecfdf5',
    '#d1fae5', '#a7f3d0', '#6ee7b7', '#34d399', '#10b981', '#059669',
    '#047857', '#065f46', '#eff6ff', '#dbeafe', '#bfdbfe', '#93c5fd',
    '#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#f3e8ff',
    '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#7c3aed',
    '#6d28d9', '#5b21b6'
  ];

  // Opções de estilo de borda
  const borderStyles = [
    { value: 'solid', label: 'Sólida', preview: '━━━━━' },
    { value: 'dashed', label: 'Tracejada', preview: '┅┅┅┅┅' },
    { value: 'dotted', label: 'Pontilhada', preview: '․․․․․' }
  ];

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700 mb-4">
        🎨 Estilos do Container
      </div>

      {/* Seção Geral */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection('general')}
          className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg border-b border-gray-200 flex items-center justify-between"
        >
          <span className="font-medium text-gray-700">🎯 Configurações Gerais</span>
          <span className="text-gray-400">
            {expandedSections.general ? '−' : '+'}
          </span>
        </button>
        
        {expandedSections.general && (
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
                    onClick={() => onUpdate({ backgroundColor: color })}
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
                onChange={(e) => onUpdate({ backgroundColor: e.target.value })}
                className="w-full h-8 rounded border border-gray-300"
              />
            </div>

            {/* Auto-encaixe */}
            <div>
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={containerData.autoSnap}
                  onChange={(e) => onUpdate({ autoSnap: e.target.checked })}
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
                    onChange={(e) => onUpdate({ snapThreshold: parseInt(e.target.value) })}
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

      {/* Seção Título */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection('title')}
          className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg border-b border-gray-200 flex items-center justify-between"
        >
          <span className="font-medium text-gray-700">📝 Título</span>
          <span className="text-gray-400">
            {expandedSections.title ? '−' : '+'}
          </span>
        </button>
        
        {expandedSections.title && (
          <div className="p-4 space-y-4">
            {/* Texto do Título */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Texto do Título
              </label>
              <input
                type="text"
                value={containerData.title}
                onChange={(e) => onUpdate({ title: e.target.value })}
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
                  onChange={(e) => onUpdate({ titleEditable: e.target.checked })}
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
                    onClick={() => onUpdate({ titleBackgroundColor: color })}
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
                onChange={(e) => onUpdate({ titleBackgroundColor: e.target.value })}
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
                    onClick={() => onUpdate({ titleTextColor: color })}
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
                onChange={(e) => onUpdate({ titleTextColor: e.target.value })}
                className="w-full h-8 rounded border border-gray-300"
              />
            </div>
          </div>
        )}
      </div>

      {/* Seção Bordas */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection('border')}
          className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg border-b border-gray-200 flex items-center justify-between"
        >
          <span className="font-medium text-gray-700">🔲 Bordas</span>
          <span className="text-gray-400">
            {expandedSections.border ? '−' : '+'}
          </span>
        </button>
        
        {expandedSections.border && (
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
                    onClick={() => onUpdate({ borderColor: color })}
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
                onChange={(e) => onUpdate({ borderColor: e.target.value })}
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
                onChange={(e) => onUpdate({ borderWidth: parseInt(e.target.value) })}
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
                    onClick={() => onUpdate({ borderStyle: style.value as any })}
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

      {/* Seção Dimensões */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection('dimensions')}
          className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 rounded-t-lg border-b border-gray-200 flex items-center justify-between"
        >
          <span className="font-medium text-gray-700">📏 Dimensões</span>
          <span className="text-gray-400">
            {expandedSections.dimensions ? '−' : '+'}
          </span>
        </button>
        
        {expandedSections.dimensions && (
          <div className="p-4 space-y-4">
            {/* Largura Mínima */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Largura Mínima ({containerData.minWidth}px)
              </label>
              <input
                type="range"
                min="200"
                max="800"
                step="50"
                value={containerData.minWidth}
                onChange={(e) => onUpdate({ minWidth: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>200px</span>
                <span>800px</span>
              </div>
            </div>

            {/* Altura Mínima */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Altura Mínima ({containerData.minHeight}px)
              </label>
              <input
                type="range"
                min="150"
                max="600"
                step="50"
                value={containerData.minHeight}
                onChange={(e) => onUpdate({ minHeight: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>150px</span>
                <span>600px</span>
              </div>
            </div>

            {/* Preview das Dimensões */}
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-600 mb-2 font-medium">Preview das Dimensões:</div>
              <div className="text-xs text-gray-700">
                <div>• Largura: {containerData.minWidth}px</div>
                <div>• Altura: {containerData.minHeight}px</div>
                <div>• Proporção: {(containerData.minWidth / containerData.minHeight).toFixed(2)}:1</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Informações do Container */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">ℹ️ Informações</h4>
        <div className="text-xs text-blue-700 space-y-1">
          <div>• <strong>Tipo:</strong> {containerData.type}</div>
          <div>• <strong>Nós contidos:</strong> {containerData.containedNodes.length}</div>
          {containerData.lanes && (
            <div>• <strong>Lanes:</strong> {containerData.lanes.length}</div>
          )}
          {containerData.listItems && (
            <div>• <strong>Itens de lista:</strong> {containerData.listItems.length}</div>
          )}
        </div>
      </div>
    </div>
  );
};