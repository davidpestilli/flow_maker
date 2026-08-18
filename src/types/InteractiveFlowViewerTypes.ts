// types/InteractiveFlowViewerTypes.ts
import type { Node, Edge } from 'reactflow';
import type { FlowNavEntry } from './flowNavigation';

export interface InteractiveFlowViewerProps {
  flow: {
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  }>;
  onClose: () => void;
  isSubFlow?: boolean;
  isEditMode?: boolean;
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  subFlowLevel?: number;
  /** Pilha de navegação (breadcrumb) — quando definido, subfluxos não abrem modal empilhado */
  navigationStack?: FlowNavEntry[];
  activeNavigationIndex?: number;
  onOpenSubFlow?: (flow: FlowNavEntry) => void;
  onNavigateToIndex?: (index: number) => void;
}

export interface ModalContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}