// hooks/useClipboardSync.ts - Hook para copy/paste entre abas usando Clipboard API
import { useCallback } from 'react';
import type { Node, Edge } from 'reactflow';

interface FlowClipboardData {
  type: 'flow-elements';
  version: '1.0';
  timestamp: number;
  nodes: Node[];
  edges: Edge[];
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
   * Copia nós e edges selecionados para o clipboard nativo
   */
  const copyToClipboard = useCallback(async (selectedNodes: Node[], selectedEdges: Edge[]): Promise<boolean> => {
    if (!isClipboardSupported()) {
      console.warn('📋 Clipboard API não suportada neste navegador');
      return false;
    }

    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      console.warn('📋 Nenhum elemento selecionado para copiar');
      return false;
    }

    try {
      // Ajustar posições dos nós para começar do 0,0 (posição relativa)
      const minX = selectedNodes.length > 0 ? Math.min(...selectedNodes.map(n => n.position.x)) : 0;
      const minY = selectedNodes.length > 0 ? Math.min(...selectedNodes.map(n => n.position.y)) : 0;

      const normalizedNodes = selectedNodes.map(node => ({
        ...node,
        position: {
          x: node.position.x - minX,
          y: node.position.y - minY
        }
      }));

      // Filtrar edges que conectam apenas nós selecionados
      const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
      const filteredEdges = selectedEdges.filter(edge => 
        selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)
      );

      const clipboardData: FlowClipboardData = {
        type: 'flow-elements',
        version: '1.0',
        timestamp: Date.now(),
        nodes: normalizedNodes,
        edges: filteredEdges,
        origin: window.location.href
      };

      await navigator.clipboard.writeText(JSON.stringify(clipboardData));
      
      console.log('📋 Elementos copiados para clipboard:', {
        nodes: normalizedNodes.length,
        edges: filteredEdges.length,
        from: window.location.href
      });

      return true;
    } catch (error) {
      console.error('❌ Erro ao copiar para clipboard:', error);
      return false;
    }
  }, [isClipboardSupported]);

  /**
   * Cola elementos do clipboard nativo
   */
  const pasteFromClipboard = useCallback(async (pastePosition?: { x: number; y: number }): Promise<{ nodes: Node[]; edges: Edge[] } | null> => {
    if (!isClipboardSupported()) {
      console.warn('📋 Clipboard API não suportada neste navegador');
      return null;
    }

    try {
      const clipboardText = await navigator.clipboard.readText();
      
      if (!clipboardText.trim()) {
        console.warn('📋 Clipboard está vazio');
        return null;
      }

      // Tentar parsear como dados de fluxograma
      let clipboardData: FlowClipboardData;
      try {
        clipboardData = JSON.parse(clipboardText);
      } catch {
        console.warn('📋 Dados do clipboard não são JSON válido');
        return null;
      }

      // Verificar se é um formato válido do FlowMaker
      if (clipboardData.type !== 'flow-elements' || !clipboardData.nodes || !clipboardData.edges) {
        console.warn('📋 Dados do clipboard não são elementos de fluxograma válidos');
        return null;
      }

      if (clipboardData.nodes.length === 0) {
        console.warn('📋 Nenhum nó encontrado nos dados do clipboard');
        return null;
      }

      // Posição base para colar (centro da tela ou posição especificada)
      const basePosition = pastePosition || { x: 100, y: 100 };
      
      // Gerar IDs únicos para evitar conflitos
      const idMap = new Map<string, string>();
      const newNodes: Node[] = [];
      const newEdges: Edge[] = [];

      // Processar nós
      clipboardData.nodes.forEach(node => {
        const newId = `${node.id}-copy-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        idMap.set(node.id, newId);

        newNodes.push({
          ...node,
          id: newId,
          position: {
            x: basePosition.x + node.position.x,
            y: basePosition.y + node.position.y
          },
          selected: true // Selecionar elementos colados
        });
      });

      // Processar edges
      clipboardData.edges.forEach(edge => {
        const newSourceId = idMap.get(edge.source);
        const newTargetId = idMap.get(edge.target);

        if (newSourceId && newTargetId) {
          const newEdgeId = `${edge.id}-copy-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
          
          newEdges.push({
            ...edge,
            id: newEdgeId,
            source: newSourceId,
            target: newTargetId,
            selected: true // Selecionar edges colados
          });
        }
      });

      console.log('📋 Elementos colados do clipboard:', {
        nodes: newNodes.length,
        edges: newEdges.length,
        from: clipboardData.origin,
        to: window.location.href,
        timestamp: clipboardData.timestamp
      });

      return { nodes: newNodes, edges: newEdges };

    } catch (error) {
      console.error('❌ Erro ao colar do clipboard:', error);
      return null;
    }
  }, [isClipboardSupported]);

  /**
   * Verifica se há dados de fluxograma válidos no clipboard
   */
  const hasFlowDataInClipboard = useCallback(async (): Promise<boolean> => {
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
             clipboardData.nodes.length > 0;
    } catch {
      return false;
    }
  }, [isClipboardSupported]);

  return {
    copyToClipboard,
    pasteFromClipboard,
    hasFlowDataInClipboard,
    isClipboardSupported: isClipboardSupported()
  };
};