// services/DetachableConnectionsManager.ts
import { 
  ConnectionState,
  ReconnectionMode
} from '../types/detachableConnections';
import type { DetachableEdge } from '../types/detachableConnections';
import type { ConnectionHandle } from '../types/detachableConnections';
import type { DragState } from '../types/detachableConnections';
import type { NodeWithHandles } from '../types/detachableConnections';
import type { DetachableConnectionsConfig } from '../types/detachableConnections';
import type { ConnectionValidationResult } from '../types/detachableConnections';
import type { Position } from '../types/detachableConnections';

/**
 * Gerenciador centralizado para conexões desacopláveis
 */
export class DetachableConnectionsManager {
  private static instance: DetachableConnectionsManager;
  
  // Estado interno
  private detachableEdges = new Map<string, DetachableEdge>();
  private nodeHandles = new Map<string, ConnectionHandle[]>();
  private dragState: DragState = {
    isDragging: false,
    validTargets: [],
    invalidTargets: [],
    mousePosition: { x: 0, y: 0 }
  };
  
  // Configurações
  private config: DetachableConnectionsConfig = {
    enableDetaching: true,
    showHandles: true,
    autoValidate: true,
    snapDistance: 20,
    floatingConnectionOpacity: 0.7,
    validationDebounceMs: 100,
    maxFloatingTime: 5 * 60 * 1000 // 5 minutos
  };
  
  // Callbacks para UI
  private onStateChangeCallback?: (edges: DetachableEdge[], dragState: DragState) => void;
  private onValidationCallback?: (result: ConnectionValidationResult) => void;
  
  // Singleton
  static getInstance(): DetachableConnectionsManager {
    if (!DetachableConnectionsManager.instance) {
      DetachableConnectionsManager.instance = new DetachableConnectionsManager();
    }
    return DetachableConnectionsManager.instance;
  }
  
  /**
   * Inicializa o sistema com edges existentes
   */
  initialize(edges: any[], nodes: NodeWithHandles[]): void {
    console.log('🔧 Inicializando sistema de conexões desacopláveis...');
    
    // Converter edges existentes para DetachableEdges
    this.detachableEdges.clear();
    edges.forEach(edge => {
      const detachableEdge: DetachableEdge = {
        id: edge.id,
        from: edge.from,
        to: edge.to,
        state: ConnectionState.CONNECTED,
        originalFrom: edge.from,
        originalTo: edge.to,
        label: edge.label,
        color: edge.color,
        style: edge.style,
        animated: edge.animated
      };
      this.detachableEdges.set(edge.id, detachableEdge);
    });
    
    // Gerar handles para os nós
    this.generateNodeHandles(nodes);
    
    console.log(`✅ Inicializado com ${edges.length} conexões e ${nodes.length} nós`);
  }
  
  /**
   * Configura callbacks para atualização da UI
   */
  setCallbacks(
    onStateChange?: (edges: DetachableEdge[], dragState: DragState) => void,
    onValidation?: (result: ConnectionValidationResult) => void
  ): void {
    this.onStateChangeCallback = onStateChange;
    this.onValidationCallback = onValidation;
  }
  
