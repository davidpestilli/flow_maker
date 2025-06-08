// components/SpacingSettings.tsx - Configurações de espaçamento para usuário

import React, { useState, useEffect } from 'react';
import { Settings, Zap, Triangle, Square, Circle } from 'lucide-react';

interface SpacingConfig {
  triangleBuffer: number;
  nodeSpacing: number;
  levelHeight: number;
  autoFix: boolean;
  preventOverlaps: boolean;
}

interface SpacingSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange: (config: SpacingConfig) => void;
  currentConfig?: SpacingConfig;
}

const DEFAULT_CONFIG: SpacingConfig = {
  triangleBuffer: 150,
  nodeSpacing: 100,
  levelHeight: 120,
  autoFix: true,
  preventOverlaps: true
};

const SpacingSettings: React.FC<SpacingSettingsProps> = ({
  isOpen,
  onClose,
  onSettingsChange,
  currentConfig = DEFAULT_CONFIG
}) => {
  const [config, setConfig] = useState<SpacingConfig>(currentConfig);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setConfig(currentConfig);
  }, [currentConfig]);

  const handleConfigChange = (key: keyof SpacingConfig, value: number | boolean) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onSettingsChange(newConfig);
  };

  const resetToDefaults = () => {
    setConfig(DEFAULT_CONFIG);
    onSettingsChange(DEFAULT_CONFIG);
  };

  const presets = {
    compact: {
      triangleBuffer: 120,
      nodeSpacing: 80,
      levelHeight: 100,
      autoFix: true,
      preventOverlaps: true
    },
    balanced: DEFAULT_CONFIG,
    spacious: {
      triangleBuffer: 200,
      nodeSpacing: 150,
      levelHeight: 150,
      autoFix: true,
      preventOverlaps: true
    }
  };

  const applyPreset = (presetName: keyof typeof presets) => {
    const preset = presets[presetName];
    setConfig(preset);
    onSettingsChange(preset);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Settings className="w-6 h-6" />
              <h2 className="text-xl font-bold">Configurações de Espaçamento</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors text-2xl font-bold"
            >
              ×
            </button>
          </div>
          <p className="text-blue-100 mt-2">
            Ajuste o espaçamento entre nós para evitar sobreposições
          </p>
        </div>

        <div className="p-6">
          {/* Presets Rápidos */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Zap className="w-5 h-5 mr-2 text-yellow-500" />
              Presets Rápidos
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => applyPreset('compact')}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all text-center"
              >
                <div className="font-semibold text-gray-800">Compacto</div>
                <div className="text-sm text-gray-600 mt-1">Layout menor</div>
              </button>
              <button
                onClick={() => applyPreset('balanced')}
                className="p-4 border-2 border-blue-400 bg-blue-50 rounded-lg hover:border-blue-600 transition-all text-center"
              >
                <div className="font-semibold text-blue-800">Balanceado</div>
                <div className="text-sm text-blue-600 mt-1">Recomendado</div>
              </button>
              <button
                onClick={() => applyPreset('spacious')}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-all text-center"
              >
                <div className="font-semibold text-gray-800">Espaçoso</div>
                <div className="text-sm text-gray-600 mt-1">Máximo espaço</div>
              </button>
            </div>
          </div>

          {/* Configurações Detalhadas */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-800">Configurações Detalhadas</h3>

            {/* Espaçamento de Triângulos */}
            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Triangle className="w-5 h-5 mr-2 text-yellow-600" />
                  <label className="font-medium text-gray-800">
                    Espaçamento de Triângulos (Decisões)
                  </label>
                </div>
                <span className="text-sm font-mono bg-yellow-200 px-2 py-1 rounded">
                  {config.triangleBuffer}px
                </span>
              </div>
              <input
                type="range"
                min="80"
                max="300"
                step="10"
                value={config.triangleBuffer}
                onChange={(e) => handleConfigChange('triangleBuffer', parseInt(e.target.value))}
                className="w-full h-2 bg-yellow-200 rounded-lg appearance-none cursor-pointer slider-yellow"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Mínimo (80px)</span>
                <span>Máximo (300px)</span>
              </div>
            </div>

            {/* Espaçamento Geral */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Square className="w-5 h-5 mr-2 text-blue-600" />
                  <label className="font-medium text-gray-800">
                    Espaçamento Geral entre Nós
                  </label>
                </div>
                <span className="text-sm font-mono bg-blue-200 px-2 py-1 rounded">
                  {config.nodeSpacing}px
                </span>
              </div>
              <input
                type="range"
                min="60"
                max="200"
                step="10"
                value={config.nodeSpacing}
                onChange={(e) => handleConfigChange('nodeSpacing', parseInt(e.target.value))}
                className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Compacto (60px)</span>
                <span>Espaçoso (200px)</span>
              </div>
            </div>

            {/* Altura entre Níveis */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Circle className="w-5 h-5 mr-2 text-green-600" />
                  <label className="font-medium text-gray-800">
                    Altura entre Níveis
                  </label>
                </div>
                <span className="text-sm font-mono bg-green-200 px-2 py-1 rounded">
                  {config.levelHeight}px
                </span>
              </div>
              <input
                type="range"
                min="80"
                max="200"
                step="10"
                value={config.levelHeight}
                onChange={(e) => handleConfigChange('levelHeight', parseInt(e.target.value))}
                className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Compacto (80px)</span>
                <span>Espaçoso (200px)</span>
              </div>
            </div>

            {/* Opções Automáticas */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-800 mb-3">Correções Automáticas</h4>
              
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.autoFix}
                    onChange={(e) => handleConfigChange('autoFix', e.target.checked)}
                    className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <div>
                    <div className="font-medium text-gray-800">Correção Automática</div>
                    <div className="text-sm text-gray-600">
                      Corrigir automaticamente sobreposições detectadas
                    </div>
                  </div>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.preventOverlaps}
                    onChange={(e) => handleConfigChange('preventOverlaps', e.target.checked)}
                    className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <div>
                    <div className="font-medium text-gray-800">Prevenção de Sobreposições</div>
                    <div className="text-sm text-gray-600">
                      Aplicar espaçamento durante a geração por IA
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Preview Visual */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-800">Preview do Espaçamento</h4>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  {showPreview ? 'Ocultar' : 'Mostrar'} Preview
                </button>
              </div>
              
              {showPreview && (
                <div className="relative bg-white border-2 border-dashed border-gray-300 rounded-lg h-64 overflow-hidden">
                  {/* Simulação visual do espaçamento */}
                  <div className="absolute inset-0 p-4">
                    {/* Nó inicial */}
                    <div 
                      className="absolute w-16 h-10 bg-green-500 rounded-full flex items-center justify-center text-white text-xs"
                      style={{ left: '50%', top: '10px', transform: 'translateX(-50%)' }}
                    >
                      Início
                    </div>
                    
                    {/* Processo */}
                    <div 
                      className="absolute w-16 h-10 bg-blue-500 rounded flex items-center justify-center text-white text-xs"
                      style={{ 
                        left: '50%', 
                        top: `${10 + config.levelHeight * 0.3}px`, 
                        transform: 'translateX(-50%)' 
                      }}
                    >
                      Processo
                    </div>
                    
                    {/* Triângulo (Decisão) */}
                    <div 
                      className="absolute w-0 h-0 border-l-8 border-r-8 border-b-16 border-transparent border-b-yellow-500"
                      style={{ 
                        left: '50%', 
                        top: `${10 + config.levelHeight * 0.6}px`, 
                        transform: 'translateX(-50%)' 
                      }}
                    >
                      <span className="absolute top-4 left-1/2 transform -translate-x-1/2 text-xs text-gray-700 whitespace-nowrap">
                        Decisão
                      </span>
                    </div>
                    
                    {/* Nós finais */}
                    <div 
                      className="absolute w-14 h-8 bg-blue-500 rounded flex items-center justify-center text-white text-xs"
                      style={{ 
                        left: `${50 - (config.nodeSpacing / 8)}%`, 
                        top: `${10 + config.levelHeight * 0.9}px`, 
                        transform: 'translateX(-50%)' 
                      }}
                    >
                      Sim
                    </div>
                    
                    <div 
                      className="absolute w-14 h-8 bg-red-500 rounded flex items-center justify-center text-white text-xs"
                      style={{ 
                        left: `${50 + (config.nodeSpacing / 8)}%`, 
                        top: `${10 + config.levelHeight * 0.9}px`, 
                        transform: 'translateX(-50%)' 
                      }}
                    >
                      Não
                    </div>
                    
                    {/* Indicadores de distância */}
                    <div className="absolute bottom-2 left-2 text-xs text-gray-500">
                      <div>🔺 Triângulos: {config.triangleBuffer}px</div>
                      <div>⬜ Nós: {config.nodeSpacing}px</div>
                      <div>📏 Níveis: {config.levelHeight}px</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <button
              onClick={resetToDefaults}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Restaurar Padrões
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Aplicar Configurações
              </button>
            </div>
          </div>

          {/* Dicas */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 mb-2">💡 Dicas de Uso</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>Triângulos</strong> sempre precisam de mais espaço por serem nós de decisão</li>
              <li>• <strong>Layouts compactos</strong> funcionam melhor para fluxos simples (até 8 nós)</li>
              <li>• <strong>Layouts espaçosos</strong> são ideais para fluxos complexos com muitas ramificações</li>
              <li>• A <strong>correção automática</strong> pode ser desabilitada se você prefere controle manual</li>
            </ul>
          </div>
        </div>
      </div>
      
      {/* CSS customizado para sliders */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .slider-yellow::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #f59e0b;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .slider-yellow::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #f59e0b;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        input[type="range"]::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        `
      }} />
    </div>
  );
};

export default SpacingSettings;