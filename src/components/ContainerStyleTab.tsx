// ContainerStyleTab.tsx - Tab para edição de estilos de containers
import React, { useState } from 'react';
import type { ContainerData } from '../types/containers';
import { useContainerDataUpdate } from '../hooks/useContainerDataUpdate';

interface ContainerStyleTabProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

export const ContainerStyleTab: React.FC<ContainerStyleTabProps> = ({
  containerData,
  onUpdate
}) => {

  const safeUpdate = useContainerDataUpdate(containerData, onUpdate);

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

{/* Seção Dimensões - VERSÃO CORRIGIDA */}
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
    <div className="p-4 space-y-6">
      
      {/* ===== LARGURA ===== */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Largura ({containerData.minWidth || 300}px)
        </label>
        
        {/* Controles híbridos: Slider + Input */}
        <div className="space-y-2">
          {/* Slider para valores comuns (mais fácil de usar) */}
          <div>
            <input
              type="range"
              min="200"
              max="2000"
              step="50"
              value={Math.min(containerData.minWidth || 300, 2000)}
              onChange={(e) => safeUpdate({ minWidth: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>200px</span>
              <span>2000px</span>
            </div>
          </div>
          
          {/* Input numérico para valores precisos/grandes */}
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min="200"
              max="10000"
              step="50"
              value={containerData.minWidth || 300}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 300;
                if (value >= 200) {
                  safeUpdate({ minWidth: value }); {/* CORRIGIDO */}
                }
              }}
              className="w-24 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-500">px</span>
            
            {/* Botões de incremento rápido */}
            <div className="flex space-x-1">
              <button
                onClick={() => safeUpdate({ minWidth: (containerData.minWidth || 300) + 100 })} 
                className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                title="Aumentar 100px"
              >
                +100
              </button>
              <button
                onClick={() => safeUpdate({ minWidth: (containerData.minWidth || 300) + 500 })}
                className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200"
                title="Aumentar 500px"
              >
                +500
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== ALTURA ===== */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Altura ({containerData.minHeight || 200}px)
        </label>
        
        {/* Controles híbridos: Slider + Input */}
        <div className="space-y-2">
          {/* Slider para valores comuns */}
          <div>
            <input
              type="range"
              min="150"
              max="1500"
              step="50"
              value={Math.min(containerData.minHeight || 200, 1500)}
              onChange={(e) => safeUpdate({ minHeight: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>150px</span>
              <span>1500px</span>
            </div>
          </div>
          
          {/* Input numérico para valores precisos/grandes */}
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min="150"
              max="8000"
              step="50"
              value={containerData.minHeight || 200}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 200;
                if (value >= 150) {
                  safeUpdate({ minHeight: value }); {/* CORRIGIDO */}
                }
              }}
              className="w-24 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-500">px</span>
            
            {/* Botões de incremento rápido */}
            <div className="flex space-x-1">
              <button
                onClick={() => safeUpdate({ minHeight: (containerData.minHeight || 200) + 100 })}
                className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                title="Aumentar 100px"
              >
                +100
              </button>
              <button
                onClick={() => safeUpdate({ minHeight: (containerData.minHeight || 200) + 500 })}
                className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200"
                title="Aumentar 500px"
              >
                +500
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== PRESETS RÁPIDOS ===== */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          📐 Tamanhos Predefinidos
        </label>
        
        <div className="grid grid-cols-2 gap-2">
          {/* Presets comuns */}
          {[
            { label: 'Pequeno', width: 400, height: 300 },
            { label: 'Médio', width: 800, height: 600 },
            { label: 'Grande', width: 1200, height: 800 },
            { label: 'Extra Grande', width: 1600, height: 1000 },
            { label: 'Paisagem', width: 1400, height: 700 },
            { label: 'Retrato', width: 700, height: 1400 }
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => safeUpdate({ minWidth: preset.width, minHeight: preset.height })}
              className="px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              title={`${preset.width}×${preset.height}px`}
            >
              {preset.label}
              <br />
              <span className="text-xs text-gray-500">
                {preset.width}×{preset.height}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ===== PROPORÇÃO E INFORMAÇÕES ===== */}
      <div className="bg-gray-50 rounded-lg p-3">
        <div className="text-xs text-gray-600 mb-2 font-medium">
          📊 Informações das Dimensões:
        </div>
        <div className="text-xs text-gray-700 space-y-1">
          <div>• <strong>Largura:</strong> {containerData.minWidth || 300}px</div>
          <div>• <strong>Altura:</strong> {containerData.minHeight || 200}px</div>
          <div>• <strong>Proporção:</strong> {((containerData.minWidth || 300) / (containerData.minHeight || 200)).toFixed(2)}:1</div>
          <div>• <strong>Área:</strong> {((containerData.minWidth || 300) * (containerData.minHeight || 200) / 10000).toFixed(1)} mil px²</div>
        </div>
        
        {/* Indicador visual de tamanho */}
        <div className="mt-3">
          <div className="text-xs text-gray-600 mb-1">Preview da proporção:</div>
          <div 
            className="border border-gray-300 bg-white"
            style={{
              width: `${Math.min((containerData.minWidth || 300) / 10, 100)}px`,
              height: `${Math.min((containerData.minHeight || 200) / 10, 60)}px`,
              minWidth: '20px',
              minHeight: '12px'
            }}
          />
        </div>
      </div>

      {/* ===== DICAS DE USO ===== */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="text-xs font-medium text-blue-800 mb-2">💡 Dicas para Dimensões</div>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Use o <strong>slider</strong> para ajustes rápidos até 2000×1500px</li>
          <li>• Use o <strong>campo numérico</strong> para tamanhos maiores ou precisos</li>
          <li>• Botões <strong>+100/+500</strong> para incrementos rápidos</li>
          <li>• <strong>Presets</strong> oferecem tamanhos comuns otimizados</li>
          <li>• Containers muito grandes podem impactar a performance</li>
        </ul>
      </div>

      {/* DEBUG TEMPORÁRIO - REMOVER DEPOIS */}
      <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-xs">
        <strong>🐛 Debug:</strong> Lanes: {containerData.lanes?.length || 0} | 
        Dimensões: {containerData.minWidth}×{containerData.minHeight}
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