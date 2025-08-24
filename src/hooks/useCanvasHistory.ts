// hooks/useCanvasHistory.ts - Hook para gerenciar histórico e operações de clipboard do canvas
import { useState, useCallback, useRef } from 'react';
import type { Node, Edge } from 'reactflow';
import { useClipboardSync } from './useClipboardSync';

export interface HistoryState {
  nodes: Node[];
  edges: Edge[];
  timestamp: number;
}

export interface ClipboardData {
  nodes: Node[];
  edges: Edge[];
  type: 'copy' | 'cut';
}

export const useCanvasHistory = (
  nodes: Node[],
  edges: Edge[],
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>,
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>,
  selectedNodes: Node[],
  selectedEdges: Edge[]
) => {
  // Estado do histórico - inicializar com estado atual se houver nós/edges
  const [history, setHistory] = useState<HistoryState[]>(() => {
    if (nodes.length > 0 || edges.length > 0) {
      return [{
        nodes: JSON.parse(JSON.stringify(nodes)),
        edges: JSON.parse(JSON.stringify(edges)),
        timestamp: Date.now()
      }];
    }
    return [];
  });
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(() => {
    return (nodes.length > 0 || edges.length > 0) ? 0 : -1;
  });
  const maxHistorySize = 50; // Limitar histórico a 50 estados
  
  // Estado do clipboard local
  const [clipboard, setClipboard] = useState<ClipboardData | null>(null);
  
  // Hook para sincronização entre abas
  const { saveToNativeClipboard, loadFromNativeClipboard, hasFlowDataInNativeClipboard } = useClipboardSync();
  
  // Ref para controlar se deve adicionar ao histórico
  const shouldAddToHistory = useRef(true);

  // Função para adicionar estado ao histórico
  const addToHistory = useCallback(() => {
    if (!shouldAddToHistory.current) return;

    const newState: HistoryState = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
      timestamp: Date.now()
    };

    setHistory(prev => {
      // Remove estados futuros se estivermos no meio do histórico
      const truncatedHistory = prev.slice(0, currentHistoryIndex + 1);
      
      // Adiciona o novo estado
      const newHistory = [...truncatedHistory, newState];
      
      // Limita o tamanho do histórico
      if (newHistory.length > maxHistorySize) {
        return newHistory.slice(-maxHistorySize);
      }
      
      return newHistory;
    });

    setCurrentHistoryIndex(prev => {
      const newIndex = Math.min(prev + 1, maxHistorySize - 1);
      return newIndex;
    });
  }, [nodes, edges, currentHistoryIndex]);

  // Função para desfazer (Ctrl+Z)
  const undo = useCallback(() => {
    if (currentHistoryIndex > 0) {
      const prevState = history[currentHistoryIndex - 1];
      
      // Desabilitar adição ao histórico temporariamente
      shouldAddToHistory.current = false;
      
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setCurrentHistoryIndex(prev => prev - 1);
      
      // Reabilitar adição ao histórico após um pequeno delay
      setTimeout(() => {
        shouldAddToHistory.current = true;
      }, 100);
      
      console.log('↶ Undo executado - Indo para estado:', currentHistoryIndex - 1);
    } else {
      console.log('↶ Undo: Não há mais estados anteriores');
    }
  }, [currentHistoryIndex, history, setNodes, setEdges]);

  // Função para refazer (Ctrl+Y)
  const redo = useCallback(() => {
    if (currentHistoryIndex < history.length - 1) {
      const nextState = history[currentHistoryIndex + 1];
      
      // Desabilitar adição ao histórico temporariamente
      shouldAddToHistory.current = false;
      
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setCurrentHistoryIndex(prev => prev + 1);
      
      // Reabilitar adição ao histórico após um pequeno delay
      setTimeout(() => {
        shouldAddToHistory.current = true;
      }, 100);
      
      console.log('↷ Redo executado - Indo para estado:', currentHistoryIndex + 1);
    } else {
      console.log('↷ Redo: Não há mais estados futuros');
    }
  }, [currentHistoryIndex, history, setNodes, setEdges]);

  // Função para copiar seleção (Ctrl+C)
  const copySelection = useCallback(() => {
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      console.log('📋 Copy: Nenhum elemento selecionado');
      return;
    }

    // Copiar nós selecionados
    const copiedNodes = selectedNodes.map(node => ({
      ...node,
      id: node.id, // Manter ID original para referência
      position: { ...node.position }
    }));

    // Copiar edges selecionadas + edges que conectam nós selecionados (comportamento mais intuitivo)
    const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
    
    // Primeiro, pegar edges explicitamente selecionadas
    let edgesToCopy = selectedEdges.map(edge => ({ ...edge }));
    
    // Depois, adicionar edges que conectam os nós selecionados (se houver nós selecionados)
    if (selectedNodes.length > 0) {
      const connectingEdges = edges.filter(edge => 
        selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)
      );
      
      // Evitar duplicatas
      const existingEdgeIds = new Set(edgesToCopy.map(e => e.id));
      const newEdges = connectingEdges.filter(edge => !existingEdgeIds.has(edge.id));
      edgesToCopy = [...edgesToCopy, ...newEdges.map(edge => ({ ...edge }))];
    }
    
    const copiedEdges = edgesToCopy;

    // Salvar no clipboard local (prioridade para mesma aba)
    setClipboard({
      nodes: copiedNodes,
      edges: copiedEdges,
      type: 'copy'
    });

    // Também salvar no clipboard nativo para funcionar entre abas
    saveToNativeClipboard(copiedNodes, copiedEdges, 'copy');

    console.log('📋 Copiado (local + nativo):', { nodes: copiedNodes.length, edges: copiedEdges.length });
  }, [selectedNodes, selectedEdges, edges, saveToNativeClipboard]);

  // Função para recortar seleção (Ctrl+X)
  const cutSelection = useCallback(() => {
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      console.log('✂️ Cut: Nenhum elemento selecionado');
      return;
    }

    // Primeiro copiar a seleção
    copySelection();
    
    // Depois remover da tela
    addToHistory(); // Salvar estado antes da remoção
    
    const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
    const selectedEdgeIds = new Set(selectedEdges.map(e => e.id));

    // Remover nós selecionados
    setNodes(prev => prev.filter(node => !selectedNodeIds.has(node.id)));
    
    // Remover edges selecionadas e edges que conectam aos nós removidos
    setEdges(prev => prev.filter(edge => 
      !selectedEdgeIds.has(edge.id) && 
      !selectedNodeIds.has(edge.source) && 
      !selectedNodeIds.has(edge.target)
    ));

    // Atualizar clipboard local para indicar que foi um cut
    setClipboard(prev => prev ? { ...prev, type: 'cut' } : null);
    
    // Também atualizar no clipboard nativo
    if (clipboard) {
      saveToNativeClipboard(clipboard.nodes, clipboard.edges, 'cut');
    }

    console.log('✂️ Recortado:', { nodes: selectedNodes.length, edges: selectedEdges.length });
  }, [selectedNodes, selectedEdges, copySelection, addToHistory, setNodes, setEdges, clipboard, saveToNativeClipboard]);

  // Função auxiliar para colar do clipboard local
  const pasteFromLocalClipboard = useCallback(() => {
    if (!clipboard || (clipboard.nodes.length === 0 && clipboard.edges.length === 0)) {
      return;
    }

    addToHistory(); // Salvar estado antes da colagem

    // Gerar novos IDs para evitar conflitos
    const idMap = new Map<string, string>();
    const generateNewId = (oldId: string): string => {
      if (!idMap.has(oldId)) {
        idMap.set(oldId, `${oldId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
      }
      return idMap.get(oldId)!;
    };

    // Offset para não colar exatamente na mesma posição
    const offset = 50;

    // Colar nós com novos IDs e posições offset
    const pastedNodes = clipboard.nodes.map(node => ({
      ...node,
      id: generateNewId(node.id),
      position: {
        x: node.position.x + offset,
        y: node.position.y + offset
      },
      selected: true // Selecionar os nós colados
    }));

    // Colar edges com IDs atualizados
    const pastedEdges = clipboard.edges.map(edge => ({
      ...edge,
      id: generateNewId(edge.id),
      source: generateNewId(edge.source),
      target: generateNewId(edge.target),
      selected: true // Selecionar as edges coladas
    }));

    // Primeiro, desselecionar todos os elementos existentes
    setNodes(prev => prev.map(node => ({ ...node, selected: false })));
    setEdges(prev => prev.map(edge => ({ ...edge, selected: false })));

    // Adicionar os elementos colados
    setNodes(prev => [...prev, ...pastedNodes]);
    setEdges(prev => [...prev, ...pastedEdges]);

    console.log('📄 Colado (local):', { nodes: pastedNodes.length, edges: pastedEdges.length });
  }, [clipboard, addToHistory, setNodes, setEdges]);

  // Função auxiliar para colar do clipboard nativo (entre abas)
  const pasteFromNativeClipboard = useCallback((nativeData: { nodes: Node[]; edges: Edge[]; operation: 'copy' | 'cut' }) => {
    addToHistory(); // Salvar estado antes da colagem

    // Primeiro, desselecionar todos os elementos existentes
    setNodes(prev => prev.map(node => ({ ...node, selected: false })));
    setEdges(prev => prev.map(edge => ({ ...edge, selected: false })));

    // Adicionar os elementos colados (já vêm com IDs únicos e posições corretas)
    setNodes(prev => [...prev, ...nativeData.nodes]);
    setEdges(prev => [...prev, ...nativeData.edges]);

    console.log('📄 Colado (nativo):', { 
      nodes: nativeData.nodes.length, 
      edges: nativeData.edges.length,
      operation: nativeData.operation 
    });
  }, [addToHistory, setNodes, setEdges]);

  // Função para colar (Ctrl+V) - Sistema híbrido local + entre abas
  const pasteSelection = useCallback(async () => {
    // Primeiro tentar clipboard local (prioridade para mesma aba)
    if (clipboard && (clipboard.nodes.length > 0 || clipboard.edges.length > 0)) {
      console.log('📄 Usando clipboard local');
      // Usar lógica original do clipboard local
      pasteFromLocalClipboard();
      return;
    }

    // Se não há clipboard local, tentar clipboard nativo (entre abas)
    const nativeClipboardData = await loadFromNativeClipboard();
    if (nativeClipboardData) {
      console.log('📄 Usando clipboard nativo (entre abas)');
      await pasteFromNativeClipboard(nativeClipboardData);
      return;
    }

    console.log('📄 Paste: Nenhum clipboard disponível');
  }, [clipboard, loadFromNativeClipboard, pasteFromLocalClipboard, pasteFromNativeClipboard]);

  // Função para deletar seleção (Delete/Backspace)
  const deleteSelection = useCallback(() => {
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      console.log('🗑️ Delete: Nenhum elemento selecionado');
      return;
    }

    addToHistory(); // Salvar estado antes da remoção

    const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
    const selectedEdgeIds = new Set(selectedEdges.map(e => e.id));

    // Remover nós selecionados
    setNodes(prev => prev.filter(node => !selectedNodeIds.has(node.id)));
    
    // Remover edges selecionadas e edges que conectam aos nós removidos
    setEdges(prev => prev.filter(edge => 
      !selectedEdgeIds.has(edge.id) && 
      !selectedNodeIds.has(edge.source) && 
      !selectedNodeIds.has(edge.target)
    ));

    console.log('🗑️ Deletado:', { nodes: selectedNodes.length, edges: selectedEdges.length });
  }, [selectedNodes, selectedEdges, addToHistory, setNodes, setEdges]);

  return {
    // Histórico
    addToHistory,
    undo,
    redo,
    canUndo: currentHistoryIndex > 0,
    canRedo: currentHistoryIndex < history.length - 1,
    historyLength: history.length,
    currentHistoryIndex,
    
    // Clipboard
    copySelection,
    cutSelection,
    pasteSelection,
    deleteSelection,
    hasClipboard: !!clipboard && (clipboard.nodes.length > 0 || clipboard.edges.length > 0),
    clipboardType: clipboard?.type || null
  };
};