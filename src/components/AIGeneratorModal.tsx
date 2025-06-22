import React, { useState, useEffect } from 'react';
import LegalExamplesManager from './LegalExamplesManager';
import type { GenerationOptions } from '../services/ai/types';
// ADICIONAR esta linha após os imports existentes
import EnhancedLoadingScreen from './EnhancedLoadingScreen';
import { AIFlowchartService } from '../services/aiService';

/*
🚨 CORREÇÕES DRÁSTICAS APLICADAS - LOOP INFINITO
==============================================
✅ REMOVIDO: função updateOption completamente
✅ SUBSTITUÍDO: radio buttons por select simples
✅ APLICADO: setOptions direto em todos os onChange
✅ COMENTADO: useEffect problemático com loadingData

MUDANÇAS:
- Direction: agora é select em vez de radio buttons
- Todas opções usam setOptions direto
- Sem funções intermediárias
- Sem useCallback problemático
*/

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerateFlowchart: (prompt: string, options: GenerationOptions) => void;
  isLoading: boolean;
  // ADICIONAR estas novas props:
  showCompletionScreen?: boolean;
  completionData?: any;
  onCloseCompletion?: () => void;
}

interface LoadingData {
  step: string;
  logs: string[];
  stats: any;
  currentEvent?: any;
}

const AIGeneratorModal: React.FC<AIGeneratorModalProps> = ({
  isOpen,
  onClose,
  onGenerateFlowchart,
  isLoading,
  showCompletionScreen = false,    // ADICIONAR
  completionData = null,           // ADICIONAR
  onCloseCompletion               // ADICIONAR
}) => {
  const [prompt, setPrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [options, setOptions] = useState<GenerationOptions>({
    includeDecisions: true,
    detectLoops: true,
    useThematicColors: true,
    addIcons: true,
    complexity: 'medium',
    style: 'professional',
    direction: 'vertical'  // ADICIONADO: direção padrão vertical
  });
  // ADICIONAR esta linha após os outros useState existentes
  const [loadingData, setLoadingData] = useState<LoadingData | null>(null);

  // ✅ MANTIDO - ESSENCIAL PARA FECHAR MODAL COM ESC
  // Fechar modal com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && !isLoading && !showCompletionScreen) {  // MODIFICAR
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, isLoading, onClose, showCompletionScreen]);

  // ✅ MANTIDO - ESSENCIAL PARA SCROLL DO BODY
  // Prevenir scroll do body quando modal aberto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen]);

const handleGenerate = () => {
  if (prompt.trim() && !isLoading) {
    // Configurar loading data e callback de progresso
    setLoadingData({ step: 'started', logs: [], stats: {} });
    
    // Configurar callback de progresso
    AIFlowchartService.setProgressCallback((event) => {
      setLoadingData(prev => {
        // Se prev for null, criar objeto inicial
        if (!prev) {
          return {
            step: 'started',
            logs: [`[${new Date().toLocaleTimeString()}] ${event.message}`],
            stats: event.data || {},
            currentEvent: event
          };
        }
        
        // Se prev existir, fazer merge
        return {
          ...prev,
          currentEvent: event,
          logs: [...prev.logs.slice(-10), `[${new Date().toLocaleTimeString()}] ${event.message}`],
          stats: { ...prev.stats, ...(event.data || {}) }
        };
      });
    });
    
    try {
      // CORREÇÃO 1 & 2: Validar e garantir que direction está definida + logs de debug
      console.log('📋 Options enviadas:', JSON.stringify(options, null, 2));
      console.log('📐 Direção selecionada:', options.direction);
      
      const validatedOptions = {
        ...options,
        direction: options.direction || 'vertical'
      };
      
      console.log('🔧 Opções validadas para geração:', validatedOptions);
      onGenerateFlowchart(prompt.trim(), validatedOptions);
    } catch (error) {
      console.error('Erro na geração:', error);
      // Cleanup imediato em caso de erro
      setLoadingData(null);
      AIFlowchartService.removeProgressCallback();
    }
  } else {
    if (!prompt.trim()) {
      console.log('Prompt vazio');
    }
    if (isLoading) {
      console.log('Já está carregando');
    }
  }
};

  // ❌ TEMPORARIAMENTE COMENTADO - POSSÍVEL CAUSA DO LOOP
  // Cleanup quando loading termina
  /*
  useEffect(() => {
    // Cleanup quando loading terminar
    if (!isLoading && loadingData) {
      const timer = setTimeout(() => {
        setLoadingData(null);
        AIFlowchartService.removeProgressCallback();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isLoading, loadingData]);
  */

