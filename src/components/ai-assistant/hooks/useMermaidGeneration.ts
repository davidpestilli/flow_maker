import { useState, useCallback } from 'react';
import { MermaidPromptService } from '../services/mermaidPromptService';

export type MermaidGenPhase =
  | 'describe'
  | 'confirm-text'
  | 'revise'
  | 'generating-mermaid'
  | 'review-mermaid';

export const useMermaidGeneration = () => {
  const [phase, setPhase] = useState<MermaidGenPhase>('describe');
  const [descriptionInput, setDescriptionInput] = useState('');
  const [originalInput, setOriginalInput] = useState('');
  const [refinedText, setRefinedText] = useState('');
  const [revisionFeedback, setRevisionFeedback] = useState('');
  const [mermaidCode, setMermaidCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const reset = useCallback(() => {
    setPhase('describe');
    setDescriptionInput('');
    setOriginalInput('');
    setRefinedText('');
    setRevisionFeedback('');
    setMermaidCode('');
    setIsLoading(false);
    setError(null);
    setCopied(false);
  }, []);

  const handleRefine = useCallback(async () => {
    if (!descriptionInput.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await MermaidPromptService.refineFlowDescription(descriptionInput);
      setOriginalInput(descriptionInput.trim());
      setRefinedText(result);
      setPhase('confirm-text');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao estruturar o fluxo.');
    } finally {
      setIsLoading(false);
    }
  }, [descriptionInput, isLoading]);

  const handleConfirmText = useCallback(async () => {
    if (!refinedText.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setPhase('generating-mermaid');

    try {
      const code = await MermaidPromptService.generateMermaidCode(refinedText);
      setMermaidCode(code);
      setPhase('review-mermaid');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar Mermaid.');
      setPhase('confirm-text');
    } finally {
      setIsLoading(false);
    }
  }, [refinedText, isLoading]);

  const handleRejectText = useCallback(() => {
    setRevisionFeedback('');
    setPhase('revise');
  }, []);

  const handleRevise = useCallback(async () => {
    if (!revisionFeedback.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await MermaidPromptService.reviseFlowDescription(
        refinedText,
        revisionFeedback,
        originalInput
      );
      setRefinedText(result);
      setRevisionFeedback('');
      setPhase('confirm-text');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao revisar descrição.');
    } finally {
      setIsLoading(false);
    }
  }, [refinedText, revisionFeedback, originalInput, isLoading]);

  const handleCopyMermaid = useCallback(async () => {
    if (!mermaidCode) return;

    try {
      await navigator.clipboard.writeText(mermaidCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Não foi possível copiar. Selecione o texto manualmente.');
    }
  }, [mermaidCode]);

  const handleBackToConfirm = useCallback(() => {
    setPhase('confirm-text');
  }, []);

  return {
    phase,
    descriptionInput,
    setDescriptionInput,
    refinedText,
    revisionFeedback,
    setRevisionFeedback,
    mermaidCode,
    isLoading,
    error,
    copied,
    reset,
    handleRefine,
    handleConfirmText,
    handleRejectText,
    handleRevise,
    handleCopyMermaid,
    handleBackToConfirm,
  };
};
