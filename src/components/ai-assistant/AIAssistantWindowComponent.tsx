// ai-assistant/AIAssistantWindowComponent.tsx (Orquestrador) - VERSÃO MODAL CENTRALIZADO
import React, { useState } from 'react';
import type { Node, Edge } from 'reactflow';

import { useRealTimeGeneration } from './hooks/useRealTimeGeneration';
import { useTimer } from './hooks/useTimer';
import { useTemplateState } from './hooks/useTemplateState';

import { AIAssistantIcon } from './components/AIAssistantIcon';
import { AIAssistantHeader } from './components/AIAssistantHeader';
import { ApiKeyWarning } from './components/ApiKeyWarning';
import { ProgressBar } from './components/ProgressBar';
import { ErrorAlert } from './components/ErrorAlert';
import { PromptInput } from './components/PromptInput';
import { TemplateSelector } from './components/TemplateSelector';
import { DirectionSelector } from './components/DirectionSelector';
import { CreateButton } from './components/CreateButton';

import type { AIAssistantWindowComponentProps } from './types/aiAssistantTypes';

export const AIAssistantWindowComponent: React.FC<AIAssistantWindowComponentProps> = ({ 
  onCreateFlowchart 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');

  const templateState = useTemplateState();
  const { elapsedTime, startTimer, stopTimer, resetTimer } = useTimer();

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
      
      stopTimer();
      onCreateFlowchart(nodes, edges);
      setPrompt('');
      setIsOpen(false);
      resetTimer();
    },
    onError: (errorMessage) => {
      console.error('❌ Erro na geração:', errorMessage);
      
      stopTimer();
      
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

  const handleCreateFlowchart = async () => {
    if (prompt.trim() && !isGenerating) {
      console.log('🚀 Iniciando geração com OpenAI - Direção:', direction);
      console.log('📝 Prompt:', prompt);
      
      startTimer();
      await generateFlowchart(prompt, direction);
    }
  };

  const handleCancelGeneration = () => {
    cancelGeneration();
    stopTimer();
    resetTimer();
  };

  const handlePromptClick = (promptText: string) => {
    setPrompt(promptText);
    templateState.setShowTemplates(false);
  };

  const handleCloseModal = () => {
    if (!isGenerating) {
      setIsOpen(false);
    }
  };

  const hasOpenAIKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY);

  return (
    <>
      {/* Ícone flutuante (mantém posição original) */}
      <AIAssistantIcon 
        isOpen={isOpen}
        onOpen={() => setIsOpen(true)}
      />

      {/* Modal centralizado (nova implementação) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Overlay de fundo escuro */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={handleCloseModal}
          />
          
          {/* Modal centralizado */}
          <div className="relative bg-white rounded-lg shadow-2xl border border-gray-200 w-[800px] max-w-[90vw] max-h-[90vh] flex flex-col">
            <AIAssistantHeader
              isGenerating={isGenerating}
              elapsedTime={elapsedTime}
              onClose={handleCloseModal}
            />

            <div className="p-6 flex-1 overflow-y-auto">
              <ApiKeyWarning hasOpenAIKey={hasOpenAIKey} />

              <ProgressBar
                isGenerating={isGenerating}
                progress={progress}
                currentStep={currentStep}
                elapsedTime={elapsedTime}
                schema={schema}
                onCancel={handleCancelGeneration}
              />

              <ErrorAlert error={error} isGenerating={isGenerating} />

              <PromptInput
                prompt={prompt}
                onPromptChange={setPrompt}
                isGenerating={isGenerating}
              />

              <TemplateSelector
                isGenerating={isGenerating}
                templateState={templateState}
                onPromptClick={handlePromptClick}
              />

              <DirectionSelector
                direction={direction}
                onDirectionChange={setDirection}
                isGenerating={isGenerating}
              />

              <CreateButton
                prompt={prompt}
                isGenerating={isGenerating}
                hasOpenAIKey={hasOpenAIKey}
                onCreateFlowchart={handleCreateFlowchart}
              />

              {!isGenerating && (
                <div className="mt-4 text-xs text-gray-500 text-center">
                  <div className="flex items-center justify-center space-x-4">
                    <span>🚀 Powered by OpenAI</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};