// ============ CORRIGIDO: handleExampleClick para diferentes estruturas ============
const handleExampleClick = (example: any) => {
  console.log('📝 Exemplo selecionado - tipo:', typeof example, 'valor:', example);
  
  if (isLoading) {
    console.log('⚠️ Sistema está carregando, ignorando clique no exemplo');
    return;
  }
  
  let promptText = '';
  
  // ✅ CORRIGIDO: Verificar diferentes estruturas de exemplo
  if (typeof example === 'string') {
    // Se é string direta
    promptText = example;
    console.log('📝 Exemplo é string:', promptText);
  } else if (typeof example === 'object' && example !== null) {
    // Se é objeto, verificar possíveis propriedades
    promptText = example.prompt || example.text || example.description || example.content || '';
    console.log('📝 Exemplo é objeto, prompt extraído:', promptText);
  }
  
  if (promptText.trim()) {
    console.log('✅ Preenchendo campo com prompt:', promptText);
    setPrompt(promptText.trim());
  } else {
    console.log('⚠️ Nenhum texto válido encontrado no exemplo');
  }
};

  // ✅ CORRIGIDO: updateOption REMOVIDO COMPLETAMENTE - usar setOptions diretamente

  const getComplexityDescription = (complexity: GenerationOptions['complexity']) => {
    const descriptions = {
      simple: "Até 5 elementos - Ideal para processos básicos",
      medium: "5-15 elementos - Balanceado para maioria dos casos",
      complex: "15+ elementos - Para processos detalhados"
    };
    return descriptions[complexity] || '';
  };

  const getStyleDescription = (style: GenerationOptions['style']) => {
    const descriptions = {
      professional: "Cores neutras e layout corporativo",
      creative: "Cores vibrantes e elementos visuais",
      minimal: "Design limpo com foco na funcionalidade"
    };
    return descriptions[style] || '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden relative">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <span className="text-2xl">🤖</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">AI Flowchart Generator</h2>
                <p className="text-blue-100 text-sm">
                  Descreva seu processo jurídico e deixe a IA criar o fluxograma perfeito
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="text-white hover:text-blue-100 text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-all duration-200 disabled:opacity-50"
              title="Fechar (ESC)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          <div className="p-6 space-y-6">
            
            {/* Instructions */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center space-x-2">
                <span>💡</span>
                <span>Como funciona a magia jurídica:</span>
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
                <ul className="space-y-2">
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>Descreva detalhadamente</strong> seu processo jurídico</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>IA especializada</strong> em procedimentos legais</span>
                  </li>
                </ul>
                <ul className="space-y-2">
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>Fluxograma criado</strong> com terminologia técnica</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>Edite livremente</strong> o resultado gerado</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Input Area */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                🎯 Descreva seu processo jurídico:
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Ação de despejo por falta de pagamento iniciando com notificação premonitória ao inquilino, constituição em mora, ajuizamento da ação com pedido liminar, citação do réu, prazo para desocupação voluntária, contestação, audiência de conciliação, sentença e execução forçada com oficial de justiça..."
                className="w-full h-32 px-4 py-3 border-2 border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                disabled={isLoading}
                maxLength={3000}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">
                  {prompt.length}/3000 caracteres
                </span>
                <span className="text-xs text-blue-600 font-medium">
                  ⚖️ Quanto mais detalhes processuais, melhor o resultado
                </span>
              </div>
            </div>

            {/* Legal Examples Manager Component */}
            <LegalExamplesManager 
              onExampleClick={handleExampleClick}
              isLoading={isLoading}
            />

            {/* Advanced Options */}
            <div className="border-t pt-4">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                disabled={isLoading}
                className="flex items-center justify-between w-full text-left text-sm font-semibold text-gray-800 mb-3 hover:text-blue-600 transition-colors disabled:opacity-50"
              >
                <span className="flex items-center space-x-2">
                  <span>⚙️</span>
                  <span>Opções Avançadas de Geração</span>
                </span>
                <span className={`transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>
              
              {showAdvanced && (
                <div className="space-y-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
                  
                  {/* Generation Options */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-700">🎛️ Configurações de Geração</h4>
                      
                      {/* Checkboxes */}
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={options.includeDecisions}
                            onChange={(e) => setOptions(prev => ({ ...prev, includeDecisions: e.target.checked }))}
                            disabled={isLoading}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>Incluir nós de decisão (recomendado para processos)</span>
                        </label>
                        
                        <label className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={options.detectLoops}
                            onChange={(e) => setOptions(prev => ({ ...prev, detectLoops: e.target.checked }))}
                            disabled={isLoading}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>Detectar recursos e loops processuais</span>
                        </label>
                        
                        <label className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={options.useThematicColors}
                            onChange={(e) => setOptions(prev => ({ ...prev, useThematicColors: e.target.checked }))}
                            disabled={isLoading}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>Usar cores temáticas jurídicas</span>
                        </label>
                        
                        <label className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={options.addIcons}
                            onChange={(e) => setOptions(prev => ({ ...prev, addIcons: e.target.checked }))}
                            disabled={isLoading}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>Adicionar ícones jurídicos</span>
                        </label>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-700">🎨 Estilo e Layout</h4>
                      
                      {/* Complexity */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Complexidade do Processo:
                        </label>
                        <select
                          value={options.complexity}
                          onChange={(e) => setOptions(prev => ({ ...prev, complexity: e.target.value as GenerationOptions['complexity'] }))}
                          disabled={isLoading}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        >
                          <option value="simple">Simples</option>
                          <option value="medium">Médio</option>
                          <option value="complex">Complexo</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                          {getComplexityDescription(options.complexity)}
                        </p>
                      </div>
                      {/* ✅ VERSÃO SUPER SIMPLIFICADA: Direction Option */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-2">
                          📐 Direção do Layout:
                        </label>
                        <select
                          value={options.direction || 'vertical'}
                          onChange={(e) => {
                            const newDirection = e.target.value as 'vertical' | 'horizontal';
                            console.log('🔧 Mudando direção via select:', newDirection);
                            
                            setOptions(prev => {
                              if (prev.direction === newDirection) return prev;
                              return { ...prev, direction: newDirection };
                            });
                          }}
                          disabled={isLoading}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        >
                          <option value="vertical">⬇️ Vertical - Fluxo de cima para baixo</option>
                          <option value="horizontal">➡️ Horizontal - Fluxo da esquerda para direita</option>
                        </select>
                      </div>                      
                      {/* Style */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Estilo Visual:
                        </label>
                        <select
                          value={options.style}
                          onChange={(e) => setOptions(prev => ({ ...prev, style: e.target.value as GenerationOptions['style'] }))}
                          disabled={isLoading}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        >
                          <option value="professional">Profissional</option>
                          <option value="creative">Criativo</option>
                          <option value="minimal">Minimalista</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                          {getStyleDescription(options.style)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              <span className="font-medium">💡 Dica:</span> Use terminologia técnica para resultados mais precisos
            </div>
<button
  onClick={() => {
    handleGenerate();
  }}
              disabled={!prompt.trim() || isLoading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-sm shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Gerando...</span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>Gerar Fluxograma Jurídico</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Enhanced Loading Screen */}
<EnhancedLoadingScreen 
  isVisible={isLoading || showCompletionScreen}  // MODIFICAR esta linha
  loadingData={loadingData || undefined}  // ✅ Converter null para undefined
  onCancel={showCompletionScreen ? onCloseCompletion : onClose}  // MODIFICAR
  showCompletion={showCompletionScreen}          // ADICIONAR
  completionData={completionData}                // ADICIONAR
/>
      </div>
    </div>
  );
};

export default AIGeneratorModal;