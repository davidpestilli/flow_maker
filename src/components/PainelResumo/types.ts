// PainelResumo/types.ts - Tipos e interfaces compartilhadas
import type { Node, Edge } from "reactflow";

// Interface principal para props do SidebarContent
export interface SidebarContentProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes: Node[];
  selectedEdges: Edge[];
  nodeData: any;
  edgeData: any;
  updateNodeData: (updates: any) => void;
  updateEdgeData: (updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  fileData: {
    localFlowTitle: string;
    showPublishSuccess: boolean;
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePublishFlow: () => void;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
}

// Tipos para estados de expansão
export interface ExpandedSections {
  files: boolean;
  shapes: boolean;
  editing: boolean;
}

export interface ExpandedNodeGroups {
  templates: boolean;
  textTypography: boolean;
  appearance: boolean;
  dimensions: boolean;
  effects: boolean;
  actions: boolean;
}

export interface ExpandedContainerGroups {
  style: boolean;
  lanes: boolean;
  content: boolean;
  templates: boolean;
}

export interface ExpandedEdgeGroups {
  templates: boolean;
  text: boolean;
  appearance: boolean;
  actions: boolean;
}

// Interface para dados de container
export interface ContainerData {
  type: string;
  title?: string;
  autoSnap?: boolean;
  containedNodes?: string[];
  lanes?: Array<{
    id: string;
    title: string;
    containedNodes: string[];
  }>;
  listItems?: Array<{
    id: string;
    text: string;
    completed: boolean;
  }>;
  minWidth?: number;
  minHeight?: number;
}

// Interface para props de seções (usada nos renderizadores)
export interface SectionProps {
  selectedNode: any;
  selectedEdge: any;
  selectedNodes: any[];
  selectedEdges: any[];
  nodeData: any;
  edgeData: any;
  updateNodeData: (updates: any) => void;
  updateEdgeData: (updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  expandedSections: ExpandedSections;
  expandedNodeGroups: ExpandedNodeGroups;
  expandedContainerGroups: ExpandedContainerGroups;
  expandedEdgeGroups: ExpandedEdgeGroups;
  toggleSection: (section: string) => void;
  toggleNodeGroup: (group: string) => void;
  toggleContainerGroup: (group: string) => void;
  toggleEdgeGroup: (group: string) => void;
  isContainerSelected: boolean;
  updateContainerData: (updates: any) => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
  publishedFlows?: any[];
  // Props para o sistema de reconexão
  detachableMode?: boolean;
  setDetachableMode?: (mode: boolean) => void;
  onCancelDetachableOperation?: () => void;
  activateReconnectionMode?: (mode: any, edgeId?: string) => void;
}

// Interface para lógica de container
export interface ContainerLogicHook {
  isContainerSelected: boolean;
  updateContainerData: (updates: any) => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}

// Interface para estado do sidebar
export interface SidebarStateHook {
  expandedSections: ExpandedSections;
  expandedNodeGroups: ExpandedNodeGroups;
  expandedContainerGroups: ExpandedContainerGroups;
  expandedEdgeGroups: ExpandedEdgeGroups;
  toggleSection: (section: keyof ExpandedSections) => void;
  toggleNodeGroup: (group: keyof ExpandedNodeGroups) => void;
  toggleContainerGroup: (group: keyof ExpandedContainerGroups) => void;
  toggleEdgeGroup: (group: keyof ExpandedEdgeGroups) => void;
}