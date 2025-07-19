// hooks/useDetachableConnections.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { DetachableConnectionsManager } from '../services/DetachableConnectionsManager';
import type { 
  DetachableEdge, 
  DragState, 
  ConnectionValidationResult,
  Position,
  NodeWithHandles,
  ReconnectionMode
} from '../types/detachableConnections';

interface UseDetachableConnectionsReturn {
  // Estado
  edges: DetachableEdge[];
  dragState: DragState;
  isInitialized: boolean;
  validationResult?: ConnectionValidationResult;
  
  // Ações
  initialize: (edges: any[], nodes: NodeWithHandles[]) => void;
  startDetaching: (edgeId: string, mousePosition: Position, mode?: ReconnectionMode) => boolean;
  updateDragPosition: (mousePosition: Position) => void;
  completeDetaching: (edgeId: string) => boolean;
  startReattaching: (edgeId: string, targetNodeId: string) => boolean;
  startReattachingWithHandle: (edgeId: string, targetNodeId: string, targetHandle: string) => boolean;
  completeReattaching: (edgeId: string) => boolean;
  cancelOperation: (edgeId: string) => boolean;
  
  // Utilitários
  getFloatingEdges: () => DetachableEdge[];
  getConnectedEdges: () => DetachableEdge[];
  validateConnection: (edge: DetachableEdge, targetNodeId: string) => ConnectionValidationResult;
}

/**
 * Hook principal para gerenciar conexões desacopláveis
 */
export function useDetachableConnections(): UseDetachableConnectionsReturn {
  const [edges, setEdges] = useState<DetachableEdge[]>([]);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    validTargets: [],
    invalidTargets: [],
    mousePosition: { x: 0, y: 0 }
  });
  const [isInitialized, setIsInitialized] = useState(false);
  const [validationResult, setValidationResult] = useState<ConnectionValidationResult>();
  
  const managerRef = useRef<DetachableConnectionsManager | null>(null);
  
  // Inicializar manager
  useEffect(() => {
    managerRef.current = DetachableConnectionsManager.getInstance();
    
    // Configurar callbacks
    managerRef.current.setCallbacks(
      (newEdges, newDragState) => {
        setEdges([...newEdges]);
        setDragState({ ...newDragState });
      },
      (result) => {
        setValidationResult(result);
      }
    );
    
    return () => {
      // Cleanup se necessário
    };
  }, []);
  
  // Função para inicializar o sistema
  const initialize = useCallback((edges: any[], nodes: NodeWithHandles[]) => {
    if (!managerRef.current) return;
    
    console.log('🚀 Inicializando hook de conexões desacopláveis...');
    managerRef.current.initialize(edges, nodes);
    setIsInitialized(true);
  }, []);
  
  // Função para iniciar desacoplamento
  const startDetaching = useCallback((edgeId: string, mousePosition: Position, mode?: ReconnectionMode): boolean => {
    if (!managerRef.current) return false;
    return managerRef.current.startDetaching(edgeId, mousePosition, mode);
  }, []);
  
  // Função para atualizar posição do drag
  const updateDragPosition = useCallback((mousePosition: Position): void => {
    if (!managerRef.current) return;
    managerRef.current.updateDragPosition(mousePosition);
  }, []);
  
  // Função para completar desacoplamento
  const completeDetaching = useCallback((edgeId: string): boolean => {
    if (!managerRef.current) return false;
    return managerRef.current.completeDetaching(edgeId);
  }, []);
  
  // Função para iniciar reconexão
  const startReattaching = useCallback((edgeId: string, targetNodeId: string): boolean => {
    if (!managerRef.current) return false;
    return managerRef.current.startReattaching(edgeId, targetNodeId);
  }, []);
  
  // Função para iniciar reconexão com handle específico
  const startReattachingWithHandle = useCallback((edgeId: string, targetNodeId: string, targetHandle: string): boolean => {
    if (!managerRef.current) return false;
    return managerRef.current.startReattachingWithHandle(edgeId, targetNodeId, targetHandle);
  }, []);
  
  // Função para completar reconexão
  const completeReattaching = useCallback((edgeId: string): boolean => {
    if (!managerRef.current) return false;
    return managerRef.current.completeReattaching(edgeId);
  }, []);
  
  // Função para cancelar operação
  const cancelOperation = useCallback((edgeId: string): boolean => {
    if (!managerRef.current) return false;
    return managerRef.current.cancelOperation(edgeId);
  }, []);
  
  // Utilitários
  const getFloatingEdges = useCallback((): DetachableEdge[] => {
    if (!managerRef.current) return [];
    return managerRef.current.getEdgesByState('floating');
  }, []);
  
  const getConnectedEdges = useCallback((): DetachableEdge[] => {
    if (!managerRef.current) return [];
    return managerRef.current.getEdgesByState('connected');
  }, []);
  
  const validateConnection = useCallback((edge: DetachableEdge, targetNodeId: string): ConnectionValidationResult => {
    if (!managerRef.current) {
      return { isValid: false, reason: 'Sistema não inicializado' };
    }
    return managerRef.current.validateConnection(edge, targetNodeId);
  }, []);
  
  return {
    // Estado
    edges,
    dragState,
    isInitialized,
    validationResult,
    
    // Ações
    initialize,
    startDetaching,
    updateDragPosition,
    completeDetaching,
    startReattaching,
    startReattachingWithHandle,
    completeReattaching,
    cancelOperation,
    
    // Utilitários
    getFloatingEdges,
    getConnectedEdges,
    validateConnection
  };
}

/**
 * Hook para eventos de mouse globais durante drag
 */
export function useDetachableConnectionsDrag(
  isDragging: boolean,
  onDragMove: (position: Position) => void,
  onDragEnd: () => void
) {
  useEffect(() => {
    if (!isDragging) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      onDragMove({ x: e.clientX, y: e.clientY });
    };
    
    const handleMouseUp = () => {
      onDragEnd();
    };
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDragEnd();
      }
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDragging, onDragMove, onDragEnd]);
}

/**
 * Hook para validação em tempo real
 */
export function useConnectionValidation(
  edge?: DetachableEdge,
  targetNodeId?: string,
  debounceMs: number = 100
) {
  const [validationResult, setValidationResult] = useState<ConnectionValidationResult>();
  const [isValidating, setIsValidating] = useState(false);
  
  const manager = DetachableConnectionsManager.getInstance();
  
  useEffect(() => {
    if (!edge || !targetNodeId) {
      setValidationResult(undefined);
      return;
    }
    
    setIsValidating(true);
    
    const timeoutId = setTimeout(() => {
      const result = manager.validateConnection(edge, targetNodeId);
      setValidationResult(result);
      setIsValidating(false);
    }, debounceMs);
    
    return () => {
      clearTimeout(timeoutId);
      setIsValidating(false);
    };
  }, [edge, targetNodeId, debounceMs]);
  
  return { validationResult, isValidating };
}