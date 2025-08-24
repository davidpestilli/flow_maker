// types/InteractiveFlowViewerTypes.ts
import type { Node, Edge } from 'reactflow';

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
  // NOVAS PROPS OPCIONAIS PARA CONTAINERS
  isEditMode?: boolean;
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  subFlowLevel?: number; // Nível de aninhamento de subfluxos
}

export interface ModalContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}