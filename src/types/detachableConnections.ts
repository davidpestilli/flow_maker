// types/detachableConnections.ts
export const ConnectionState = {
  CONNECTED: 'connected',
  DETACHING: 'detaching', 
  FLOATING: 'floating',
  REATTACHING: 'reattaching'
} as const;

export const ReconnectionMode = {
  SOURCE: 'source',
  TARGET: 'target'
} as const;

export type ConnectionState = typeof ConnectionState[keyof typeof ConnectionState];
export type ReconnectionMode = typeof ReconnectionMode[keyof typeof ReconnectionMode];

export interface Position {
  x: number;
  y: number;
}

export interface DetachableEdge {
  id: string;
  from: string;
  to: string;
  state: ConnectionState;
  
  // Dados originais para restauração
  originalFrom?: string;
  originalTo?: string;
  
  // Modo de reconexão ativo
  reconnectionMode?: ReconnectionMode;
  
  // Handles de conexão
  sourceHandle?: string;
  targetHandle?: string;
  
  // Posição quando flutuante
  floatingPosition?: Position;
  cursorOffset?: Position; // Offset do cursor para smoother drag
  
  // Metadados
  detachTimestamp?: number;
  allowedTargets?: string[]; // IDs dos nós válidos para reconexão
  
  // Propriedades visuais originais
  label?: string;
  color?: string;
  style?: 'solid' | 'dashed' | 'dotted';
  animated?: boolean;
}

export interface ConnectionHandle {
  id: string;
  nodeId: string;
  type: 'source' | 'target';
  position: 'top' | 'right' | 'bottom' | 'left';
  connectionCount: number;
  maxConnections?: number;
}

export interface ConnectionValidationResult {
  isValid: boolean;
  reason?: string;
  warnings?: string[];
}

export interface DragState {
  isDragging: boolean;
  draggedEdgeId?: string;
  hoveredHandle?: string;
  validTargets: string[];
  invalidTargets: string[];
  mousePosition: Position;
}

// Tipos para integração com o sistema existente
export interface NodeWithHandles {
  id: string;
  position: Position;
  data: {
    label: string;
    [key: string]: any;
  };
  handles?: ConnectionHandle[];
}

// Eventos do sistema
export interface ConnectionEvent {
  type: 'detach' | 'reattach' | 'cancel' | 'hover' | 'validate';
  edgeId?: string;
  nodeId?: string;
  handleId?: string;
  position?: Position;
  timestamp: number;
}

// Configurações do sistema
export interface DetachableConnectionsConfig {
  enableDetaching: boolean;
  showHandles: boolean;
  autoValidate: boolean;
  snapDistance: number; // Distância para snap automático
  floatingConnectionOpacity: number;
  validationDebounceMs: number;
  maxFloatingTime: number; // Tempo máximo que uma conexão pode ficar flutuante
}