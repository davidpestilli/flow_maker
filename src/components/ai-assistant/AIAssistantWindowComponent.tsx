// ai-assistant/AIAssistantWindowComponent.tsx (versão OpenAI com Timer)
import React, { useState, useRef, useEffect } from 'react';
import { Zap, X, ChevronDown, ChevronRight, Copy, Send, Loader, Brain, Clock } from 'lucide-react';
import type { Node, Edge } from 'reactflow';

import { useRealTimeGeneration } from './hooks/useRealTimeGeneration';
import { civilTemplates } from './templates/civilTemplates';
import { criminalTemplates } from './templates/criminalTemplates';

interface AIAssistantWindowComponentProps {
  onCreateFlowchart: (nodes: Node[], edges: Edge[]) => void;
}

export const AIAssistantWindowComponent: React.FC<AIAssistantWindowComponentProps> = ({ 
  onCreateFlowchart 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [activeTemplateType, setActiveTemplateType] = useState<'civil' | 'criminal'>('civil');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  
  // ✅ NOVO: Estados para o timer
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ✅ Hook de geração em tempo real com OpenAI
  const {
    isGenerating,
    currentStep,
    progress,
    schema,
    error,
    generateFlowchart,
    cancelGeneration,
  } = useRealTimeGeneration({
    onNodeAdded: (node) => {
      console.log('✅ Nó adicionado:', node);
    },
    onEdgeAdded: (edge) => {
      console.log('✅ Conexão adicionada:', edge);
    },
    onProgress: (progress, message) => {
      console.log(`📊 Progresso: ${progress}% - ${message}`);
    },
    onComplete: (nodes, edges) => {
      console.log('🎉 Fluxograma completo gerado!');
      
      // ✅ Parar timer quando completar
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }
      
      onCreateFlowchart(nodes, edges);
      setPrompt('');
      setIsOpen(false);
      
      // Reset timer
      setStartTime(null);
      setElapsedTime(0);
    },
    onError: (errorMessage) => {
      console.error('❌ Erro na geração:', errorMessage);
      
      // ✅ Parar timer em caso de erro
      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }
      
      // ✅ Melhor tratamento de erro
      let userMessage = 'Erro na geração do fluxograma.';
      
      if (errorMessage.includes('API key')) {
        userMessage = 'Chave da API OpenAI inválida ou não configurada.';
      } else if (errorMessage.includes('quota')) {
        userMessage = 'Limite de uso da API OpenAI atingido.';
      } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
        userMessage = 'Erro de conexão. Verifique sua internet.';
      }
      
      alert(`❌ ${userMessage}\n\nDetalhes técnicos: ${errorMessage}`);
    },
  });

  // ✅ NOVO: Efeito para gerenciar o timer
  useEffect(() => {
    if (isGenerating && !startTime) {
      // Iniciar timer
      const now = Date.now();
      setStartTime(now);
      setElapsedTime(0);
      
      const interval = setInterval(() => {
        setElapsedTime(Date.now() - now);
      }, 100); // Atualizar a cada 100ms para mais precisão
      
      setTimerInterval(interval);
    } else if (!isGenerating && timerInterval) {
      // Parar timer
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
    
    // Cleanup no unmount
    return () => {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  }, [isGenerating, startTime]);

  // ✅ NOVO: Função para formatar tempo
  const formatTime = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const ms = Math.floor((milliseconds % 1000) / 100);
    return `${seconds}.${ms}s`;
  };

  // Auto-resize do textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [prompt]);

  const handleToggleCategory = (categoryKey: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryKey) 
        ? prev.filter(key => key !== categoryKey)
        : [...prev, categoryKey]
    );
  };

  const handlePromptClick = (promptText: string) => {
    setPrompt(promptText);
    setShowTemplates(false);
  };

  // ✅ Geração com OpenAI
  const handleCreateFlowchart = async () => {
    if (prompt.trim() && !isGenerating) {
      console.log('🚀 Iniciando geração com OpenAI - Direção:', direction);
      console.log('📝 Prompt:', prompt);
      
      await generateFlowchart(prompt, direction);
    }
  };

  const handleCancelGeneration = () => {
    cancelGeneration();
    
    // ✅ Parar timer ao cancelar
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
    setStartTime(null);
    setElapsedTime(0);
  };

  const currentTemplates = activeTemplateType === 'civil' ? civilTemplates : criminalTemplates;

  // ✅ Mensagens de progresso melhoradas
  const getStepMessage = () => {
    switch (currentStep) {
      case 'schema': return '🧠 Analisando com OpenAI GPT-4...';
      case 'flowchart': return '⚡ Gerando estrutura do fluxograma...';
      case 'rendering': return '🎨 Renderizando em tempo real...';
      case 'complete': return '🎉 Fluxograma criado com sucesso!';
      default: return '⏳ Preparando geração...';
    }
  };

  // ✅ Verificar se API Key está configurada
  const hasOpenAIKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY);

  return (
    <>
      {/* Ícone do Raio - Minimizado */}
      {!isOpen && (
        <div 
          className="fixed bottom-4 right-60 z-50 cursor-pointer group"
          onClick={() => setIsOpen(true)}
        >
          <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
            <Brain size={24} className="group-hover:animate-pulse" />
          </div>
          <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              🤖 Assistente IA (OpenAI)
            </div>
          </div>
        </div>
      )}

      {/* Janela Principal - Expandida */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-96 bg-white rounded-lg shadow-2xl border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-t-lg">
            <div className="flex items-center space-x-2">
              <Brain size={20} />
              <h3 className="font-semibold">Assistente IA</h3>
              {isGenerating && (
                <>
                  <Loader size={16} className="animate-spin" />
                  {/* ✅ NOVO: Mostrar timer no header */}
                  <div className="flex items-center space-x-1 text-xs bg-white/20 px-2 py-1 rounded">
                    <Clock size={12} />
                    <span>{formatTime(elapsedTime)}</span>
                  </div>
                </>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 transition-colors"
              disabled={isGenerating}
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 max-h-96 overflow-y-auto">
            {/* ✅ Verificação da API Key */}
            {!hasOpenAIKey && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-yellow-600">⚠️</span>
                  <span className="text-sm text-yellow-800">
                    Configure VITE_OPENAI_API_KEY no arquivo .env
                  </span>
                </div>
              </div>
            )}

            {/* Barra de Progresso (quando gerando) */}
            {isGenerating && (
              <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-green-800">
                    {getStepMessage()}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-green-600">{progress}%</span>
                    {/* ✅ NOVO: Timer detalhado na barra de progresso */}
                    <div className="flex items-center space-x-1 text-xs text-green-600">
                      <Clock size={10} />
                      <span>{formatTime(elapsedTime)}</span>
                    </div>
                  </div>
                </div>
                <div className="w-full bg-green-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                {schema && (
                  <div className="mt-2 text-xs text-green-700">
                    📋 {schema.title} ({schema.direction})
                  </div>
                )}
                <button
                  onClick={handleCancelGeneration}
                  className="mt-2 text-xs text-red-600 hover:text-red-800 transition-colors"
                >
                  🛑 Cancelar
                </button>
              </div>
            )}

            {/* ✅ Exibir erro se houver */}
            {error && !isGenerating && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-red-600">❌</span>
                  <span className="text-sm text-red-800">
                    Erro: {error}
                  </span>
                </div>
              </div>
            )}

            {/* Campo de Texto */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📝 Descreva o fluxograma desejado:
              </label>
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Processo de divórcio consensual com partilha de bens e guarda compartilhada..."
                className="w-full min-h-[80px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                rows={3}
                disabled={isGenerating}
              />
              <div className="mt-1 text-xs text-gray-500">
                💡 Seja específico sobre as etapas e decisões do processo
              </div>
            </div>

            {/* Templates Section */}
            {!isGenerating && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-700">📚 Templates Jurídicos</h4>
                  <button
                    onClick={() => setShowTemplates(!showTemplates)}
                    className="text-green-600 hover:text-green-800 transition-colors"
                  >
                    {showTemplates ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                </div>

                {showTemplates && (
                  <div className="space-y-3">
                    {/* Tabs Civil/Criminal */}
                    <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={() => setActiveTemplateType('civil')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          activeTemplateType === 'civil'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        ⚖️ Civil
                      </button>
                      <button
                        onClick={() => setActiveTemplateType('criminal')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          activeTemplateType === 'criminal'
                            ? 'bg-white text-red-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        🔒 Criminal
                      </button>
                    </div>

                    {/* Categories */}
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {Object.entries(currentTemplates).map(([categoryKey, category]) => (
                        <div key={categoryKey} className="border border-gray-200 rounded-lg">
                          <button
                            onClick={() => handleToggleCategory(categoryKey)}
                            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              <span>{category.icon}</span>
                              <span className="text-sm font-medium text-gray-700">{category.name}</span>
                            </div>
                            {expandedCategories.includes(categoryKey) ? 
                              <ChevronDown size={16} /> : <ChevronRight size={16} />
                            }
                          </button>

                          {expandedCategories.includes(categoryKey) && (
                            <div className="border-t border-gray-200 p-2 space-y-1">
                              {category.prompts.map((promptText, index) => (
                                <button
                                  key={index}
                                  onClick={() => handlePromptClick(promptText)}
                                  className="w-full text-left p-2 text-xs text-gray-600 hover:bg-green-50 hover:text-green-700 rounded transition-colors group"
                                >
                                  <div className="flex items-start justify-between">
                                    <span className="flex-1">{promptText}</span>
                                    <Copy size={12} className="opacity-0 group-hover:opacity-100 ml-2 mt-0.5" />
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Direction Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🧭 Orientação do Fluxograma:
              </label>
              <div className="flex space-x-2">
                <button
                  onClick={() => setDirection('horizontal')}
                  className={`flex-1 p-2 text-sm rounded-lg border transition-colors ${
                    direction === 'horizontal'
                      ? 'bg-green-50 border-green-500 text-green-700'
                      : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                  }`}
                  disabled={isGenerating}
                >
                  ↔️ Horizontal
                </button>
                <button
                  onClick={() => setDirection('vertical')}
                  className={`flex-1 p-2 text-sm rounded-lg border transition-colors ${
                    direction === 'vertical'
                      ? 'bg-green-50 border-green-500 text-green-700'
                      : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                  }`}
                  disabled={isGenerating}
                >
                  ↕️ Vertical
                </button>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {direction === 'horizontal' 
                  ? '📌 Fluxograma gerado da esquerda para direita'
                  : '📌 Fluxograma gerado de cima para baixo'
                }
              </div>
            </div>

            {/* Create Button */}
            <button
              onClick={handleCreateFlowchart}
              disabled={!prompt.trim() || isGenerating || !hasOpenAIKey}
              className={`w-full flex items-center justify-center space-x-2 p-3 rounded-lg font-medium transition-colors ${
                prompt.trim() && !isGenerating && hasOpenAIKey
                  ? 'bg-gradient-to-r from-green-500 to-blue-600 text-white hover:from-green-600 hover:to-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span>Gerando com OpenAI...</span>
                </>
              ) : (
                <>
                  <Brain size={16} />
                  <span>Criar com OpenAI GPT-4</span>
                </>
              )}
            </button>

            {/* ✅ Informações adicionais */}
            {!isGenerating && (
              <div className="mt-3 text-xs text-gray-500 text-center">
                <div className="flex items-center justify-center space-x-4">
                  <span>🚀 Powered by OpenAI</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};