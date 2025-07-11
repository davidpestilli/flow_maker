// DimensionsSection.tsx - Seção de configurações de dimensões
import React from 'react';
import type { ContainerData } from '../../types/containers';
import { dimensionPresets } from './ContainerStyleConstants';

interface DimensionsSectionProps {
  containerData: ContainerData;
  safeUpdate: (updates: Partial<ContainerData>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export const DimensionsSection: React.FC<DimensionsSectionProps> = ({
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
        <span className="font-medium text-gray-700">📏 Dimensões</span>
        <span className="text-gray-400">
          {isExpanded ? '−' : '+'}
        </span>
      </button>
      
      {isExpanded && (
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
                      safeUpdate({ minWidth: value });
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
                      safeUpdate({ minHeight: value });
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
              {dimensionPresets.map((preset) => (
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
        );
      };