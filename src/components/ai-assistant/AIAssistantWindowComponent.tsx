// ai-assistant/AIAssistantWindowComponent.tsx (Orquestrador) - VERSÃO MODAL CENTRALIZADO
import React, { useState } from 'react';

import { useRealTimeGeneration } from './hooks/useRealTimeGeneration';
import { useTimer } from './hooks/useTimer';
import { useTemplateState } from './hooks/useTemplateState';
import { hasDeepSeekApiKey } from '../../config/deepseekConfig';
import { mermaidToFlow, MermaidParseError } from './utils/mermaidFlowLayout';

import { AIAssistantIcon } from './components/AIAssistantIcon';
import { AIAssistantHeader } from './components/AIAssistantHeader';
import { ApiKeyWarning } from './components/ApiKeyWarning';
import { ProgressBar } from './components/ProgressBar';
import { ErrorAlert } from './components/ErrorAlert';
import { PromptInput } from './components/PromptInput';
import { TemplateSelector } from './components/TemplateSelector';
import { DirectionSelector } from './components/DirectionSelector';
import { CreateButton } from './components/CreateButton';
import { ModalTabSelector, type AssistantTab } from './components/ModalTabSelector';
import { MermaidGeneratorTab } from './components/MermaidGeneratorTab';
import { MermaidInput } from './components/MermaidInput';
import { useMermaidGeneration } from './hooks/useMermaidGeneration';

import type { AIAssistantWindowComponentProps } from './types/aiAssistantTypes';

export const AIAssistantWindowComponent: React.FC<AIAssistantWindowComponentProps> = ({ 
  onCreateFlowchart 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AssistantTab>('text');
  const [prompt, setPrompt] = useState('');
  const [mermaidSource, setMermaidSource] = useState('');
  const [mermaidError, setMermaidError] = useState<string | null>(null);
  const [isImportingMermaid, setIsImportingMermaid] = useState(false);
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');

  const templateState = useTemplateState();
  const { elapsedTime, startTimer, stopTimer, resetTimer } = useTimer();
  const mermaidGen = useMermaidGeneration();

  const isMermaidGenBusy = mermaidGen.isLoading;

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
      
      if (errorMessage.includes('API key') || errorMessage.includes('DEEPSEEK')) {
        userMessage = 'Chave da API DeepSeek inválida ou não configurada.';
      } else if (errorMessage.includes('quota')) {
        userMessage = 'Limite de uso da API DeepSeek atingido.';
      } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
        userMessage = 'Erro de conexão. Verifique sua internet.';
      }
      
      alert(`❌ ${userMessage}\n\nDetalhes técnicos: ${errorMessage}`);
    },
  });

  const handleCreateFlowchart = async () => {
    if (prompt.trim() && !isGenerating) {
      console.log('🚀 Iniciando geração com DeepSeek - Direção:', direction);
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
    if (!isGenerating && !isMermaidGenBusy) {
      setIsOpen(false);
    }
  };

  const handleImportMermaid = () => {
    if (!mermaidSource.trim() || isImportingMermaid) return;

    setMermaidError(null);
    setIsImportingMermaid(true);

    try {
      const { nodes, edges } = mermaidToFlow(mermaidSource);
      onCreateFlowchart(nodes, edges);
      setMermaidSource('');
      setIsOpen(false);
    } catch (err) {
      const message =
        err instanceof MermaidParseError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Erro ao processar o código Mermaid.';
      setMermaidError(message);
    } finally {
      setIsImportingMermaid(false);
    }
  };

  const hasDeepSeekKey = hasDeepSeekApiKey();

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
              isGenerating={isGenerating || isMermaidGenBusy}
              elapsedTime={elapsedTime}
              onClose={handleCloseModal}
            />

            <div className="p-6 flex-1 overflow-y-auto">
              <ModalTabSelector
                activeTab={activeTab}
                onTabChange={setActiveTab}
                disabled={isGenerating || isImportingMermaid || isMermaidGenBusy}
              />

              {activeTab === 'text' ? (
                <>
                  <ApiKeyWarning hasDeepSeekKey={hasDeepSeekKey} />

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
                    hasDeepSeekKey={hasDeepSeekKey}
                    onCreateFlowchart={handleCreateFlowchart}
                  />

                  {!isGenerating && (
                    <div className="mt-4 text-xs text-gray-500 text-center">
                      <div className="flex items-center justify-center space-x-4">
                        <span>🚀 Powered by DeepSeek</span>
                      </div>
                    </div>
                  )}
                </>
              ) : activeTab === 'mermaid-gen' ? (
                <>
                  <ApiKeyWarning hasDeepSeekKey={hasDeepSeekKey} />
                  <MermaidGeneratorTab
                    hasDeepSeekKey={hasDeepSeekKey}
                    phase={mermaidGen.phase}
                    descriptionInput={mermaidGen.descriptionInput}
                    onDescriptionChange={mermaidGen.setDescriptionInput}
                    refinedText={mermaidGen.refinedText}
                    revisionFeedback={mermaidGen.revisionFeedback}
                    onRevisionFeedbackChange={mermaidGen.setRevisionFeedback}
                    mermaidCode={mermaidGen.mermaidCode}
                    isLoading={mermaidGen.isLoading}
                    error={mermaidGen.error}
                    copied={mermaidGen.copied}
                    onRefine={mermaidGen.handleRefine}
                    onConfirmText={mermaidGen.handleConfirmText}
                    onRejectText={mermaidGen.handleRejectText}
                    onRevise={mermaidGen.handleRevise}
                    onCopyMermaid={mermaidGen.handleCopyMermaid}
                    onReset={mermaidGen.reset}
                    onBackToConfirm={mermaidGen.handleBackToConfirm}
                    onGoToMermaidTab={() => setActiveTab('mermaid')}
                  />
                </>
              ) : (
                <MermaidInput
                  source={mermaidSource}
                  onSourceChange={(value) => {
                    setMermaidSource(value);
                    if (mermaidError) setMermaidError(null);
                  }}
                  onImport={handleImportMermaid}
                  isImporting={isImportingMermaid}
                  error={mermaidError}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};