  /**
   * Atualiza configurações
   */
  updateConfig(newConfig: Partial<DetachableConnectionsConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
  
  /**
   * Inicia o processo de desacoplamento de uma conexão
   */
  startDetaching(edgeId: string, mousePosition: Position, mode: ReconnectionMode = ReconnectionMode.TARGET): boolean {
    const edge = this.detachableEdges.get(edgeId);
    if (!edge || edge.state !== ConnectionState.CONNECTED) {
      return false;
    }
    
    console.log(`🔓 Iniciando desacoplamento da conexão: ${edgeId} (modo: ${mode})`);
    
    // Atualizar estado da edge
    edge.state = ConnectionState.DETACHING;
    edge.reconnectionMode = mode;
    edge.detachTimestamp = Date.now();
    edge.floatingPosition = mousePosition;
    edge.cursorOffset = { x: 0, y: 0 };
    
    // Atualizar estado de drag baseado no modo
    this.dragState = {
      isDragging: true,
      draggedEdgeId: edgeId,
      validTargets: this.calculateValidTargets(edge, mode),
      invalidTargets: this.calculateInvalidTargets(edge, mode),
      mousePosition
    };
    
    this.notifyStateChange();
    return true;
  }
  
  /**
   * Atualiza posição durante o drag
   */
  updateDragPosition(mousePosition: Position): void {
    if (!this.dragState.isDragging || !this.dragState.draggedEdgeId) {
      return;
    }
    
    const edge = this.detachableEdges.get(this.dragState.draggedEdgeId);
    if (!edge) return;
    
    // Atualizar posição da conexão flutuante
    edge.floatingPosition = mousePosition;
    this.dragState.mousePosition = mousePosition;
    
    // Verificar se está próximo de um handle válido
    const nearbyHandle = this.findNearbyHandle(mousePosition);
    if (nearbyHandle && this.dragState.hoveredHandle !== nearbyHandle.id) {
      this.dragState.hoveredHandle = nearbyHandle.id;
      
      // Validar conexão em tempo real
      if (this.config.autoValidate) {
        const validationResult = this.validateConnection(edge, nearbyHandle.nodeId);
        this.onValidationCallback?.(validationResult);
      }
    } else if (!nearbyHandle) {
      this.dragState.hoveredHandle = undefined;
    }
    
    this.notifyStateChange();
  }
  
  /**
   * Completa o desacoplamento (transição para floating)
   */
  completeDetaching(edgeId: string): boolean {
    const edge = this.detachableEdges.get(edgeId);
    if (!edge || edge.state !== ConnectionState.DETACHING) {
      return false;
    }
    
    console.log(`🔄 Completando desacoplamento: ${edgeId}`);
    
    edge.state = ConnectionState.FLOATING;
    edge.to = ''; // Remove conexão de destino
    
    // Reset drag state
    this.dragState = {
      isDragging: false,
      validTargets: [],
      invalidTargets: [],
      mousePosition: { x: 0, y: 0 }
    };
    
    this.notifyStateChange();
    
    // Configurar cleanup automático se configurado
    if (this.config.maxFloatingTime > 0) {
      setTimeout(() => {
        this.autoCleanupFloatingConnection(edgeId);
      }, this.config.maxFloatingTime);
    }
    
    return true;
  }
  
  /**
   * Inicia processo de reconexão
   */
  startReattaching(edgeId: string, targetNodeId: string): boolean {
    const edge = this.detachableEdges.get(edgeId);
    if (!edge || edge.state !== ConnectionState.FLOATING) {
      return false;
    }
    
    const validationResult = this.validateConnection(edge, targetNodeId);
    if (!validationResult.isValid) {
      console.warn(`❌ Reconexão inválida: ${validationResult.reason}`);
      return false;
    }
    
    console.log(`🔗 Iniciando reconexão: ${edgeId} -> ${targetNodeId} (modo: ${edge.reconnectionMode})`);
    
    edge.state = ConnectionState.REATTACHING;
    
    // Atualizar conexão baseado no modo
    if (edge.reconnectionMode === ReconnectionMode.SOURCE) {
      edge.from = targetNodeId;
    } else {
      edge.to = targetNodeId;
    }
    
    this.notifyStateChange();
    return true;
  }
  
  /**
   * Inicia processo de reconexão com handle específico
   */
  startReattachingWithHandle(edgeId: string, targetNodeId: string, targetHandle: string): boolean {
    const edge = this.detachableEdges.get(edgeId);
    if (!edge || edge.state !== ConnectionState.FLOATING) {
      return false;
    }
    
    const validationResult = this.validateConnection(edge, targetNodeId);
    if (!validationResult.isValid) {
      console.warn(`❌ Reconexão inválida: ${validationResult.reason}`);
      return false;
    }
    
    // Validar se o handle é válido
    const validHandles = ['top', 'right', 'bottom', 'left'];
    if (!validHandles.includes(targetHandle)) {
      console.warn(`⚠️ Handle inválido: ${targetHandle}, usando 'left' como padrão`);
      targetHandle = 'left';
    }
    
    console.log(`🔗 Iniciando reconexão com handle específico: ${edgeId} -> ${targetNodeId} (${targetHandle}) (modo: ${edge.reconnectionMode})`);
    
    edge.state = ConnectionState.REATTACHING;
    
    // Atualizar conexão baseado no modo
    if (edge.reconnectionMode === ReconnectionMode.SOURCE) {
      edge.from = targetNodeId;
      edge.sourceHandle = targetHandle;
    } else {
      edge.to = targetNodeId;
      edge.targetHandle = targetHandle;
    }
    
    this.notifyStateChange();
    return true;
  }
  
  /**
   * Completa a reconexão
   */
  completeReattaching(edgeId: string): boolean {
    const edge = this.detachableEdges.get(edgeId);
    if (!edge || edge.state !== ConnectionState.REATTACHING) {
      return false;
    }
    
    console.log(`✅ Completando reconexão: ${edgeId}${edge.targetHandle ? ' no handle ' + edge.targetHandle : ''} (modo: ${edge.reconnectionMode})`);
    
    edge.state = ConnectionState.CONNECTED;
    edge.floatingPosition = undefined;
    edge.cursorOffset = undefined;
    edge.detachTimestamp = undefined;
    edge.reconnectionMode = undefined;
    
    this.notifyStateChange();
    return true;
  }
  
  /**
   * Cancela operação em andamento
   */
  cancelOperation(edgeId: string): boolean {
    const edge = this.detachableEdges.get(edgeId);
    if (!edge) return false;
    
    console.log(`❌ Cancelando operação: ${edgeId}`);
    
    if (edge.state === ConnectionState.DETACHING || edge.state === ConnectionState.REATTACHING) {
      // Restaurar estado original
      edge.state = ConnectionState.CONNECTED;
      edge.to = edge.originalTo || edge.to;
      edge.floatingPosition = undefined;
      edge.cursorOffset = undefined;
    } else if (edge.state === ConnectionState.FLOATING) {
      // Reconectar na posição original
      edge.state = ConnectionState.CONNECTED;
      edge.to = edge.originalTo || '';
      edge.floatingPosition = undefined;
    }
    
    // Reset drag state
    this.dragState = {
      isDragging: false,
      validTargets: [],
      invalidTargets: [],
      mousePosition: { x: 0, y: 0 }
    };
    
    this.notifyStateChange();
    return true;
  }
  
  /**
   * Valida se uma conexão pode ser feita
   */
  validateConnection(edge: DetachableEdge, targetNodeId: string): ConnectionValidationResult {
    // Validação básica
    if (!targetNodeId || targetNodeId === edge.from) {
      return {
        isValid: false,
        reason: 'Não é possível conectar um nó a ele mesmo'
      };
    }
    
    // Verificar se já existe conexão
    const existingConnection = Array.from(this.detachableEdges.values())
      .find(e => e.from === edge.from && e.to === targetNodeId && e.id !== edge.id);
    
    if (existingConnection) {
      return {
        isValid: false,
        reason: 'Já existe uma conexão entre estes nós'
      };
    }
    
    // Verificar capacidade do handle
    const targetHandles = this.nodeHandles.get(targetNodeId) || [];
    const inputHandle = targetHandles.find(h => h.type === 'target');
    
    if (inputHandle && inputHandle.maxConnections) {
      const currentConnections = Array.from(this.detachableEdges.values())
        .filter(e => e.to === targetNodeId && e.state === ConnectionState.CONNECTED)
        .length;
      
      if (currentConnections >= inputHandle.maxConnections) {
        return {
          isValid: false,
          reason: `Nó de destino já possui o máximo de conexões (${inputHandle.maxConnections})`
        };
      }
    }
    
    // Verificar se criaria um ciclo
    if (this.wouldCreateCycle(edge.from, targetNodeId)) {
      return {
        isValid: false,
        reason: 'Esta conexão criaria um ciclo no fluxo'
      };
    }
    
    return { isValid: true };
  }
  
  /**
   * Obtém todas as conexões
   */
  getAllEdges(): DetachableEdge[] {
    return Array.from(this.detachableEdges.values());
  }
  
  /**
   * Obtém conexões por estado
   */
  getEdgesByState(state: ConnectionState): DetachableEdge[] {
    return Array.from(this.detachableEdges.values())
      .filter(edge => edge.state === state);
  }
  
  /**
   * Obtém estado atual de drag
   */
  getDragState(): DragState {
    return { ...this.dragState };
  }
  
  /**
   * Obtém handles de um nó
   */
  getNodeHandles(nodeId: string): ConnectionHandle[] {
    return this.nodeHandles.get(nodeId) || [];
  }
  
  // MÉTODOS PRIVADOS
  
  private generateNodeHandles(nodes: NodeWithHandles[]): void {
    this.nodeHandles.clear();
    
    nodes.forEach(node => {
      const handles: ConnectionHandle[] = [
        {
          id: `${node.id}-source`,
          nodeId: node.id,
          type: 'source',
          position: 'right',
          connectionCount: this.countNodeConnections(node.id, 'source'),
          maxConnections: undefined // Sem limite para source por padrão
        },
        {
          id: `${node.id}-target`,
          nodeId: node.id,
          type: 'target', 
          position: 'left',
          connectionCount: this.countNodeConnections(node.id, 'target'),
          maxConnections: 5 // Limite padrão para target
        }
      ];
      
      this.nodeHandles.set(node.id, handles);
    });
  }
  
  private countNodeConnections(nodeId: string, type: 'source' | 'target'): number {
    return Array.from(this.detachableEdges.values())
      .filter(edge => {
        if (type === 'source') return edge.from === nodeId;
        return edge.to === nodeId;
      }).length;
  }
  
  private calculateValidTargets(edge: DetachableEdge, mode: ReconnectionMode = ReconnectionMode.TARGET): string[] {
    const allNodeIds = Array.from(this.nodeHandles.keys());
    
    if (mode === ReconnectionMode.SOURCE) {
      // Reconectando source: todos os nós exceto o target atual são válidos
      return allNodeIds.filter(nodeId => nodeId !== edge.to);
    } else {
      // Reconectando target: todos os nós exceto o source atual são válidos
      return allNodeIds.filter(nodeId => nodeId !== edge.from);
    }
  }
  
  private calculateInvalidTargets(edge: DetachableEdge, mode: ReconnectionMode = ReconnectionMode.TARGET): string[] {
    if (mode === ReconnectionMode.SOURCE) {
      // Reconectando source: o target atual é inválido
      return [edge.to];
    } else {
      // Reconectando target: o source atual é inválido
      return [edge.from];
    }
  }
  
  private findNearbyHandle(mousePosition: Position): ConnectionHandle | null {
    const snapDistance = this.config.snapDistance;
    
    // Por enquanto, implementação simples
    // Em implementação real, precisaria das posições dos nós
    return null;
  }
  
  private wouldCreateCycle(fromNodeId: string, toNodeId: string): boolean {
    // Implementação básica de detecção de ciclos
    const visited = new Set<string>();
    const stack = [toNodeId];
    
    while (stack.length > 0) {
      const currentNode = stack.pop()!;
      
      if (currentNode === fromNodeId) {
        return true; // Ciclo detectado
      }
      
      if (visited.has(currentNode)) {
        continue;
      }
      
      visited.add(currentNode);
      
      // Adicionar nós conectados à pilha
      const connectedNodes = Array.from(this.detachableEdges.values())
        .filter(edge => edge.from === currentNode && edge.state === ConnectionState.CONNECTED)
        .map(edge => edge.to);
      
      stack.push(...connectedNodes);
    }
    
    return false;
  }
  
  private autoCleanupFloatingConnection(edgeId: string): void {
    const edge = this.detachableEdges.get(edgeId);
    if (edge && edge.state === ConnectionState.FLOATING) {
      console.log(`🧹 Auto-cleanup de conexão flutuante: ${edgeId}`);
      this.cancelOperation(edgeId);
    }
  }
  
  private notifyStateChange(): void {
    this.onStateChangeCallback?.(this.getAllEdges(), this.getDragState());
  }
}