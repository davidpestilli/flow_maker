import React, { useRef } from 'react';
import {
  Loader,
  Sparkles,
  CheckCircle,
  XCircle,
  Copy,
  Check,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { useTextareaResize } from '../hooks/useTextareaResize';
import type { MermaidGenPhase } from '../hooks/useMermaidGeneration';

interface MermaidGeneratorTabProps {
  hasDeepSeekKey: boolean;
  phase: MermaidGenPhase;
  descriptionInput: string;
  onDescriptionChange: (value: string) => void;
  refinedText: string;
  revisionFeedback: string;
  onRevisionFeedbackChange: (value: string) => void;
  mermaidCode: string;
  isLoading: boolean;
  error: string | null;
  copied: boolean;
  onRefine: () => void;
  onConfirmText: () => void;
  onRejectText: () => void;
  onRevise: () => void;
  onCopyMermaid: () => void;
  onReset: () => void;
  onBackToConfirm: () => void;
  onGoToMermaidTab: () => void;
}

const PHASE_STEPS: { id: MermaidGenPhase; label: string }[] = [
  { id: 'describe', label: '1. Descrever' },
  { id: 'confirm-text', label: '2. Confirmar texto' },
  { id: 'review-mermaid', label: '3. Copiar Mermaid' },
];

function phaseIndex(phase: MermaidGenPhase): number {
  if (phase === 'describe') return 0;
  if (phase === 'confirm-text' || phase === 'revise' || phase === 'generating-mermaid') return 1;
  return 2;
}

export const MermaidGeneratorTab: React.FC<MermaidGeneratorTabProps> = ({
  hasDeepSeekKey,
  phase,
  descriptionInput,
  onDescriptionChange,
  refinedText,
  revisionFeedback,
  onRevisionFeedbackChange,
  mermaidCode,
  isLoading,
  error,
  copied,
  onRefine,
  onConfirmText,
  onRejectText,
  onRevise,
  onCopyMermaid,
  onReset,
  onBackToConfirm,
  onGoToMermaidTab,
}) => {
  const descRef = useRef<HTMLTextAreaElement>(null!);
  const feedbackRef = useRef<HTMLTextAreaElement>(null!);
  useTextareaResize(descRef, descriptionInput);
  useTextareaResize(feedbackRef, revisionFeedback);

  const currentStep = phaseIndex(phase);

  return (
    <div className="space-y-4">
      {/* Indicador de etapas */}
      <div className="flex items-center gap-1 text-xs">
        {PHASE_STEPS.map((step, i) => (
          <React.Fragment key={step.id}>
            <span
              className={`px-2 py-1 rounded-full ${
                i <= currentStep
                  ? 'bg-indigo-100 text-indigo-700 font-medium'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {step.label}
            </span>
            {i < PHASE_STEPS.length - 1 && (
              <ArrowRight size={12} className="text-gray-300 shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Fase 1: descrever */}
      {phase === 'describe' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descreva o fluxo desejado
          </label>
          <textarea
            ref={descRef}
            value={descriptionInput}
            onChange={(e) => onDescriptionChange(e.target.value)}
            disabled={isLoading || !hasDeepSeekKey}
            placeholder="Ex: Fluxo de seleção de partes do polo passivo sem lembrete, com validação de CPF, elegibilidade..."
            className="w-full min-h-[120px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
            rows={4}
          />
          <p className="mt-1 text-xs text-gray-500">
            O DeepSeek irá organizar sua descrição antes de gerar o Mermaid.
          </p>
          <button
            type="button"
            onClick={onRefine}
            disabled={!descriptionInput.trim() || isLoading || !hasDeepSeekKey}
            className={`mt-3 w-full flex items-center justify-center gap-2 p-3 rounded-lg font-medium transition-colors ${
              descriptionInput.trim() && !isLoading && hasDeepSeekKey
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <>
                <Loader size={16} className="animate-spin" />
                <span>Estruturando fluxo...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Estruturar fluxo</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Fase 2a: confirmar texto */}
      {(phase === 'confirm-text' || phase === 'generating-mermaid') && refinedText && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Texto estruturado — confira antes de gerar o Mermaid
            </label>
            <button
              type="button"
              onClick={onReset}
              disabled={isLoading}
              className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              <RotateCcw size={12} />
              Recomeçar
            </button>
          </div>
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 whitespace-pre-wrap max-h-64 overflow-y-auto">
            {refinedText}
          </div>
          <p className="text-sm text-gray-600">
            Este texto descreve corretamente o fluxo que você precisa?
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onConfirmText}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
            >
              {phase === 'generating-mermaid' ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span>Gerando Mermaid...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={16} />
                  <span>Sim, gerar Mermaid</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onRejectText}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <XCircle size={16} />
              <span>Não, preciso ajustar</span>
            </button>
          </div>
        </div>
      )}

      {/* Fase 2b: revisar com feedback */}
      {phase === 'revise' && (
        <div className="space-y-3">
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 whitespace-pre-wrap max-h-40 overflow-y-auto">
            {refinedText}
          </div>
          <label className="block text-sm font-medium text-gray-700">
            O que precisa ser modificado?
          </label>
          <textarea
            ref={feedbackRef}
            value={revisionFeedback}
            onChange={(e) => onRevisionFeedbackChange(e.target.value)}
            disabled={isLoading}
            placeholder="Ex: Falta o passo de consulta ao banco de dados; o loop deve voltar para a validação de CPF, não para a seleção..."
            className="w-full min-h-[80px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onRevise}
              disabled={!revisionFeedback.trim() || isLoading}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg font-medium ${
                revisionFeedback.trim() && !isLoading
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span>Atualizando...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Atualizar descrição</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onBackToConfirm}
              disabled={isLoading}
              className="px-4 py-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
            >
              Voltar
            </button>
          </div>
        </div>
      )}

      {/* Fase 3: código Mermaid gerado */}
      {phase === 'review-mermaid' && mermaidCode && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Código Mermaid gerado
            </label>
            <button
              type="button"
              onClick={onReset}
              className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              <RotateCcw size={12} />
              Novo fluxo
            </button>
          </div>
          <textarea
            readOnly
            value={mermaidCode}
            rows={14}
            className="w-full p-3 border border-gray-300 rounded-lg font-mono text-sm bg-gray-50 resize-y"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCopyMermaid}
              className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {copied ? (
                <>
                  <Check size={16} />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy size={16} />
                  <span>Copiar código</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onGoToMermaidTab}
              className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg font-medium border border-indigo-300 text-indigo-700 hover:bg-indigo-50"
            >
              <ArrowRight size={16} />
              <span>Ir para aba Mermaid</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center">
            Cole o código copiado na aba <strong>Mermaid</strong> e clique em &quot;Importar para o canvas&quot;.
          </p>
        </div>
      )}
    </div>
  );
};
