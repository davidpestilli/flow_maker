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
  // Novos handlers para clipboard entre abas
  onClipboardCopy?: () => void;
  onClipboardPaste?: () => void;
}

export const useCanvasKeyboard = (handlers: KeyboardHandlers, enabled: boolean = true) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Não processar se não estiver habilitado
    if (!enabled) return;

    // Não processar se estiver digitando em um input
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
      return;
    }

    const { ctrlKey, metaKey, shiftKey, key, code } = event;
    const isCtrlOrCmd = ctrlKey || metaKey; // Suporte para Mac (Cmd) e Windows/Linux (Ctrl)

    // Undo - Ctrl+Z
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'z') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onUndo?.();
      console.log('⌨️ Atalho: Ctrl+Z (Undo)');
      return;
    }

    // Redo - Ctrl+Y ou Ctrl+Shift+Z
    if ((isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'y') || 
        (isCtrlOrCmd && shiftKey && key.toLowerCase() === 'z')) {
      event.preventDefault();
      event.stopPropagation();
      handlers.onRedo?.();
      console.log('⌨️ Atalho: Ctrl+Y/Ctrl+Shift+Z (Redo)');
      return;
    }

    // Copy - Ctrl+C
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'c') {
      event.preventDefault();
      event.stopPropagation();
      
      // Tentar clipboard primeiro (entre abas), fallback para copy local
      if (handlers.onClipboardCopy) {
        handlers.onClipboardCopy();
        console.log('⌨️ Atalho: Ctrl+C (Clipboard Copy - Entre Abas)');
      } else if (handlers.onCopy) {
        handlers.onCopy();
        console.log('⌨️ Atalho: Ctrl+C (Copy Local)');
      }
      return;
    }

    // Cut - Ctrl+X
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'x') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onCut?.();
      console.log('⌨️ Atalho: Ctrl+X (Cut)');
      return;
    }

    // Paste - Ctrl+V
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'v') {
      event.preventDefault();
      event.stopPropagation();
      
      // Tentar clipboard primeiro (entre abas), fallback para paste local
      if (handlers.onClipboardPaste) {
        handlers.onClipboardPaste();
        console.log('⌨️ Atalho: Ctrl+V (Clipboard Paste - Entre Abas)');
      } else if (handlers.onPaste) {
        handlers.onPaste();
        console.log('⌨️ Atalho: Ctrl+V (Paste Local)');
      }
      return;
    }

    // Select All - Ctrl+A
    if (isCtrlOrCmd && !shiftKey && key.toLowerCase() === 'a') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onSelectAll?.();
      console.log('⌨️ Atalho: Ctrl+A (Select All)');
      return;
    }

    // Delete - Delete ou Backspace
    if (key === 'Delete' || key === 'Backspace') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onDelete?.();
      console.log(`⌨️ Atalho: ${key} (Delete)`);
      return;
    }

    // Escape - ESC
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      handlers.onEscape?.();
      console.log('⌨️ Atalho: Escape');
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