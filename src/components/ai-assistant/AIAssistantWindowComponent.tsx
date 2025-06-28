// ai-assistant/AIAssistantWindowComponent.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Zap, X, ChevronDown, ChevronRight, Copy, Send, Loader } from 'lucide-react';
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
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Hook de geração em tempo real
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
      console.log('Nó adicionado:', node);
      // Aqui você pode adicionar animações de entrada dos nós
    },
    onEdgeAdded: (edge) => {
      console.log('Conexão adicionada:', edge);
      // Aqui você pode adicionar animações de entrada das conexões
    },
    onProgress: (progress, message) => {
      console.log(`Progresso: ${progress}% - ${message}`);
    },
    onComplete: (nodes, edges) => {
      onCreateFlowchart(nodes, edges);
      setPrompt('');
      setIsOpen(false);
    },
    onError: (errorMessage) => {
      console.error('Erro na geração:', errorMessage);
      alert(`Erro: ${errorMessage}`);
    },
  });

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

  // ✅ CORREÇÃO: Passar direction para generateFlowchart
  const handleCreateFlowchart = async () => {
    if (prompt.trim() && !isGenerating) {
      console.log('🚀 Gerando fluxograma com direção:', direction);
      await generateFlowchart(prompt, direction); // ✅ Passando direction aqui
    }
  };

  const handleCancelGeneration = () => {
    cancelGeneration();
  };

  const currentTemplates = activeTemplateType === 'civil' ? civilTemplates : criminalTemplates;

  const getStepMessage = () => {
    switch (currentStep) {
      case 'schema': return 'Analisando prompt e estruturando fluxo...';
      case 'flowchart': return 'Gerando nós e conexões...';
      case 'rendering': return 'Renderizando fluxograma em tempo real...';
      case 'complete': return 'Fluxograma criado com sucesso!';
      default: return 'Preparando geração...';
    }
  };

  return (
    <>
      {/* Ícone do Raio - Minimizado */}
      {!isOpen && (
        <div 
          className="fixed bottom-4 right-60 z-50 cursor-pointer group"
          onClick={() => setIsOpen(true)}
        >
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
            <Zap size={24} className="group-hover:animate-pulse" />
          </div>
          <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              Assistente IA
            </div>
          </div>
        </div>
      )}

      {/* Janela Principal - Expandida */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-96 bg-white rounded-lg shadow-2xl border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
            <div className="flex items-center space-x-2">
              <Zap size={20} />
              <h3 className="font-semibold">Assistente IA</h3>
              {isGenerating && (
                <Loader size={16} className="animate-spin" />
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
            {/* Barra de Progresso (quando gerando) */}
            {isGenerating && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-800">
                    {getStepMessage()}
                  </span>
                  <span className="text-xs text-blue-600">{progress}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                {schema && (
                  <div className="mt-2 text-xs text-blue-700">
                    Esquema: {schema.title} ({schema.direction})
                  </div>
                )}
                <button
                  onClick={handleCancelGeneration}
                  className="mt-2 text-xs text-red-600 hover:text-red-800"
                >
                  Cancelar
                </button>
              </div>
            )}

            {/* Campo de Texto */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descreva o fluxograma desejado:
              </label>
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Processo de divórcio consensual com partilha de bens..."
                className="w-full min-h-[80px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                disabled={isGenerating}
              />
            </div>

            {/* Templates Section */}
            {!isGenerating && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-700">Templates Jurídicos</h4>
                  <button
                    onClick={() => setShowTemplates(!showTemplates)}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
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
                                  className="w-full text-left p-2 text-xs text-gray-600 hover:bg-blue-50 hover:text-blue-700 rounded transition-colors group"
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
                Orientação do Fluxograma:
              </label>
              <div className="flex space-x-2">
                <button
                  onClick={() => setDirection('horizontal')}
                  className={`flex-1 p-2 text-sm rounded-lg border transition-colors ${
                    direction === 'horizontal'
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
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
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                  }`}
                  disabled={isGenerating}
                >
                  ↕️ Vertical
                </button>
              </div>
              {/* ✅ ADICIONADO: Feedback visual da direção selecionada */}
              <div className="mt-2 text-xs text-gray-500">
                {direction === 'horizontal' 
                  ? '📌 Fluxograma será gerado da esquerda para direita'
                  : '📌 Fluxograma será gerado de cima para baixo'
                }
              </div>
            </div>

            {/* Create Button */}
            <button
              onClick={handleCreateFlowchart}
              disabled={!prompt.trim() || isGenerating}
              className={`w-full flex items-center justify-center space-x-2 p-3 rounded-lg font-medium transition-colors ${
                prompt.trim() && !isGenerating
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span>Gerando...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>Criar Fluxograma com IA</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
};