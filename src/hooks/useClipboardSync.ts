// hooks/useClipboardSync.ts - Hook para sincronização de clipboard entre abas
import { useCallback } from 'react';
import type { Node, Edge } from 'reactflow';

interface FlowClipboardData {
  type: 'flow-elements';
  version: '1.0';
  timestamp: number;
  nodes: Node[];
  edges: Edge[];
  operation: 'copy' | 'cut';
  origin: string;
}

export const useClipboardSync = () => {
  /**
   * Verifica se a Clipboard API está disponível
   */
  const isClipboardSupported = useCallback((): boolean => {
    return 'clipboard' in navigator && 'writeText' in navigator.clipboard && 'readText' in navigator.clipboard;
  }, []);

  /**
   * Salva dados no clipboard do navegador para uso entre abas
   */
  const saveToNativeClipboard = useCallback(async (nodes: Node[], edges: Edge[], operation: 'copy' | 'cut'): Promise<boolean> => {
    if (!isClipboardSupported()) {
      console.warn('📋 Clipboard API não suportada neste navegador');
      return false;
    }

    if (nodes.length === 0 && edges.length === 0) {
      return false;
    }

    try {
      // Normalizar posições dos nós para começar do 0,0 (posição relativa)
      const minX = nodes.length > 0 ? Math.min(...nodes.map(n => n.position.x)) : 0;
      const minY = nodes.length > 0 ? Math.min(...nodes.map(n => n.position.y)) : 0;

      const normalizedNodes = nodes.map(node => ({
        ...node,
        position: {
          x: node.position.x - minX,
          y: node.position.y - minY
        }
      }));

      const clipboardData: FlowClipboardData = {
        type: 'flow-elements',
        version: '1.0',
        timestamp: Date.now(),
        nodes: normalizedNodes,
        edges: edges,
        operation: operation,
        origin: window.location.href
      };

      await navigator.clipboard.writeText(JSON.stringify(clipboardData));
      
      console.log('📋 Dados salvos no clipboard nativo:', {
        nodes: normalizedNodes.length,
        edges: edges.length,
        operation,
        from: window.location.href
      });

      return true;
    } catch (error) {
      console.error('❌ Erro ao salvar no clipboard nativo:', error);
      return false;
    }
  }, [isClipboardSupported]);

  /**
   * Carrega dados do clipboard do navegador (entre abas)
   */
  const loadFromNativeClipboard = useCallback(async (): Promise<{ nodes: Node[]; edges: Edge[]; operation: 'copy' | 'cut' } | null> => {
    if (!isClipboardSupported()) {
      return null;
    }

    try {
      const clipboardText = await navigator.clipboard.readText();
      
      if (!clipboardText.trim()) {
        return null;
      }

      // Tentar parsear como dados de fluxograma
      let clipboardData: FlowClipboardData;
      try {
        clipboardData = JSON.parse(clipboardText);
      } catch {
        console.log('📋 Dados do clipboard não são JSON válido - usando clipboard local');
        return null;
      }

      // Verificar se é um formato válido do FlowMaker
      if (clipboardData.type !== 'flow-elements' || !clipboardData.nodes || !clipboardData.edges) {
        console.log('📋 Dados do clipboard não são elementos de fluxograma válidos - usando clipboard local');
        return null;
      }

      if (clipboardData.nodes.length === 0 && clipboardData.edges.length === 0) {
        return null;
      }

      // Posição base para colar (com offset para evitar sobreposição)
      const basePosition = { x: 100, y: 100 };
      
      // Gerar IDs únicos para evitar conflitos
      const idMap = new Map<string, string>();
      const generateNewId = (oldId: string): string => {
        if (!idMap.has(oldId)) {
          idMap.set(oldId, `${oldId}_cross_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`);
        }
        return idMap.get(oldId)!;
      };

      // Processar nós
      const newNodes: Node[] = clipboardData.nodes.map(node => ({
        ...node,
        id: generateNewId(node.id),
        position: {
          x: basePosition.x + node.position.x,
          y: basePosition.y + node.position.y
        },
        selected: true // Selecionar elementos colados
      }));

      // Processar edges
      const newEdges: Edge[] = clipboardData.edges.map(edge => ({
        ...edge,
        id: generateNewId(edge.id),
        source: generateNewId(edge.source),
        target: generateNewId(edge.target),
        selected: true // Selecionar edges colados
      }));

      console.log('📋 Dados carregados do clipboard nativo:', {
        nodes: newNodes.length,
        edges: newEdges.length,
        operation: clipboardData.operation,
        from: clipboardData.origin,
        to: window.location.href,
        timestamp: clipboardData.timestamp
      });

      return { 
        nodes: newNodes, 
        edges: newEdges, 
        operation: clipboardData.operation 
      };

    } catch (error) {
      console.error('❌ Erro ao carregar do clipboard nativo:', error);
      return null;
    }
  }, [isClipboardSupported]);

  /**
   * Verifica se há dados de fluxograma válidos no clipboard nativo
   */
  const hasFlowDataInNativeClipboard = useCallback(async (): Promise<boolean> => {
    if (!isClipboardSupported()) {
      return false;
    }

    try {
      const clipboardText = await navigator.clipboard.readText();
      if (!clipboardText.trim()) return false;

      const clipboardData = JSON.parse(clipboardText);
      return clipboardData.type === 'flow-elements' && 
             Array.isArray(clipboardData.nodes) && 
             Array.isArray(clipboardData.edges) &&
             (clipboardData.nodes.length > 0 || clipboardData.edges.length > 0);
    } catch {
      return false;
    }
  }, [isClipboardSupported]);

  return {
    saveToNativeClipboard,
    loadFromNativeClipboard,
    hasFlowDataInNativeClipboard,
    isClipboardSupported: isClipboardSupported()
  };
};