// hooks/useCanvasKeyboard.ts - Hook para gerenciar atalhos de teclado do canvas
import { useEffect, useCallback } from 'react';

export interface KeyboardHandlers {
  onUndo?: () => void;
  onRedo?: () => void;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
  onDelete?: () => void;
  onSelectAll?: () => void;
  onEscape?: () => void;
}

export const useCanvasKeyboard = (handlers: KeyboardHandlers, enabled: boolean = true) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Não processar se não estiver habilitado
    if (!enabled) return;

    const { ctrlKey, metaKey, shiftKey, key, code } = event;

    // Não processar se estiver digitando em um input (exceto para Delete/Backspace)
    const target = event.target as HTMLElement;
    const isInputElement = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true';
    
    // Para inputs, só permitir Delete/Backspace se não estiver editando
    if (isInputElement) {
      // Se for Delete/Backspace, verificar se é um TextBox readonly (não editando)
      if (key === 'Delete' || key === 'Backspace') {
        const isReadOnlyTextarea = target.tagName === 'TEXTAREA' && (target as HTMLTextAreaElement).readOnly;
        if (!isReadOnlyTextarea) {
          return; // Bloquear Delete/Backspace em inputs editáveis
        }
      } else {
        return; // Bloquear todos os outros atalhos em inputs
      }
    }

    const isCtrlOrCmd = ctrlKey || metaKey; // Suporte para Mac (Cmd) e Windows/Linux (Ctrl)

    // Undo - Ctrl+Z
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'z') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onUndo?.();
      return;
    }

    // Redo - Ctrl+Y ou Ctrl+Shift+Z
    if ((isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'y') || 
        (isCtrlOrCmd && shiftKey && key.toLowerCase() === 'z')) {
      event.preventDefault();
      event.stopPropagation();
      handlers.onRedo?.();
      return;
    }

    // Copy - Ctrl+C
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'c') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onCopy?.();
      return;
    }

    // Cut - Ctrl+X
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'x') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onCut?.();
      return;
    }

    // Paste - Ctrl+V
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'v') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onPaste?.();
      return;
    }

    // Select All - Ctrl+A
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'a') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onSelectAll?.();
      return;
    }

    // Delete - Delete ou Backspace
    if (key === 'Delete' || key === 'Backspace') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onDelete?.();
      return;
    }

    // Escape - ESC
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onEscape?.();
      return;
    }
  }, [handlers, enabled]);

  useEffect(() => {
    if (!enabled) return;

    // Adicionar listener
    document.addEventListener('keydown', handleKeyDown, true); // useCapture = true para prioridade

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [handleKeyDown, enabled]);

  // Função para obter informações sobre os atalhos disponíveis
  const getShortcuts = useCallback(() => {
    return [
      { key: 'Ctrl+Z', description: 'Desfazer última ação', handler: 'onUndo' },
      { key: 'Ctrl+Y / Ctrl+Shift+Z', description: 'Refazer ação', handler: 'onRedo' },
      { key: 'Ctrl+C', description: 'Copiar seleção', handler: 'onCopy' },
      { key: 'Ctrl+X', description: 'Recortar seleção', handler: 'onCut' },
      { key: 'Ctrl+V', description: 'Colar', handler: 'onPaste' },
      { key: 'Ctrl+A', description: 'Selecionar tudo', handler: 'onSelectAll' },
      { key: 'Delete / Backspace', description: 'Deletar seleção', handler: 'onDelete' },
      { key: 'Escape', description: 'Cancelar operação atual', handler: 'onEscape' }
    ];
  }, []);

  return {
    getShortcuts
  };
};