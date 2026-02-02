import type { Edge, Node } from "reactflow";
import { ReconnectionMode } from '../../types/detachableConnections';

export interface CriacaoCanvasProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  onNodeSelect: (node: Node | null) => void;
  onEdgeSelect: (edge: Edge | null) => void;
  setUpdateNodeFunc: (func: (nodeId: string, updates: any) => void) => void;
  setUpdateEdgeFunc: (func: (edgeId: string, updates: any) => void) => void;
  onMultipleNodesSelect?: (nodes: Node[]) => void;
  onMultipleEdgesSelect?: (edges: Edge[]) => void;
  onCanvasDataUpdate?: (nodes: Node[], edges: Edge[]) => void;
  setLoadCanvasDataFunc?: (func: (nodes: Node[], edges: Edge[]) => void) => void;
  // Props para o sistema de reconexão (para o sidebar)
  detachableMode?: boolean;
  setDetachableMode?: (mode: boolean) => void;
  onCancelDetachableOperation?: () => void;
  activateReconnectionMode?: (mode: ReconnectionMode, edgeId?: string) => void;
  reconnectionMode?: ReconnectionMode;
  startEdgeDetaching?: (fn: (edgeId: string, mode: ReconnectionMode) => void) => void;
  // Props para controles de slide
  headerCollapsed?: boolean;
  // NOVO: Callback para registrar função de adicionar formas
  registerAddShape?: (fn: (shapeType: string) => void) => void;
}

export interface DetachableConnectionsState {
  detachableMode: boolean;
  draggedEdge: string | null;
  hoveredNode: string | null;
  mousePosition: { x: number; y: number };
  originalEdge: Edge | null;
}